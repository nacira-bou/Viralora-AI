"""Serializers for user authentication and profiles."""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenRefreshSerializer

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Serializer for user data."""

    full_name = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "full_name", "is_active", "email_verified", "created_at"]
        read_only_fields = ["id", "email", "email_verified", "created_at"]


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""

    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["email", "password", "password_confirm", "first_name", "last_name"]

    def validate(self, data):
        """Validate that passwords match."""
        if data["password"] != data.pop("password_confirm"):
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        """Create and return a new user."""
        return User.objects.create_user(
            **validated_data,
            email_verified=False,
            email_verified_at=None,
        )


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom token serializer to include user data."""

    @classmethod
    def get_token(cls, user):
        """Add custom claims to token."""
        token = super().get_token(user)
        token["email"] = user.email
        token["full_name"] = user.full_name
        return token

    def validate(self, attrs):
        """Override to use email instead of username."""
        email = attrs.get("email")
        password = attrs.get("password")

        if email and password:
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                raise serializers.ValidationError(
                    {"email": "No account found with this email."}
                )

            if not user.check_password(password):
                raise serializers.ValidationError({"password": "Incorrect password."})

            if not user.is_active:
                raise serializers.ValidationError({"email": "This account is inactive."})

            if not user.email_verified:
                raise serializers.ValidationError(
                    {"email": "Verify your email address before signing in."}
                )

            self.user = user
        else:
            raise serializers.ValidationError(
                {"detail": "Email and password are required."}
            )

        refresh = self.get_token(self.user)
        data = {"access": str(refresh.access_token), "refresh": str(refresh)}
        return data

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Allow email field instead of username
        self.fields["email"] = serializers.EmailField(required=True)
        if "username" in self.fields:
            del self.fields["username"]


class TokenRefreshSerializer(TokenRefreshSerializer):
    """Standard token refresh serializer."""

    pass


class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs["password"] != attrs["password_confirm"]:
            raise serializers.ValidationError(
                {"password_confirm": "Passwords do not match."}
            )
        validate_password(attrs["password"])
        return attrs


class EmailVerificationRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()


class EmailVerificationConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
