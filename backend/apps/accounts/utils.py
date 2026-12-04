"""Utility functions for authentication."""

from datetime import timedelta
from rest_framework.response import Response
from rest_framework_simplejwt.settings import api_settings
from rest_framework_simplejwt.tokens import RefreshToken
from django.conf import settings


def set_auth_cookies(response: Response, refresh_token: str, access_token: str) -> Response:
    """Set authentication tokens in HttpOnly cookies."""
    
    # Calculate token expiry times
    access_lifetime = api_settings.ACCESS_TOKEN_LIFETIME
    refresh_lifetime = api_settings.REFRESH_TOKEN_LIFETIME
    
    # Determine if cookies should be secure (production) or not (development)
    secure = settings.SECURE_COOKIES
    same_site = settings.CSRF_COOKIE_SAMESITE
    
    # Set the refresh token cookie (longer lifetime for persistent sessions)
    response.set_cookie(
        key="refresh_token",
        value=str(refresh_token),
        max_age=int(refresh_lifetime.total_seconds()),
        expires=None,
        path="/",
        domain=None,
        secure=secure,
        httponly=True,
        samesite=same_site,
    )
    
    # Set the access token cookie (shorter lifetime for security)
    response.set_cookie(
        key="access_token",
        value=str(access_token),
        max_age=int(access_lifetime.total_seconds()),
        expires=None,
        path="/",
        domain=None,
        secure=secure,
        httponly=True,
        samesite=same_site,
    )
    
    return response


def clear_auth_cookies(response: Response) -> Response:
    """Clear authentication cookies on logout."""
    response.delete_cookie(
        "refresh_token",
        path="/",
        domain=None,
    )
    response.delete_cookie(
        "access_token",
        path="/",
        domain=None,
    )
    return response
