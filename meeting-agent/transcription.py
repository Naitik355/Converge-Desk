
import os
import asyncio

from livekit import rtc
from livekit.plugins import deepgram
from livekit.agents.stt import SpeechEventType


async def transcribe_track(track, participant, meeting_id, transcript_callback):

    # Connect to Deepgram
    stt = deepgram.STT(
        model="nova-3",
        language=os.getenv("STT_LANGUAGE", "en-US")
    )

    stt_stream = stt.stream()

    # Receive participant audio
    audio_stream = rtc.AudioStream(
        track,
        sample_rate=16000,
        num_channels=1
    )

    async def receive_text():

        async for event in stt_stream:

            if event.type == SpeechEventType.FINAL_TRANSCRIPT:

                text = event.alternatives[0].text.strip()

                if text:
                    segment = {
                        "meeting_id": meeting_id,
                        "participant_identity": participant.identity,
                        "participant_name": participant.name or participant.identity,
                        "text": text
                    }

                    await transcript_callback(segment)

    task = asyncio.create_task(receive_text())

    try:
        async for audio_event in audio_stream:
            stt_stream.push_frame(audio_event.frame)

    finally:
        stt_stream.end_input()
        await task
        await audio_stream.aclose()
        await stt_stream.aclose()
