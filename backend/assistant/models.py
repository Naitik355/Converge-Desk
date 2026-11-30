from django.db import models


class DocumentChunk(models.Model):
    """A searchable slice of a project document plus its embedding.

    Embeddings are stored as a plain JSON list of floats so the feature works
    on a PostgreSQL instance without the pgvector extension. Retrieval does the
    cosine similarity in Python, scoped to one project at a time.
    """

    class SourceType(models.TextChoices):
        DOCUMENT = "document", "Project document"

    project = models.ForeignKey(
        "projects.Projects",
        on_delete=models.CASCADE,
        related_name="ai_chunks",
    )
    document = models.ForeignKey(
        "projects.ProjectDocuments",
        on_delete=models.CASCADE,
        related_name="ai_chunks",
    )
    source_type = models.CharField(
        max_length=20,
        choices=SourceType.choices,
        default=SourceType.DOCUMENT,
    )
    chunk_index = models.PositiveIntegerField()

    content = models.TextField()

    # Hash of the whole document at the time this chunk was embedded, so a
    # document edit invalidates all of its chunks.
    content_hash = models.CharField(max_length=64)

    embedding = models.JSONField(default=list, blank=True)
    embedding_model = models.CharField(max_length=100, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["document_id", "chunk_index"]
        constraints = [
            models.UniqueConstraint(
                fields=["document", "chunk_index"],
                name="Unique_chunk_per_document",
            )
        ]
        indexes = [
            models.Index(fields=["project", "document"]),
        ]

    def __str__(self):
        return f"Chunk {self.chunk_index} of {self.document_id}"
