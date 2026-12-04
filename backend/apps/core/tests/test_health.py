from unittest import mock

from django.test import SimpleTestCase, TestCase
from django.urls import reverse


class HealthEndpointTests(TestCase):
    url = "/api/v1/health/"

    def test_url_resolves(self):
        self.assertEqual(reverse("health"), self.url)

    @mock.patch("apps.core.health.check_redis", return_value=True)
    def test_healthy(self, _redis):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.json(),
            {"status": "ok", "services": {"database": "ok", "redis": "ok"}},
        )

    @mock.patch("apps.core.health.check_redis", return_value=False)
    def test_degraded_when_redis_down(self, _redis):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, 503)
        body = response.json()
        self.assertEqual(body["status"], "degraded")
        self.assertEqual(body["services"], {"database": "ok", "redis": "error"})


class RedisCheckTests(SimpleTestCase):
    def test_returns_false_when_unreachable(self):
        from apps.core import health

        with self.settings(REDIS_URL="redis://127.0.0.1:1/0"):
            self.assertFalse(health.check_redis())
