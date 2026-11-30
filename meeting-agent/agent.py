import asyncio
import json

from dotenv import load_dotenv
load_dotenv()

from livekit import rtc
from livekit.agents import AgentServer, AutoSubscribe, JobContext, cli

from transcription import transcribe_track
from transcript_store import save_transcript
from meeting_analyzer import generate_meeting_notes


server = AgentServer()


@server.rtc_session(agent_name="converge-meeting-notes")
async def meeting_agent(ctx: JobContext):

    # Get meeting details from Django
    data = json.loads(ctx.job.metadata or "{}")

    meeting_id = data.get("meeting_id")
    project_id = data.get("project_id")
    ai_notes_enabled = data.get("ai_notes_enabled", True)

    transcripts = []
    tasks = set()
    finalized = False
    finalize_task = None
    finish_event = asyncio.Event()

    # Keep every transcript locally, even if persisting it fails
    async def handle_transcript(segment):
        transcripts.append(segment)
        print(
            f"[transcript] {segment.get('participant_name')}: "
            f"{segment.get('text')}"
        )

        try:
            await save_transcript(segment)
        except Exception as exc:
            print("Transcript could not be persisted, keeping it in memory:", exc)

    # Convert participant audio into text
    async def handle_audio(track, participant):
        try:
            await transcribe_track(
                track,
                participant,
                meeting_id,
                handle_transcript
            )
        except Exception as exc:
            print(f"Transcription stopped for {participant.identity}:", exc)

    # Detect participant audio
    @ctx.room.on("track_subscribed")
    def on_track_subscribed(track, publication, participant):

        if track.kind != rtc.TrackKind.KIND_AUDIO:
            return

        print(f"Subscribed to audio from {participant.identity}")

        task = asyncio.create_task(
            handle_audio(track, participant)
        )
        tasks.add(task)
        task.add_done_callback(tasks.discard)

    async def finalize_meeting(reason):
        nonlocal finalized

        if finalized:
            return

        finalized = True
        print(f"Finalizing meeting ({reason})...")

        try:
            if tasks:
                # Never block shutdown on transcription loops that may not return
                _, pending = await asyncio.wait(list(tasks), timeout=5)
                for task in pending:
                    task.cancel()

            print(f"Captured {len(transcripts)} transcript segment(s).")

            if not transcripts:
                print("No transcript segments captured, skipping meeting notes.")
                return

            if not ai_notes_enabled:
                print("AI notes are disabled for this meeting, skipping analysis.")
                return

            await generate_meeting_notes(
                meeting_id,
                project_id,
                transcripts
            )

        except Exception as exc:
            print("Could not generate meeting notes:", exc)

        finally:
            transcripts.clear()
            finish_event.set()

    def schedule_finalize(reason, delay=0.0):
        nonlocal finalize_task

        if finalized:
            return

        if finalize_task and not finalize_task.done():
            return

        async def runner():
            if delay:
                await asyncio.sleep(delay)

                # Someone may have rejoined while we were waiting
                if ctx.room.remote_participants:
                    print("Participant rejoined, not finalizing yet.")
                    return

            await finalize_meeting(reason)

        finalize_task = asyncio.create_task(runner())

    # Detect when the last participant leaves
    @ctx.room.on("participant_disconnected")
    def on_participant_disconnected(participant):

        print(f"Participant left: {participant.identity}")

        if not ctx.room.remote_participants:
            schedule_finalize("last participant left", delay=2)

    # Room itself closed before every participant_disconnected event arrived.
    # Nothing can be transcribed anymore, so finalize immediately.
    @ctx.room.on("disconnected")
    def on_room_disconnected(*args):

        print("Room disconnected, finalizing meeting.")

        schedule_finalize("room disconnected")

    # Connect to LiveKit
    await ctx.connect(
        auto_subscribe=AutoSubscribe.AUDIO_ONLY
    )

    print(f"AI meeting agent connected to {ctx.room.name}")

    # Keep the agent (and this job) alive until notes are generated
    await finish_event.wait()

    print("Meeting agent finished, leaving room.")


if __name__ == "__main__":
    cli.run_app(server)
