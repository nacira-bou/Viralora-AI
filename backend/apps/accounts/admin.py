"""Admin configuration for accounts app."""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import User, TokenBlacklist


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    """Admin interface for custom user model."""

    list_display = ["email", "first_name", "last_name", "is_active", "email_verified", "created_at"]
    list_filter = ["email_verified", "is_active", "is_staff", "created_at"]
    search_fields = ["email", "first_name", "last_name"]
    ordering = ["-created_at"]

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal info", {"fields": ("first_name", "last_name")}),
        ("Verification", {"fields": ("email_verified", "email_verified_at")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates", {"fields": ("created_at", "updated_at")}),
    )

    readonly_fields = ["email_verified_at", "created_at", "updated_at"]


@admin.register(TokenBlacklist)
class TokenBlacklistAdmin(admin.ModelAdmin):
    """Admin interface for blacklisted tokens."""

    list_display = ["user", "blacklisted_at", "expires_at"]
    list_filter = ["blacklisted_at", "expires_at"]
    search_fields = ["user__email"]
    readonly_fields = ["blacklisted_at", "refresh_token"]
    ordering = ["-blacklisted_at"]

