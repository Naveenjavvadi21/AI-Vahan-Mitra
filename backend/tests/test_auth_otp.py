"""
Unit & Integration Tests for Username/Password Authentication,
Cloudflare Turnstile Verification, and Real Email OTP Signup / Reset.
"""

import os
import sys
import unittest
from unittest.mock import patch, MagicMock

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app
from database import db
from services.auth_otp_service import AUTH_CONFIG


class TestAuthAndCloudflareOTP(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self._orig_worker_url = AUTH_CONFIG["cf_worker_url"]
        self._orig_worker_secret = AUTH_CONFIG["cf_worker_secret"]
        self._orig_pref_transport = AUTH_CONFIG["preferred_email_transport"]
        self._orig_users = list(db.users)

    def tearDown(self):
        AUTH_CONFIG["cf_worker_url"] = self._orig_worker_url
        AUTH_CONFIG["cf_worker_secret"] = self._orig_worker_secret
        AUTH_CONFIG["preferred_email_transport"] = self._orig_pref_transport
        db.users = self._orig_users

    @patch("app.save_persisted_users")
    def test_login_requires_valid_username_and_password(self, _mock_save):
        # Missing password -> 400
        res = self.client.post("/api/auth/login", json={"username": "admin"})
        self.assertEqual(res.status_code, 400)

        # Wrong password -> 401
        res = self.client.post("/api/auth/login", json={"username": "admin", "role": "Admin", "password": "wrong"})
        self.assertEqual(res.status_code, 401)

        # Correct username + password + role -> 200 with session token
        res = self.client.post("/api/auth/login", json={"username": "admin", "role": "Admin", "password": "password123"})
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("token", data)
        self.assertEqual(data["user"]["username"], "admin")
        self.assertNotIn("password", data["user"])
        self.assertNotIn("password_hash", data["user"])

        # /api/auth/me requires token
        unauth = self.client.get("/api/auth/me")
        self.assertEqual(unauth.status_code, 401)
        authed = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
        self.assertEqual(authed.status_code, 200)
        self.assertEqual(authed.get_json()["user"]["username"], "admin")

    def test_register_rejects_missing_turnstile_token(self):
        AUTH_CONFIG["cf_worker_url"] = "https://otp-worker.example.workers.dev"
        res = self.client.post(
            "/api/auth/register/send-otp",
            json={
                "name": "Test Citizen",
                "username": "new_citizen_99",
                "email": "newcitizen99@example.com",
                "password": "StrongPassword123",
                "role": "Citizen",
            },
        )
        self.assertEqual(res.status_code, 403)
        self.assertIn("Turnstile", res.get_json()["error"])

    @patch("services.auth_otp_service.save_persisted_users")
    @patch("services.auth_otp_service.requests.post")
    def test_register_cloudflare_turnstile_and_email_otp_flow(self, mock_post, _mock_save):
        AUTH_CONFIG["cf_worker_url"] = "https://otp-worker.example.workers.dev"
        AUTH_CONFIG["cf_worker_secret"] = "worker-secret-xyz"
        AUTH_CONFIG["preferred_email_transport"] = "cloudflare_worker"

        captured = {}

        def fake_post(url, **kwargs):
            resp = MagicMock()
            resp.raise_for_status.return_value = None
            if "turnstile/v0/siteverify" in url:
                resp.json.return_value = {"success": True}
            else:
                captured["otp"] = kwargs["json"]["otp"]
                captured["to"] = kwargs["json"]["to"]
                resp.json.return_value = {"success": True}
            return resp

        mock_post.side_effect = fake_post

        # Step 1: Send OTP
        send_res = self.client.post(
            "/api/auth/register/send-otp",
            json={
                "name": "Ananya Rao",
                "username": "ananya_rao",
                "email": "ananya.rao@example.com",
                "password": "MyPassword123",
                "role": "Citizen",
                "turnstile_token": "valid-cf-token",
            },
        )
        self.assertEqual(send_res.status_code, 200)
        self.assertEqual(send_res.get_json()["delivery_channel"], "cloudflare_worker")
        self.assertEqual(captured["to"], "ananya.rao@example.com")
        self.assertEqual(len(captured["otp"]), 6)

        # Step 2: Wrong OTP rejected
        bad_verify = self.client.post(
            "/api/auth/register/verify-otp",
            json={"email": "ananya.rao@example.com", "otp": "000000" if captured["otp"] != "000000" else "111111"},
        )
        self.assertEqual(bad_verify.status_code, 401)

        # Step 3: Correct OTP verifies and creates account
        ok_verify = self.client.post(
            "/api/auth/register/verify-otp",
            json={"email": "ananya.rao@example.com", "otp": captured["otp"]},
        )
        self.assertEqual(ok_verify.status_code, 201)
        payload = ok_verify.get_json()
        self.assertTrue(payload["success"])
        self.assertEqual(payload["user"]["username"], "ananya_rao")
        self.assertTrue(payload["user"]["email_verified"])

        # Step 4: Newly registered user can log in with username + password
        with patch("app.save_persisted_users"):
            login_res = self.client.post(
                "/api/auth/login",
                json={"username": "ananya_rao", "role": "Citizen", "password": "MyPassword123"},
            )
            self.assertEqual(login_res.status_code, 200)
            login_user = login_res.get_json()["user"]
            self.assertEqual(login_user["login_count"], 2)
            self.assertIsNotNone(login_user["last_login_at"])

        # Step 5: GET /api/users exposes newly registered user and login metadata (without passwords)
        users_res = self.client.get("/api/users")
        self.assertEqual(users_res.status_code, 200)
        users_data = users_res.get_json()
        ananya = next((u for u in users_data["users"] if u["username"] == "ananya_rao"), None)
        self.assertIsNotNone(ananya)
        self.assertEqual(ananya["login_count"], 2)
        self.assertTrue(ananya["cloudflare_verified"])
        self.assertNotIn("password_hash", ananya)


if __name__ == "__main__":
    unittest.main()
