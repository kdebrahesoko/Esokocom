"""No-network regression guard for the published API startup probe."""
import pathlib
import tomllib
import unittest


class HealthProbeConfigTest(unittest.TestCase):
    def test_api_probe_targets_existing_health_route(self):
        artifact = pathlib.Path(__file__).resolve().parents[1]
        config = tomllib.loads(
            (artifact / ".replit-artifact/artifact.toml").read_text()
        )
        service, = config["services"]
        self.assertEqual(
            service["production"]["health"]["startup"]["path"], "/api/healthz"
        )
        self.assertIn('router.get("/healthz"', (artifact / "src/routes/health.ts").read_text())
        self.assertIn("/api", service["paths"])


if __name__ == "__main__":
    unittest.main()
