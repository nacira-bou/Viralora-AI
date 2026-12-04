"""Custom authentication backend for JWT stored in HttpOnly cookies."""

from rest_framework.authentication import BaseAuthentication
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import InvalidToken, AuthenticationFailed as JWTAuthenticationFailed


class CookieJWTAuthentication(BaseAuthentication):
    """
    Custom authentication backend that reads JWT tokens from HttpOnly cookies.
    Falls back to Authorization header if cookies are not present.
    """

    def authenticate(self, request):
        """Extract JWT from cookies or Authorization header."""
        
        # Try to get the access token from cookies first
        access_token = request.COOKIES.get("access_token")
        
        # Bearer authentication is handled by DRF SimpleJWT's configured
        # authenticator. This class is responsible only for cookie access.
        if not access_token:
            return None
        
        try:
            jwt_auth = JWTAuthentication()
            validated_token = jwt_auth.get_validated_token(access_token)
            return jwt_auth.get_user(validated_token), validated_token
        except (InvalidToken, JWTAuthenticationFailed):
            # An expired access cookie must not block CSRF bootstrap or refresh.
            # Protected endpoints will still be unauthenticated because no
            # valid user is returned here.
            return None
