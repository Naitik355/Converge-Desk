import json

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from projects.models import Membership, Projects

from . import services
from .models import DocumentChunk


def _membership_for(user, project_id):
    return Membership.objects.filter(project_id=project_id, user=user).first()


@csrf_exempt
@login_required
@require_POST
def ask(request):
    """Answer a question using only the user's own project documents."""

    try:
        body = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)

    project_id = body.get("project_id")
    question = (body.get("question") or "").strip()

    if not project_id:
        return JsonResponse({"error": "project_id is required."}, status=400)

    if not question:
        return JsonResponse({"error": "Ask a question first."}, status=400)

    if len(question) > 2000:
        return JsonResponse(
            {"error": "Question must be 2000 characters or fewer."},
            status=400,
        )

    membership = _membership_for(request.user, project_id)
    if not membership:
        return JsonResponse(
            {"error": "You do not have access to this project."},
            status=403,
        )

    project = membership.project

    if not services.configured():
        return JsonResponse(
            {
                "error": "Converge AI is not configured on this server.",
                "detail": "GEMINI_API_KEY is missing.",
            },
            status=503,
        )

    try:
        services.ensure_project_indexed(project)
        passages = services.retrieve(project, question)
    except services.AIConfigurationError as exc:
        return JsonResponse({"error": str(exc)}, status=503)
    except services.AIServiceError as exc:
        return JsonResponse({"error": str(exc)}, status=502)
    except Exception:
        return JsonResponse(
            {"error": "Could not search the project documents."},
            status=500,
        )

    if not passages:
        return JsonResponse(
            {
                "answer": (
                    "I could not find anything about that in this project's "
                    "documents yet."
                ),
                "sources": [],
            }
        )

    try:
        answer = services.generate_answer(question, passages)
    except services.AIConfigurationError as exc:
        return JsonResponse({"error": str(exc)}, status=503)
    except services.AIServiceError as exc:
        return JsonResponse({"error": str(exc)}, status=502)

    sources = []
    seen_documents = set()

    for passage in passages:
        if passage["document_id"] in seen_documents:
            continue
        seen_documents.add(passage["document_id"])
        sources.append({
            "document_id": passage["document_id"],
            "title": passage["title"],
            "snippet": passage["content"][:240].strip(),
            "score": passage["score"],
        })

    return JsonResponse({"answer": answer, "sources": sources})


@csrf_exempt
@login_required
@require_POST
def reindex_project(request, project_id):
    """Rebuild the RAG index for every document in a project."""

    membership = _membership_for(request.user, project_id)
    if not membership:
        return JsonResponse(
            {"error": "You do not have access to this project."},
            status=403,
        )

    if membership.role == Membership.Role.VIEWER:
        return JsonResponse(
            {"error": "Viewers cannot reindex project documents."},
            status=403,
        )

    project = get_object_or_404(Projects, id=project_id)

    if not services.configured():
        return JsonResponse(
            {
                "error": "Converge AI is not configured on this server.",
                "detail": "GEMINI_API_KEY is missing.",
            },
            status=503,
        )

    indexed = []
    failed = []

    try:
        DocumentChunk.objects.filter(project=project).delete()

        for document in project.documents.all():
            try:
                services.index_document(document)
                indexed.append(document.id)
            except Exception:
                failed.append(document.id)
    except services.AIConfigurationError as exc:
        return JsonResponse({"error": str(exc)}, status=503)
    except services.AIServiceError as exc:
        return JsonResponse({"error": str(exc)}, status=502)

    return JsonResponse({
        "indexed_document_ids": indexed,
        "failed_document_ids": failed,
        "chunks": DocumentChunk.objects.filter(project=project).count(),
    })
