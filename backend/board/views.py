from django.shortcuts import render
from django.shortcuts import render
from django.db import transaction
from rest_framework import generics,permissions
from .models import Board
from django.http import JsonResponse
from projects.models import Projects,Membership
from django.contrib.auth.decorators import login_required
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.core import signing
import json
# Create your views here.

def get_membership(project, user):
    return Membership.objects.filter(
        project=project,
        user=user
    ).first()

@csrf_exempt
@login_required
@require_http_methods(['GET','POST'])
def project_boards(request,project_id):
    project=get_object_or_404(Projects,id=project_id)
    membership=get_membership(project,request.user)
    if not membership:
        return JsonResponse({"error":"You are not the member of this project."},status=403)

    if request.method=='GET':
        boards = Board.objects.filter(project=project).order_by("-created_at")
        return JsonResponse({
            "boards": [
                {
                    "id": board.id,
                    "title": board.title,
                    "room_id": str(board.room_id),
                    "created_by": board.created_by_id,
                    "created_at": board.created_at.isoformat(),
                }
                for board in boards
            ]
        })

    if membership.role == Membership.Role.VIEWER:
        return JsonResponse(
            {"error": "Viewers cannot create boards."},
            status=403,
        )

    try:
        data = json.loads(request.body or "{}")
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)

    title = data.get("title", "Untitled Board")
    if not isinstance(title, str) or not title.strip():
        return JsonResponse(
            {"error": "Title must be a non-empty string."},
            status=400,
        )

    title = title.strip()
    if len(title) > 200:
        return JsonResponse(
            {"error": "Title must be 200 characters or fewer."},
            status=400,
        )

    board = Board.objects.create(
        project=project,
        title=title,
        created_by=request.user,
    )

    return JsonResponse(
        {
            "id": board.id,
            "title": board.title,
            "room_id": str(board.room_id),
        },
        status=201,
    )

@csrf_exempt
@login_required
@require_http_methods(["GET", "PATCH", "DELETE"])
def board_detail(request, board_id):
    board = get_object_or_404(
        Board.objects.select_related("project"),
        id=board_id,
    )

    membership = get_membership(board.project, request.user)
    if not membership:
        return JsonResponse(
            {"error": "You are not a member of this project."},
            status=403,
        )

    if request.method == "GET":
        return JsonResponse({
            "id": board.id,
            "project_id": board.project_id,
            "title": board.title,
            "room_id": str(board.room_id),
            "created_by": board.created_by_id,
            "created_at": board.created_at.isoformat(),
            "updated_at": board.updated_at.isoformat(),
        })

    if membership.role == Membership.Role.VIEWER:
        return JsonResponse(
            {"error": "Viewers cannot modify boards."},
            status=403,
        )

    if request.method == "PATCH":
        try:
            data = json.loads(request.body or "{}")
        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON."}, status=400)

        if "title" not in data:
            return JsonResponse(
                {"error": "Provide a title to update."},
                status=400,
            )

        title = data["title"]
        if not isinstance(title, str) or not title.strip():
            return JsonResponse(
                {"error": "Title must be a non-empty string."},
                status=400,
            )

        title = title.strip()
        if len(title) > 200:
            return JsonResponse(
                {"error": "Title must be 200 characters or fewer."},
                status=400,
            )

        board.title = title
        board.save(update_fields=["title", "updated_at"])

        return JsonResponse({
            "id": board.id,
            "title": board.title,
            "room_id": str(board.room_id),
        })

    board.delete()
    return JsonResponse({"message": "Board deleted successfully."})


@login_required
@require_http_methods(["GET"])
def board_collab_token(request, board_id):
    """Signed token the browser hands to the Hocuspocus server for a board room."""
    board = get_object_or_404(Board.objects.select_related("project"), id=board_id)

    if not get_membership(board.project, request.user):
        return JsonResponse({"error": "Access denied to this board."}, status=403)

    token = signing.dumps(
        {
            "user_id": request.user.id,
            "username": request.user.username,
            "board_id": board.id,
            "project_id": board.project_id,
        },
        salt="collab-token",
    )

    return JsonResponse({
        "token": token,
        "board_id": board.id,
        "project_id": board.project_id,
        "user_id": request.user.id,
        "username": request.user.username,
    })


@csrf_exempt
@require_http_methods(["GET"])
def board_collaboration_authorization(request, pk):
    """Called by the Hocuspocus server during onAuthenticate for a board room."""
    user = None

    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        raw_token = auth_header[7:].strip()
        try:
            payload = signing.loads(raw_token, max_age=86400, salt="collab-token")
            token_board_id = payload.get("board_id")
            if token_board_id and int(token_board_id) == int(pk):
                user = User.objects.filter(id=payload.get("user_id")).first()
        except (signing.BadSignature, signing.SignatureExpired, ValueError, TypeError):
            user = None

    if user is None and request.user.is_authenticated:
        user = request.user

    if user is None:
        return JsonResponse({"error": "Authentication required"}, status=401)

    board = Board.objects.filter(id=pk).first()
    if board is None:
        return JsonResponse({"error": "Board not found"}, status=404)

    if not get_membership(board.project, user):
        return JsonResponse({"error": "Board access denied"}, status=403)

    return JsonResponse({
        "authorized": True,
        "board_id": board.id,
        "project_id": board.project_id,
        "user_id": user.id,
        "username": user.username,
    })
