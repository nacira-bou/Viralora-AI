from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("workspaces", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="ContentProject",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255)),
                ("description", models.TextField(blank=True)),
                ("niche", models.CharField(blank=True, max_length=255)),
                ("target_audience", models.TextField(blank=True)),
                ("content_objective", models.CharField(blank=True, max_length=255)),
                ("platform", models.CharField(choices=[("tiktok", "TikTok"), ("instagram_reels", "Instagram Reels"), ("youtube_shorts", "YouTube Shorts"), ("platform_independent", "Platform Independent")], default="tiktok", max_length=32)),
                ("video_format", models.CharField(choices=[("short_form", "Short-form"), ("story", "Story"), ("carousel", "Carousel"), ("explainer", "Explainer")], default="short_form", max_length=32)),
                ("language", models.CharField(default="English", max_length=100)),
                ("tone_of_voice", models.CharField(blank=True, max_length=255)),
                ("content_style", models.CharField(blank=True, max_length=255)),
                ("topic", models.TextField()),
                ("call_to_action", models.CharField(blank=True, max_length=255)),
                ("keywords", models.JSONField(blank=True, default=list)),
                ("target_duration_seconds", models.PositiveSmallIntegerField(default=30, validators=[MinValueValidator(5), MaxValueValidator(600)])),
                ("aspect_ratio", models.CharField(default="9:16", max_length=20)),
                ("video_type", models.CharField(choices=[("organic", "Organic Content"), ("ad", "Advertisement"), ("educational", "Educational"), ("entertainment", "Entertainment"), ("product", "Product Showcase")], default="organic", max_length=32)),
                ("complexity", models.CharField(choices=[("simple", "Simple"), ("standard", "Standard"), ("advanced", "Advanced")], default="standard", max_length=20)),
                ("status", models.CharField(choices=[("draft", "Draft"), ("planning", "Planning"), ("script_ready", "Script Ready"), ("in_production", "In Production"), ("completed", "Completed"), ("archived", "Archived")], db_index=True, default="draft", max_length=20)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True, db_index=True)),
                ("owner", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="content_projects", to=settings.AUTH_USER_MODEL)),
                ("workspace", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="projects", to="workspaces.workspace")),
            ],
            options={"ordering": ["-updated_at", "-created_at"]},
        ),
        migrations.AddIndex(
            model_name="contentproject",
            index=models.Index(fields=["workspace", "status"], name="project_ws_status_idx"),
        ),
        migrations.AddIndex(
            model_name="contentproject",
            index=models.Index(fields=["workspace", "platform"], name="project_ws_platform_idx"),
        ),
        migrations.AddIndex(
            model_name="contentproject",
            index=models.Index(fields=["workspace", "updated_at"], name="project_ws_updated_idx"),
        ),
    ]
