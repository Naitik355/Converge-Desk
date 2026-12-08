from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("projects", "0008_codeworkspacestate"),
    ]

    operations = [
        migrations.CreateModel(
            name="ProjectCodeFileState",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("state", models.BinaryField()),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "file",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="collaboration_state",
                        to="projects.projectcodefile",
                    ),
                ),
            ],
            options={
                "db_table": "projects_projectcodefilestate",
            },
        ),
    ]
