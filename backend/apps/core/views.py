from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from . import health


class HealthView(APIView):
    """Reports API, PostgreSQL and Redis availability. 503 when degraded."""

    permission_classes = [AllowAny]

    def get(self, request):
        services = {
            "database": "ok" if health.check_database() else "error",
            "redis": "ok" if health.check_redis() else "error",
        }
        healthy = all(value == "ok" for value in services.values())
        return Response(
            {"status": "ok" if healthy else "degraded", "services": services},
            status=status.HTTP_200_OK if healthy else status.HTTP_503_SERVICE_UNAVAILABLE,
        )
