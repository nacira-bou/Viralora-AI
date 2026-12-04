from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("workspaces", "0002_contentproject"),
    ]

    operations = [
        migrations.CreateModel(
            name="GenerationRun",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("kind", models.CharField(choices=[("ideas", "Ideas"), ("script", "Script")], max_length=20)),
                ("status", models.CharField(choices=[("running", "Running"), ("succeeded", "Succeeded"), ("failed", "Failed")], db_index=True, default="running", max_length=20)),
                ("provider", models.CharField(max_length=100)),
                ("model", models.CharField(blank=True, max_length=100)),
                ("prompt_version", models.CharField(max_length=100)),
                ("input_context", models.JSONField(default=dict)),
                ("output", models.JSONField(blank=True, default=dict)),
                ("error_message", models.TextField(blank=True)),
                ("latency_ms", models.PositiveIntegerField(blank=True, null=True)),
                ("started_at", models.DateTimeField(auto_now_add=True)),
                ("completed_at", models.DateTimeField(blank=True, null=True)),
                ("project", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="generation_runs", to="workspaces.contentproject")),
                ("requested_by", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="ai_generation_runs", to=settings.AUTH_USER_MODEL)),
            ],
            options={"ordering": ["-started_at"]},
        ),
        migrations.CreateModel(
            name="ContentIdea",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=255)),
                ("hook", models.TextField(blank=True)),
                ("concept", models.TextField()),
                ("rationale", models.TextField(blank=True)),
                ("keywords", models.JSONField(blank=True, default=list)),
                ("status", models.CharField(choices=[("suggested", "Suggested"), ("selected", "Selected"), ("archived", "Archived")], default="suggested", max_length=20)),
                ("is_favorite", models.BooleanField(default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("created_by", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="content_ideas", to=settings.AUTH_USER_MODEL)),
                ("generation_run", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="ideas", to="ai_content.generationrun")),
                ("project", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="ideas", to="workspaces.contentproject")),
            ],
            options={"ordering": ["-is_favorite", "-updated_at"]},
        ),
        migrations.CreateModel(
            name="Script",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("title", models.CharField(max_length=255)),
                ("status", models.CharField(choices=[("draft", "Draft"), ("generated", "Generated"), ("reviewed", "Reviewed"), ("approved", "Approved")], default="draft", max_length=20)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("created_by", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="scripts", to=settings.AUTH_USER_MODEL)),
                ("project", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="scripts", to="workspaces.contentproject")),
                ("source_idea", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="scripts", to="ai_content.contentidea")),
            ],
            options={"ordering": ["-updated_at"]},
        ),
        migrations.CreateModel(
            name="ScriptVersion",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("version_number", models.PositiveIntegerField()),
                ("content", models.JSONField(default=dict)),
                ("rendered_text", models.TextField()),
                ("notes", models.TextField(blank=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("created_by", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="script_versions", to=settings.AUTH_USER_MODEL)),
                ("generation_run", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="script_versions", to="ai_content.generationrun")),
                ("script", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="versions", to="ai_content.script")),
            ],
            options={"ordering": ["-version_number"]},
        ),
        migrations.AddField(
            model_name="script",
            name="current_version",
            field=models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="+", to="ai_content.scriptversion"),
        ),
        migrations.AddIndex(model_name="contentidea", index=models.Index(fields=["project", "status"], name="idea_project_status_idx")),
        migrations.AddIndex(model_name="script", index=models.Index(fields=["project", "status"], name="script_project_status_idx")),
        migrations.AddConstraint(
            model_name="scriptversion",
            constraint=models.UniqueConstraint(fields=("script", "version_number"), name="unique_script_version_number"),
        ),
    ]
