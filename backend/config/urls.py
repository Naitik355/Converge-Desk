"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
"""
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from projects.documents import (
    collaboration_authorization,
    code_workspace_collab_token,
    code_workspace_collaboration_authorization,
)
from projects.code_execution import run_code
from projects.code_files import code_file_collaboration_authorization
from board.views import board_collaboration_authorization

def health_check(request):
    return JsonResponse({
        "status": "ok",
        "message": "Converge-Desk API is running"
    })

urlpatterns = [
    path('', health_check, name="root-health"),
    path('api/', health_check, name="api-health"),
    path('admin/', admin.site.urls),
    path('api/projects/', include("projects.urls")),
    path('api/ai/', include("assistant.urls")),
    path('api/accounts/', include("accounts.urls")),
    path('api/collaboration/documents/<int:pk>/authorize/', collaboration_authorization, name="collab-authorize"),
    path('api/collaboration/boards/<int:pk>/authorize/', board_collaboration_authorization, name="board-collab-authorize"),
    path('api/collaboration/code/token/', code_workspace_collab_token, name="code-collab-token"),
    path('api/collaboration/code/<str:room>/authorize/', code_workspace_collaboration_authorization, name="code-collab-authorize"),
    path('api/collaboration/code-files/<int:pk>/authorize/', code_file_collaboration_authorization, name="code-file-collab-authorize"),
    path('api/code/run/', run_code, name="code-run"),
    path('api/', include("tasks.urls")), 
    path('api/', include("board.urls")),
]
