"""URL configuration for accounts app."""

from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    CustomTokenObtainPairView,
    CustomTokenRefreshView,
    RegisterView,
    UserViewSet,
    CurrentUserView,
    UpdateProfileView,
    LogoutView,
    CSRFTokenView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    EmailVerificationConfirmView,
    EmailVerificationRequestView,
)

router = DefaultRouter()
router.register(r"users", UserViewSet, basename="user")

urlpatterns = [
    path("auth/register/", RegisterView.as_view({"post": "register"}), name="register"),
    path("auth/login/", CustomTokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/refresh/", CustomTokenRefreshView.as_view(), name="token_refresh"),
    path("auth/logout/", LogoutView.as_view(), name="logout"),
    path("auth/csrf-token/", CSRFTokenView.as_view(), name="csrf_token"),
    path("auth/me/", CurrentUserView.as_view(), name="current_user"),
    path(
        "auth/password-reset/",
        PasswordResetRequestView.as_view(),
        name="password_reset_request",
    ),
    path(
        "auth/password-reset/confirm/",
        PasswordResetConfirmView.as_view(),
        name="password_reset_confirm",
    ),
    path(
        "auth/email-verification/",
        EmailVerificationRequestView.as_view(),
        name="email_verification_request",
    ),
    path(
        "auth/email-verification/confirm/",
        EmailVerificationConfirmView.as_view(),
        name="email_verification_confirm",
    ),
]

urlpatterns += router.urls
