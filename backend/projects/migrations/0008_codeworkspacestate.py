from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("projects", "0007_projectmeeting_ai_notes_enabled_and_more"),
    ]

    operations = [
        migrations.CreateModel(
            name="CodeWorkspaceState",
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
                ("room", models.CharField(max_length=200, unique=True)),
                ("state", models.BinaryField()),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={
                "db_table": "projects_codeworkspacestate",
            },
        ),
    ]
