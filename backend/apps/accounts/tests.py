"""Tests for user authentication and profile management."""

from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core import mail
from django.test import override_settings
from django.test import TestCase
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.test import APITestCase, APIClient
from rest_framework import status

User = get_user_model()


class UserManagerTests(TestCase):
    """Test suite for UserManager."""

    def test_create_user(self):
        """Test creating a regular user."""
        user = User.objects.create_user(
            email="testuser@example.com",
            password="testpass123",
            first_name="Test",
            last_name="User",
        )
        self.assertEqual(user.email, "testuser@example.com")
        self.assertEqual(user.first_name, "Test")
        self.assertEqual(user.last_name, "User")
        self.assertTrue(user.check_password("testpass123"))
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_create_user_without_email_raises_error(self):
        """Test that creating user without email raises ValueError."""
        with self.assertRaises(ValueError):
            User.objects.create_user(email="", password="testpass123")

    def test_create_superuser(self):
        """Test creating a superuser."""
        admin = User.objects.create_superuser(
            email="admin@example.com", password="adminpass123"
        )
        self.assertEqual(admin.email, "admin@example.com")
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)

    def test_email_normalization(self):
        """Test that email is normalized."""
        user = User.objects.create_user(
            email="TestUser@Example.COM", password="testpass123"
        )
        self.assertEqual(user.email, "testuser@example.com")

    def test_duplicate_email_raises_error(self):
        """Test that duplicate email raises integrity error."""
        User.objects.create_user(email="duplicate@example.com", password="pass123")
        with self.assertRaises(Exception):  # IntegrityError
            User.objects.create_user(email="duplicate@example.com", password="pass456")


class UserModelTests(TestCase):
    """Test suite for User model."""

    def setUp(self):
        """Create a test user."""
        self.user = User.objects.create_user(
            email="testuser@example.com",
            password="testpass123",
            first_name="John",
            last_name="Doe",
        )

    def test_full_name_property(self):
        """Test full_name property."""
        self.assertEqual(self.user.full_name, "John Doe")

    def test_full_name_fallback_to_email(self):
        """Test full_name falls back to email when names are empty."""
        user = User.objects.create_user(email="nameless@example.com", password="pass123")
        self.assertEqual(user.full_name, "nameless@example.com")

    def test_user_string_representation(self):
        """Test __str__ returns email."""
        self.assertEqual(str(self.user), "testuser@example.com")

    def test_user_is_active_by_default(self):
        """Test that new users are active by default."""
        self.assertTrue(self.user.is_active)

    def test_user_created_at_timestamp(self):
        """Test that created_at is set."""
        self.assertIsNotNone(self.user.created_at)

    def test_user_updated_at_timestamp(self):
        """Test that updated_at is set."""
        self.assertIsNotNone(self.user.updated_at)


@override_settings(EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend")
class UserRegistrationAPITests(APITestCase):
    """Test suite for user registration endpoint."""

    def setUp(self):
        """Set up test client."""
        self.client = APIClient()

    def test_register_user_success(self):
        """Test successful user registration."""
        data = {
            "email": "newuser@example.com",
            "password": "securepass123",
            "password_confirm": "securepass123",
            "first_name": "New",
            "last_name": "User",
        }
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("user", response.data)
        self.assertIn("message", response.data)
        self.assertEqual(response.data["user"]["email"], "newuser@example.com")
        self.assertTrue(response.data["verification_required"])
        self.assertFalse(response.data["user"]["email_verified"])
        self.assertNotIn("access_token", self.client.cookies)
        self.assertNotIn("refresh_token", self.client.cookies)
        self.assertEqual(len(mail.outbox), 1)

    def test_register_user_password_mismatch(self):
        """Test registration fails when passwords don't match."""
        data = {
            "email": "newuser@example.com",
            "password": "securepass123",
            "password_confirm": "differentpass123",
        }
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password", response.data)

    def test_register_user_short_password(self):
        """Test registration fails with password < 8 characters."""
        data = {
            "email": "newuser@example.com",
            "password": "short",
            "password_confirm": "short",
        }
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_user_invalid_email(self):
        """Test registration fails with invalid email."""
        data = {
            "email": "invalidemail",
            "password": "securepass123",
            "password_confirm": "securepass123",
        }
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_user_duplicate_email(self):
        """Test registration fails with duplicate email."""
        User.objects.create_user(email="existing@example.com", password="pass123")
        data = {
            "email": "existing@example.com",
            "password": "securepass123",
            "password_confirm": "securepass123",
        }
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_missing_fields(self):
        """Test registration fails when required fields are missing."""
        data = {"email": "newuser@example.com"}
        response = self.client.post("/api/v1/auth/register/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class UserLoginAPITests(APITestCase):
    """Test suite for login endpoint."""

    def setUp(self):
        """Create a test user."""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="testuser@example.com", password="testpass123"
        )

    def test_login_success(self):
        """Test successful login."""
        data = {"email": "testuser@example.com", "password": "testpass123"}
        response = self.client.post("/api/v1/auth/login/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("user", response.data)
        self.assertIn("message", response.data)
        # Verify cookies are set
        self.assertIn("access_token", self.client.cookies)
        self.assertIn("refresh_token", self.client.cookies)

    def test_login_wrong_password(self):
        """Test login with wrong password."""
        data = {"email": "testuser@example.com", "password": "wrongpass"}
        response = self.client.post("/api/v1/auth/login/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_nonexistent_email(self):
        """Test login with non-existent email."""
        data = {"email": "nonexistent@example.com", "password": "anypass"}
        response = self.client.post("/api/v1/auth/login/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_inactive_user(self):
        """Test login with inactive user fails."""
        self.user.is_active = False
        self.user.save()
        data = {"email": "testuser@example.com", "password": "testpass123"}
        response = self.client.post("/api/v1/auth/login/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_missing_credentials(self):
        """Test login with missing credentials."""
        data = {"email": "testuser@example.com"}
        response = self.client.post("/api/v1/auth/login/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class UserCurrentProfileAPITests(APITestCase):
    """Test suite for current user profile endpoint."""

    def setUp(self):
        """Create a test user and authenticate."""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="testuser@example.com",
            password="testpass123",
            first_name="Test",
            last_name="User",
        )
        # Get tokens via cookies
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": "testuser@example.com", "password": "testpass123"},
            format="json",
        )
        # Cookies are automatically managed by the client
        # No need to manually set credentials - they're in cookies

    def test_get_current_user_profile(self):
        """Test retrieving current user profile."""
        response = self.client.get("/api/v1/auth/me/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], "testuser@example.com")
        self.assertEqual(response.data["first_name"], "Test")
        self.assertEqual(response.data["last_name"], "User")
        self.assertEqual(response.data["full_name"], "Test User")

    def test_update_current_user_profile(self):
        """Test updating current user profile."""
        data = {"first_name": "Updated", "last_name": "Name"}
        response = self.client.patch("/api/v1/auth/me/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["first_name"], "Updated")
        self.assertEqual(response.data["last_name"], "Name")
        # Verify in database
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "Updated")

    def test_get_current_user_without_auth(self):
        """Test that unauthenticated user cannot access profile."""
        # Create a new client without cookies
        unauthenticated_client = APIClient()
        response = unauthenticated_client.get("/api/v1/auth/me/")
        # DRF may return 401 or 403 depending on configuration
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_cannot_modify_email_via_profile_update(self):
        """Test that email cannot be modified via profile update."""
        data = {"email": "newemail@example.com"}
        response = self.client.patch("/api/v1/auth/me/", data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Email should not be updated (it's read-only)
        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "testuser@example.com")


class TokenRefreshAPITests(APITestCase):
    """Test suite for token refresh endpoint."""

    def setUp(self):
        """Create a test user and get tokens."""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email="testuser@example.com", password="testpass123"
        )
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": "testuser@example.com", "password": "testpass123"},
            format="json",
        )
        # Tokens are now in cookies, not in response data
        self.refresh_token = self.client.cookies.get("refresh_token")

    def test_refresh_token_success(self):
        """Test successful token refresh."""
        # With HttpOnly cookies, the refresh endpoint doesn't need a request body
        response = self.client.post("/api/v1/auth/refresh/", format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("message", response.data)
        # Verify new access token cookie is set
        self.assertIn("access_token", self.client.cookies)

    def test_refresh_invalid_token(self):
        """Test refresh with invalid token."""
        # Clear cookies to simulate invalid token
        self.client.cookies.clear()
        response = self.client.post("/api/v1/auth/refresh/", format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_refresh_missing_token(self):
        """Test refresh without token."""
        # Clear cookies to simulate missing token
        self.client.cookies.clear()
        response = self.client.post("/api/v1/auth/refresh/", format="json")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class InvalidCookieAuthenticationTests(APITestCase):
    """Expired cookies must not block public bootstrap or refresh endpoints."""

    def setUp(self):
        self.client.cookies["access_token"] = "expired-or-invalid-token"

    def test_invalid_access_cookie_does_not_block_csrf_bootstrap(self):
        response = self.client.get("/api/v1/auth/csrf-token/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("csrfToken", response.data)

    def test_invalid_access_cookie_remains_unauthenticated(self):
        response = self.client.get("/api/v1/auth/me/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    FRONTEND_URL="http://localhost:3000",
)
class PasswordResetAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="reset@example.com", password="old-password-123"
        )

    def test_request_reset_sends_email_for_existing_account(self):
        response = self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": self.user.email},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("http://localhost:3000/reset-password", mail.outbox[0].body)

    def test_request_reset_does_not_reveal_unknown_account(self):
        response = self.client.post(
            "/api/v1/auth/password-reset/",
            {"email": "unknown@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 0)
        self.assertIn("If an active account exists", response.data["message"])

    def test_valid_token_resets_password_once(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        token = PasswordResetTokenGenerator().make_token(self.user)
        response = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "uid": uid,
                "token": token,
                "password": "new-strong-password-123",
                "password_confirm": "new-strong-password-123",
            },
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password("new-strong-password-123"))

        reused = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "uid": uid,
                "token": token,
                "password": "another-strong-password-123",
                "password_confirm": "another-strong-password-123",
            },
            format="json",
        )
        self.assertEqual(reused.status_code, status.HTTP_400_BAD_REQUEST)

    def test_invalid_token_and_mismatched_password_are_rejected(self):
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        invalid = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "uid": uid,
                "token": "invalid-token",
                "password": "new-strong-password-123",
                "password_confirm": "new-strong-password-123",
            },
            format="json",
        )
        self.assertEqual(invalid.status_code, status.HTTP_400_BAD_REQUEST)

        mismatch = self.client.post(
            "/api/v1/auth/password-reset/confirm/",
            {
                "uid": uid,
                "token": PasswordResetTokenGenerator().make_token(self.user),
                "password": "new-strong-password-123",
                "password_confirm": "different-password-123",
            },
            format="json",
        )
        self.assertEqual(mismatch.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("password_confirm", mismatch.data)


@override_settings(
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    FRONTEND_URL="http://localhost:3000",
)
class EmailVerificationAPITests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="verify@example.com",
            password="old-password-123",
            email_verified=False,
            email_verified_at=None,
        )

    def test_unverified_user_cannot_log_in(self):
        response = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": "old-password-123"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn("Verify your email", str(response.data))

    def test_verification_email_and_confirm_flow(self):
        requested = self.client.post(
            "/api/v1/auth/email-verification/",
            {"email": self.user.email},
            format="json",
        )
        self.assertEqual(requested.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 1)
        uid = urlsafe_base64_encode(force_bytes(self.user.pk))
        token = PasswordResetTokenGenerator().make_token(self.user)
        confirmed = self.client.post(
            "/api/v1/auth/email-verification/confirm/",
            {"uid": uid, "token": token},
            format="json",
        )
        self.assertEqual(confirmed.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.email_verified)
        self.assertIsNotNone(self.user.email_verified_at)

        login = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.user.email, "password": "old-password-123"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)

    def test_verification_request_does_not_reveal_unknown_account(self):
        response = self.client.post(
            "/api/v1/auth/email-verification/",
            {"email": "unknown@example.com"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(mail.outbox), 0)
