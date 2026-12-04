"""Views for user authentication and profile management."""

from datetime import datetime, timedelta
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.mail import BadHeaderError
from django.core.mail import send_mail
from django.conf import settings
from django.middleware.csrf import get_token
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.utils import timezone
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    CustomTokenObtainPairSerializer,
    TokenRefreshSerializer,
    UserCreateSerializer,
    UserSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    EmailVerificationConfirmSerializer,
    EmailVerificationRequestSerializer,
)
from .models import TokenBlacklist
from .utils import set_auth_cookies, clear_auth_cookies

User = get_user_model()


def send_verification_email(user):
    token = PasswordResetTokenGenerator().make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    verify_url = (
        f"{settings.FRONTEND_URL.rstrip('/')}/verify-email"
        f"?uid={uid}&token={token}"
    )
    return send_mail(
        subject="Verify your Viralora AI email",
        message=(
            f"Welcome to Viralora AI, {user.first_name or user.email}.\n\n"
            f"Verify your email address: {verify_url}\n\n"
            "If you did not create this account, you can ignore this email."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


def email_delivery_mode():
    return (
        "console"
        if settings.EMAIL_BACKEND.endswith("console.EmailBackend")
        else "smtp"
    )


class RegisterView(viewsets.ViewSet):
    """User registration endpoint."""

    permission_classes = [AllowAny]

    @action(detail=False, methods=["post"], url_path="register")
    def register(self, request):
        """Register a new user and set authentication cookies."""
        serializer = UserCreateSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            try:
                send_verification_email(user)
            except (OSError, BadHeaderError):
                user.delete()
                return Response(
                    {
                        "detail": (
                            "Registration could not send the verification email. "
                            "Check the server email configuration and try again."
                        )
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )

            return Response(
                {
                    "user": UserSerializer(user).data,
                    "message": (
                        "Registration successful. Check your email to verify "
                        "your account before signing in."
                    ),
                    "verification_required": True,
                    "email_delivery_mode": email_delivery_mode(),
                },
                status=status.HTTP_201_CREATED,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CustomTokenObtainPairView(TokenObtainPairView):
    """Login endpoint using email instead of username."""

    serializer_class = CustomTokenObtainPairSerializer
    
    def post(self, request, *args, **kwargs):
        """Override to handle auth errors appropriately and set cookies."""
        serializer = self.get_serializer(data=request.data)
        
        if serializer.is_valid():
            tokens = serializer.validated_data
            
            # Create response with user data (but no tokens in body)
            user_data = UserSerializer(serializer.user).data
            response = Response(
                {
                    "user": user_data,
                    "message": "Login successful",
                },
                status=status.HTTP_200_OK,
            )
            
            # Set authentication cookies instead of returning tokens
            response = set_auth_cookies(
                response, 
                tokens["refresh"], 
                tokens["access"]
            )
            
            return response
        
        # Determine if this is a field validation error (400) or auth failure (401)
        errors = serializer.errors
        
        # If the error is about missing 'detail' (from our validate method), it's an auth failure
        if "detail" in errors:
            return Response(errors, status=status.HTTP_401_UNAUTHORIZED)
        
        # If errors contain email/password specific messages from our validate method, they're auth failures
        auth_error_keys = {"email", "password"}
        if set(errors.keys()) & auth_error_keys:
            # Check if the error message indicates an auth failure
            for key, messages in errors.items():
                if key in auth_error_keys:
                    if any(
                        marker in str(message).lower()
                        for message in messages
                        for marker in (
                            "account found",
                            "incorrect",
                            "inactive",
                            "verify your email",
                        )
                    ):
                        return Response(errors, status=status.HTTP_401_UNAUTHORIZED)
        
        # Otherwise, it's a field validation error (missing required fields, invalid format, etc.)
        return Response(errors, status=status.HTTP_400_BAD_REQUEST)


class CustomTokenRefreshView(TokenRefreshView):
    """Token refresh endpoint using HttpOnly cookies."""

    serializer_class = TokenRefreshSerializer
    
    def post(self, request, *args, **kwargs):
        """Refresh access token using refresh token from cookies."""
        # Get refresh token from cookies
        refresh_token = request.COOKIES.get("refresh_token")
        
        if not refresh_token:
            return Response(
                {"detail": "Refresh token not found in cookies."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        
        # Check if token is blacklisted
        if TokenBlacklist.objects.filter(refresh_token=refresh_token).exists():
            return Response(
                {"detail": "Token has been revoked."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        
        # Prepare serializer data with the refresh token
        serializer_data = {"refresh": refresh_token}
        serializer = self.get_serializer(data=serializer_data)
        
        if serializer.is_valid():
            new_tokens = serializer.validated_data
            
            # Create response with success message
            response = Response(
                {"message": "Token refreshed successfully"},
                status=status.HTTP_200_OK,
            )
            
            # Set new access token in cookie
            # The refresh token stays the same (unless we implement rotation)
            response = set_auth_cookies(
                response,
                refresh_token,  # Keep the same refresh token
                new_tokens["access"],   # New access token
            )
            
            return response
        
        return Response(serializer.errors, status=status.HTTP_401_UNAUTHORIZED)


class LogoutView(APIView):
    """Logout endpoint to invalidate tokens."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Logout the user by blacklisting their refresh token."""
        refresh_token = request.COOKIES.get("refresh_token")
        
        if not refresh_token:
            return Response(
                {"detail": "No refresh token found."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        try:
            # Decode the refresh token to get the exp claim
            from rest_framework_simplejwt.tokens import RefreshToken
            token = RefreshToken(refresh_token)
            exp_timestamp = token.get("exp")
            
            # Convert timestamp to datetime
            expires_at = datetime.fromtimestamp(exp_timestamp)
            
            # Blacklist the refresh token
            TokenBlacklist.objects.create(
                refresh_token=refresh_token,
                user=request.user,
                expires_at=expires_at,
            )
            
            # Create response and clear cookies
            response = Response(
                {"message": "Logout successful"},
                status=status.HTTP_200_OK,
            )
            response = clear_auth_cookies(response)
            
            return response
            
        except Exception as e:
            return Response(
                {"detail": f"Logout failed: {str(e)}"},
                status=status.HTTP_400_BAD_REQUEST,
            )


class CSRFTokenView(APIView):
    """Get CSRF token for protected requests."""

    permission_classes = [AllowAny]

    def get(self, request):
        """Return the CSRF token for the client."""
        csrf_token = get_token(request)
        return Response(
            {
                "csrfToken": csrf_token,
                "message": "CSRF token retrieved successfully",
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetRequestView(APIView):
    """Send a password-reset link without revealing account existence."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower()

        try:
            user = User.objects.get(email__iexact=email, is_active=True)
        except User.DoesNotExist:
            user = None

        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = PasswordResetTokenGenerator().make_token(user)
            reset_url = (
                f"{settings.FRONTEND_URL.rstrip('/')}/reset-password"
                f"?uid={uid}&token={token}"
            )
            try:
                send_mail(
                    subject="Reset your Viralora AI password",
                    message=(
                        "A password reset was requested for your Viralora AI account.\n\n"
                        f"Reset your password: {reset_url}\n\n"
                        "If you did not request this, you can ignore this email. "
                        "The link expires according to the configured reset timeout."
                    ),
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )
            except (OSError, BadHeaderError):
                return Response(
                    {"detail": "The reset email could not be delivered."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )

        return Response(
            {
                "message": (
                    "If an active account exists for that email, "
                    "a password reset link has been sent."
                ),
                "email_delivery_mode": email_delivery_mode(),
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    """Replace a password with a valid, unexpired Django reset token."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            user_id = force_str(
                urlsafe_base64_decode(serializer.validated_data["uid"])
            )
            user = User.objects.get(pk=user_id, is_active=True)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response(
                {"detail": "The password reset link is invalid or expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not PasswordResetTokenGenerator().check_token(
            user, serializer.validated_data["token"]
        ):
            return Response(
                {"detail": "The password reset link is invalid or expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.set_password(serializer.validated_data["password"])
        user.save(update_fields=["password", "updated_at"])
        return Response(
            {"message": "Password reset successfully. You can now sign in."},
            status=status.HTTP_200_OK,
        )


class EmailVerificationConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EmailVerificationConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user_id = force_str(
                urlsafe_base64_decode(serializer.validated_data["uid"])
            )
            user = User.objects.get(pk=user_id)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response(
                {"detail": "The verification link is invalid or expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not PasswordResetTokenGenerator().check_token(
            user, serializer.validated_data["token"]
        ):
            return Response(
                {"detail": "The verification link is invalid or expired."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not user.email_verified:
            user.email_verified = True
            user.email_verified_at = timezone.now()
            user.save(update_fields=["email_verified", "email_verified_at", "updated_at"])
        return Response(
            {"message": "Email verified successfully. You can now sign in."},
            status=status.HTTP_200_OK,
        )


class EmailVerificationRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = EmailVerificationRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            user = User.objects.get(
                email__iexact=serializer.validated_data["email"],
                is_active=True,
                email_verified=False,
            )
        except User.DoesNotExist:
            user = None
        if user:
            try:
                send_verification_email(user)
            except (OSError, BadHeaderError):
                return Response(
                    {"detail": "The verification email could not be delivered."},
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
        return Response(
            {
                "message": (
                    "If an unverified account exists for that email, "
                    "a new verification link has been sent."
                ),
                "email_delivery_mode": email_delivery_mode(),
            },
            status=status.HTTP_200_OK,
        )


class CurrentUserView(APIView):
    """Get and update current user profile."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get current user's profile."""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        """Update current user's profile."""
        serializer = UserSerializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UpdateProfileView(APIView):
    """Update current user's profile."""

    permission_classes = [IsAuthenticated]

    def patch(self, request):
        """Update current user's profile."""
        serializer = UserSerializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserViewSet(viewsets.ModelViewSet):
    """User profile and details endpoints."""

    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=["get"], url_path="me")
    def me(self, request):
        """Get current user's profile."""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)

    @action(detail=False, methods=["patch"], url_path="me")
    def update_profile(self, request):
        """Update current user's profile."""
        serializer = self.get_serializer(
            request.user, data=request.data, partial=True
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
