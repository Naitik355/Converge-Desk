from django.urls import path

from . import views


urlpatterns = [
    path("ask/", views.ask, name="ai-ask"),
    path(
        "projects/<int:project_id>/reindex/",
        views.reindex_project,
        name="ai-reindex-project",
    ),
]
