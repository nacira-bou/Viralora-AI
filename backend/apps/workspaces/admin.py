"""Admin configuration for workspaces app."""

from django.contrib import admin

from .models import BrandProfile, Workspace, WorkspaceMembership


@admin.register(Workspace)
class WorkspaceAdmin(admin.ModelAdmin):
    """Admin for Workspace model."""

    list_display = ["name", "owner", "slug", "created_at"]
    list_filter = ["created_at"]
    search_fields = ["name", "owner__email"]
    readonly_fields = ["created_at", "updated_at"]
    prepopulated_fields = {"slug": ("name",)}


@admin.register(WorkspaceMembership)
class WorkspaceMembershipAdmin(admin.ModelAdmin):
    """Admin for WorkspaceMembership model."""

    list_display = ["user", "workspace", "role", "joined_at"]
    list_filter = ["role", "joined_at"]
    search_fields = ["user__email", "workspace__name"]
    readonly_fields = ["joined_at"]


@admin.register(BrandProfile)
class BrandProfileAdmin(admin.ModelAdmin):
    """Admin for BrandProfile model."""

    list_display = ["name", "workspace", "business_category", "created_at"]
    list_filter = ["business_category", "created_at"]
    search_fields = ["name", "workspace__name"]
    readonly_fields = ["created_at", "updated_at"]
