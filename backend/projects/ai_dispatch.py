import json
import logging

from livekit import api
from livekit.api.twirp_client import ServerError, ServerErrorCode
from livekit.protocol.agent import JobStatus


logger = logging.getLogger(__name__)

AGENT_NAME = "converge-meeting-notes"

# A dispatch whose job is still pending/running already has an agent on its way
# (or inside) the room, so we must not create a second one.
_ACTIVE_JOB_STATES = (JobStatus.JS_PENDING, JobStatus.JS_RUNNING)


def _dispatch_request(meeting):
    return api.CreateAgentDispatchRequest(
        agent_name=AGENT_NAME,
        room=meeting.room_name,
        metadata=json.dumps({
            "meeting_id": meeting.id,
            "project_id": meeting.project_id,
            "ai_notes_enabled": meeting.ai_notes_enabled,
        }),
    )


async def dispatch_meeting_agent(meeting):
    """Make sure the AI notes agent is in the meeting room.

    Safe to call any number of times: if an agent job for this room is still
    pending or running, the existing dispatch is reused. This lets participants
    join rooms that were created earlier (or rejoin after the agent left) and
    still get the agent.
    """

    if not meeting.ai_notes_enabled:
        print("AI notes are disabled for this meeting, skipping agent dispatch.")
        return None

    async with api.LiveKitAPI() as livekit:

        try:
            dispatches = await livekit.agent_dispatch.list_dispatch(meeting.room_name)
        except ServerError as exc:
            # A room that has never been joined yet does not exist, so it has
            # no dispatches either. This is expected, not an error.
            if exc.code != ServerErrorCode.NOT_FOUND:
                logger.exception(
                    "Could not list dispatches for room %s", meeting.room_name
                )
            dispatches = []
        except Exception:
            logger.exception("Could not list dispatches for room %s", meeting.room_name)
            dispatches = []

        for dispatch in dispatches:

            if dispatch.agent_name not in ("", AGENT_NAME):
                continue

            # Deleted dispatches are gone for good.
            if dispatch.state.deleted_at:
                continue

            jobs = list(dispatch.state.jobs)

            if not jobs or any(job.state.status in _ACTIVE_JOB_STATES for job in jobs):
                print(f"AI meeting agent already active in {meeting.room_name}.")
                return dispatch

        dispatch = await livekit.agent_dispatch.create_dispatch(
            _dispatch_request(meeting)
        )

        print("Meeting agent dispatched successfully!")
        return dispatch
