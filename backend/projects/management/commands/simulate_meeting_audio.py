"""Dev helper: verify AI meeting notes without speaking in the meeting.

It dispatches the LiveKit notes agent, joins the meeting as a synthetic
participant, publishes a generated voice recording as a real microphone track,
leaves, and then reports whether the Summary and MoM documents were saved.

Usage:
    python manage.py simulate_meeting_audio 8
    python manage.py simulate_meeting_audio 8 --text "Short script ..."
    python manage.py simulate_meeting_audio 8 --wav path/to/speech.wav

The notes agent must already be running (agent.py) and DJANGO_API_URL in
meeting-agent/.env must point at this Django server. Stay out of the meeting
room while the command runs: the agent finalizes notes when the last
participant leaves.
"""

import asyncio
import os
import subprocess
import sys
import tempfile
import time
import wave
from array import array
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from livekit import api, rtc

from projects.ai_dispatch import dispatch_meeting_agent
from projects.models import ProjectDocuments, ProjectMeeting

SAMPLE_RATE = 48_000
CHANNEL_COUNT = 1
CHUNK_MS = 20
SAMPLES_PER_CHUNK = SAMPLE_RATE * CHUNK_MS // 1000

DEFAULT_SCRIPT = (
    "Hi everyone, thanks for joining the sprint planning call. "
    "First, we reviewed the login bug and decided to ship the fix on Thursday. "
    "Priya will update the release notes by Wednesday. "
    "Second, we agreed to move the analytics dashboard to the next sprint "
    "because the API is not ready yet. "
    "Rahul will confirm the API timeline with the platform team tomorrow. "
    "Finally, we still need to decide who owns the mobile onboarding redesign. "
    "Okay, that is everything, let us wrap up."
)

SPEECH_PS1 = r"""
param([string]$TextPath, [string]$WavPath)
$text = Get-Content -Raw -LiteralPath $TextPath
Add-Type -AssemblyName System.Speech
$speaker = New-Object System.Speech.Synthesis.SpeechSynthesizer
$format = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(
    48000,
    [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen,
    [System.Speech.AudioFormat.AudioChannel]::Mono
)
$speaker.SetOutputToWaveFile($WavPath, $format)
$speaker.Speak($text)
$speaker.Dispose()
"""


class Command(BaseCommand):
    help = (
        "Publish generated speech into a meeting room so the AI notes agent "
        "produces a summary and MoM, then report whether they were saved."
    )

    def add_arguments(self, parser):
        parser.add_argument("meeting_id", type=int)
        parser.add_argument(
            "--text",
            default=DEFAULT_SCRIPT,
            help="Script spoken by the synthetic participant.",
        )
        parser.add_argument(
            "--wav",
            help="16-bit PCM WAV file to publish instead of generated speech.",
        )
        parser.add_argument(
            "--wait",
            type=float,
            default=60.0,
            help="Seconds to wait for the summary/MoM after leaving (default 60).",
        )

    def handle(self, *args, **options):
        meeting = (
            ProjectMeeting.objects.select_related("project")
            .filter(id=options["meeting_id"])
            .first()
        )
        if meeting is None:
            raise CommandError(f"Meeting {options['meeting_id']} does not exist.")
        if not meeting.ai_notes_enabled:
            raise CommandError("AI notes are disabled for this meeting.")

        _require_env("LIVEKIT_URL", "LIVEKIT_API_KEY", "LIVEKIT_API_SECRET")

        self.stdout.write(
            f"Meeting: {meeting.title} (id={meeting.id}, room={meeting.room_name})"
        )

        with tempfile.TemporaryDirectory() as tmp_dir:
            wav_path = Path(options["wav"]) if options["wav"] else Path(tmp_dir) / "speech.wav"
            if options["wav"] and not wav_path.exists():
                raise CommandError(f"WAV file not found: {wav_path}")
            if not options["wav"]:
                self.stdout.write("Generating speech with Windows TTS ...")
                _synthesize_speech(options["text"], wav_path, Path(tmp_dir))

            samples = _load_wav_as_48k_mono(wav_path)
            seconds = len(samples) / SAMPLE_RATE
            self.stdout.write(f"Speech length: {seconds:.1f}s")

            self.stdout.write("Dispatching the AI notes agent ...")
            asyncio.run(dispatch_meeting_agent(meeting))

            self.stdout.write("Joining the room as a synthetic speaker ...")
            started_at = timezone.now()
            asyncio.run(_publish_speech(meeting, samples, self.stdout))

        self.stdout.write(
            f"Waiting up to {options['wait']:.0f}s for the agent to save notes ..."
        )
        summary, mom = _wait_for_documents(meeting, started_at, options["wait"], self.stdout)

        if summary and mom:
            self.stdout.write(self.style.SUCCESS("AI notes verified."))
            self.stdout.write(f"  {summary.title} ({len(summary.content)} chars)")
            self.stdout.write(f"  {mom.title} ({len(mom.content)} chars)")
            return

        raise CommandError(
            "No notes were saved in time. Check the agent terminal for "
            "'Captured N transcript segment(s)' and 'Saving meeting summary and "
            "MoM to Django: 201'. If the agent logged no segments, Deepgram did "
            "not receive the audio; if it logged segments but the POST failed, "
            "DJANGO_API_URL in meeting-agent/.env is wrong."
        )


def _require_env(*names):
    missing = [name for name in names if not os.getenv(name)]
    if missing:
        raise CommandError("Missing environment variables: " + ", ".join(missing))


def _synthesize_speech(text, wav_path, tmp_dir):
    if os.name != "nt":
        raise CommandError(
            "Automatic speech generation uses Windows TTS. Pass --wav with a "
            "16-bit PCM WAV file instead."
        )

    ps1_path = tmp_dir / "speak.ps1"
    text_path = tmp_dir / "script.txt"
    ps1_path.write_text(SPEECH_PS1, encoding="utf-8")
    text_path.write_text(text, encoding="utf-8")

    result = subprocess.run(
        [
            "powershell",
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            str(ps1_path),
            str(text_path),
            str(wav_path),
        ],
        capture_output=True,
        text=True,
    )
    if not wav_path.exists():
        raise CommandError(
            "Speech generation failed: "
            + ((result.stderr or result.stdout).strip() or "unknown error")
        )


def _load_wav_as_48k_mono(path):
    with wave.open(str(path), "rb") as wav_file:
        channels = wav_file.getnchannels()
        width = wav_file.getsampwidth()
        rate = wav_file.getframerate()
        raw = wav_file.readframes(wav_file.getnframes())

    if width != 2:
        raise CommandError("Only 16-bit PCM WAV files are supported.")

    samples = array("h")
    samples.frombytes(raw)
    if sys.byteorder == "big":
        samples.byteswap()

    if channels > 1:
        samples = array(
            "h",
            (
                int(sum(samples[index:index + channels]) / channels)
                for index in range(0, len(samples), channels)
            ),
        )

    if rate != SAMPLE_RATE:
        samples = _resample(samples, rate, SAMPLE_RATE)

    if not samples:
        raise CommandError("The WAV file contains no audio.")

    return samples


def _resample(samples, source_rate, target_rate):
    output_length = int(len(samples) * target_rate / source_rate)
    ratio = source_rate / target_rate
    output = array("h", bytes(output_length * 2))
    last = len(samples) - 1

    for index in range(output_length):
        position = index * ratio
        left = int(position)
        right = min(left + 1, last)
        weight = position - left
        output[index] = int(samples[left] * (1 - weight) + samples[right] * weight)

    return output


async def _publish_speech(meeting, samples, stdout):
    url = os.environ["LIVEKIT_URL"]
    token = (
        api.AccessToken(os.environ["LIVEKIT_API_KEY"], os.environ["LIVEKIT_API_SECRET"])
        .with_identity(f"simulated-speaker-{int(time.time())}")
        .with_name("Simulated Speaker")
        .with_grants(
            api.VideoGrants(room_join=True, room=meeting.room_name)
        )
        .to_jwt()
    )

    room = rtc.Room()
    await room.connect(url, token)

    source = rtc.AudioSource(SAMPLE_RATE, CHANNEL_COUNT)
    track = rtc.LocalAudioTrack.create_audio_track("microphone", source)
    await room.local_participant.publish_track(
        track,
        rtc.TrackPublishOptions(source=rtc.TrackSource.SOURCE_MICROPHONE),
    )
    stdout.write("Microphone track published. Waiting for the agent to join ...")

    deadline = time.monotonic() + 15
    while not room.remote_participants and time.monotonic() < deadline:
        await asyncio.sleep(0.5)

    if not room.remote_participants:
        stdout.write(
            "Warning: no other participant appeared. Continuing, but check that "
            "agent.py is running."
        )
    else:
        for participant in room.remote_participants.values():
            stdout.write(f"  in room: {participant.identity}")
        await asyncio.sleep(1.5)

    stdout.write("Speaking now ...")
    for start in range(0, len(samples), SAMPLES_PER_CHUNK):
        chunk = samples[start:start + SAMPLES_PER_CHUNK]
        if len(chunk) < SAMPLES_PER_CHUNK:
            chunk = array("h", chunk) + array("h", bytes((SAMPLES_PER_CHUNK - len(chunk)) * 2))

        frame = rtc.AudioFrame(
            data=chunk.tobytes(),
            sample_rate=SAMPLE_RATE,
            num_channels=CHANNEL_COUNT,
            samples_per_channel=SAMPLES_PER_CHUNK,
        )
        await source.capture_frame(frame)
        await asyncio.sleep(CHUNK_MS / 1000)

    # Let Deepgram flush the last utterance before the agent sees us leave.
    await asyncio.sleep(2)
    await room.disconnect()
    stdout.write("Left the room.")


def _wait_for_documents(meeting, started_at, wait_seconds, stdout):
    summary_title = f"Meeting Summary - {meeting.title}"
    mom_title = f"MoM - {meeting.title}"
    deadline = time.monotonic() + wait_seconds

    while time.monotonic() < deadline:
        documents = {
            document.title: document
            for document in ProjectDocuments.objects.filter(
                project_id=meeting.project_id,
                created_at__gte=started_at,
                title__in=[summary_title, mom_title],
            )
        }
        if summary_title in documents and mom_title in documents:
            return documents[summary_title], documents[mom_title]
        time.sleep(1)

    return None, None
