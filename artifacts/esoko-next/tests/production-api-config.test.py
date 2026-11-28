"""Database-free regression checks for production inter-artifact routing.

Run: python3 artifacts/esoko-next/tests/production-api-config.test.py
Only reads TOML; never starts a service or opens a network connection.
"""
import pathlib
import tomllib
import unittest
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[3]


def service(artifact):
    path = ROOT / "artifacts" / artifact / ".replit-artifact" / "artifact.toml"
    with path.open("rb") as source:
        return tomllib.load(source)["services"][0]


class ProductionApiRouting(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.web = service("esoko-next")
        cls.api = service("api-server")
        cls.url = urlsplit(
            cls.web["production"]["run"]["env"]["ESOKO_INTERNAL_API_BASE_URL"]
        )

    def test_production_uses_assigned_api_listener_not_preview_gateway(self):
        self.assertEqual(self.url.port, self.api["localPort"])
        self.assertEqual(self.url.port, int(self.api["production"]["run"]["env"]["PORT"]))
        self.assertNotEqual(self.url.port, 80)

    def test_internal_url_preserves_api_prefix_without_credentials(self):
        self.assertEqual((self.url.scheme, self.url.hostname, self.url.path),
                         ("http", "127.0.0.1", "/api/"))
        self.assertIsNone(self.url.username)
        self.assertIsNone(self.url.password)
        self.assertEqual((self.url.query, self.url.fragment), ("", ""))
        self.assertIn("/api", self.api["paths"])

    def test_development_keeps_preview_gateway(self):
        self.assertEqual(self.web["env"]["ESOKO_INTERNAL_API_BASE_URL"],
                         "http://127.0.0.1:80/api/")

    def test_production_server_and_routing_are_preserved(self):
        self.assertEqual(self.web["production"]["run"]["env"]["NODE_ENV"], "production")
        self.assertEqual(self.web["production"]["run"]["args"],
                         ["pnpm", "--filter", "@workspace/esoko-next", "run", "start"])
        self.assertEqual(self.web["paths"], ["/esoko-next"])
        self.assertEqual(self.web["localPort"], 22619)


if __name__ == "__main__":
    unittest.main()
