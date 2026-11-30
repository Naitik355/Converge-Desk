
import json
import os
import secrets

from django.conf import settings
from django.db import transaction
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .models import ProjectMeeting, ProjectDocuments, MeetingTranscript


def _internal_request_authorized(request):
    """Only our meeting agent may call these internal endpoints."""

    expected_key = getattr(
        settings,
        "DJANGO_INTERNAL_API_KEY",
        os.getenv("DJANGO_INTERNAL_API_KEY", ""),
    )

    received_key = request.headers.get("X-Internal-API-Key", "")

    if not expected_key:
        return False

    return secrets.compare_digest(received_key, expected_key)


@csrf_exempt
@require_POST
def save_meeting_transcript(request):
    """Store a single final transcript segment sent by the meeting agent."""

    if not _internal_request_authorized(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, TypeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    meeting_id = data.get("meeting_id")
    text = (data.get("text") or "").strip()
    participant_id = data.get("participant_identity") or data.get("participant_id") or ""
    participant_name = (data.get("participant_name") or "").strip()

    if not meeting_id or not text or not participant_id:
        return JsonResponse(
            {"error": "meeting_id, participant_identity and text are required"},
            status=400,
        )

    meeting = get_object_or_404(ProjectMeeting, id=meeting_id)

    try:
        start_time = float(data.get("start_time", 0.0))
        end_time = float(data.get("end_time", 0.0))
    except (TypeError, ValueError):
        start_time = 0.0
        end_time = 0.0

    transcript = MeetingTranscript.objects.create(
        meetings=meeting,
        participant_id=participant_id,
        participant_name=participant_name,
        text=text,
        start_time=start_time,
        end_time=end_time,
    )

    return JsonResponse({"id": transcript.id}, status=201)


@csrf_exempt
@require_POST
def finalize_meeting(request):
    print("Finalize meeting API called!")

    # Verify that the request comes from our AI agent
    if not _internal_request_authorized(request):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    # Read the data sent by the agent
    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, TypeError):
        return JsonResponse({"error": "Invalid JSON"}, status=400)

    meeting_id = data.get("meeting_id")
    summary = data.get("summary")
    mom = data.get("mom")

    if not meeting_id or not isinstance(summary, str) or not summary.strip() \
            or not isinstance(mom, str) or not mom.strip():
        return JsonResponse(
            {"error": "Meeting ID, summary and MoM are required"},
            status=400
        )

    meeting = get_object_or_404(
        ProjectMeeting.objects.select_related("project", "created_by"),
        id=meeting_id
    )

    # Verify project ID if the agent sends it
    if data.get("project_id") and str(data["project_id"]) != str(meeting.project_id):
        return JsonResponse({"error": "Project mismatch"}, status=400)

    # Save both documents together
    with transaction.atomic():

        summary_doc = ProjectDocuments.objects.create(
            project=meeting.project,
            title=f"Meeting Summary - {meeting.title}",
            content=summary.strip(),
            created_by=meeting.created_by
        )

        mom_doc = ProjectDocuments.objects.create(
            project=meeting.project,
            title=f"MoM - {meeting.title}",
            content=mom.strip(),
            created_by=meeting.created_by
        )

    return JsonResponse({
        "message": "Meeting notes saved successfully",
        "summary_document_id": summary_doc.id,
        "mom_document_id": mom_doc.id
    }, status=201)
