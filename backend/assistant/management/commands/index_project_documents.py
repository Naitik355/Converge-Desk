from django.core.management.base import BaseCommand, CommandError

from assistant import services
from assistant.models import DocumentChunk
from projects.models import Projects


class Command(BaseCommand):
    help = "Build the Converge AI document index (embeddings) for projects."

    def add_arguments(self, parser):
        parser.add_argument(
            "--project",
            type=int,
            action="append",
            default=None,
            help="Project id to index. Repeatable. Defaults to every project.",
        )
        parser.add_argument(
            "--force",
            action="store_true",
            help="Re-embed documents even if their content is unchanged.",
        )

    def handle(self, *args, **options):
        if not services.configured():
            raise CommandError("GEMINI_API_KEY is not configured.")

        projects = Projects.objects.all()
        if options["project"]:
            projects = projects.filter(id__in=options["project"])

        total_chunks = 0
        failures = 0

        for project in projects:
            for document in project.documents.all():
                try:
                    if options["force"]:
                        DocumentChunk.objects.filter(document=document).delete()
                    services.index_document(document)
                except Exception as exc:
                    failures += 1
                    self.stderr.write(
                        self.style.ERROR(
                            f"Document {document.id} ({document.title}): {exc}"
                        )
                    )

            chunks = DocumentChunk.objects.filter(project=project).count()
            total_chunks += chunks
            self.stdout.write(f"Project {project.id}: {chunks} chunk(s) indexed")

        self.stdout.write(
            self.style.SUCCESS(
                f"Done. {total_chunks} chunk(s), {failures} failure(s)."
            )
        )
