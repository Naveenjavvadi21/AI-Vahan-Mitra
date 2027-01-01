"""
Unit & Integration Tests for AI Vision Integration, Local CV Pixel Analyzer,
Mitra AI Chat, AI Configuration API, and Maintenance Budget Optimizer.
"""

import io
import json
import os
import sys
import unittest
from unittest.mock import patch, MagicMock

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from PIL import Image, ImageDraw
from app import app
from services.ai_vision_client import (
    AI_CONFIG,
    analyze_road_image_with_ai,
    get_ai_status,
)


def _make_png_bytes(kind="healthy"):
    img = Image.new("RGB", (256, 256), color=(115, 118, 120))
    draw = ImageDraw.Draw(img)
    if kind == "pothole":
        # Dark irregular crater in center with bright edge rim
        draw.ellipse((68, 68, 188, 188), fill=(22, 22, 24), outline=(210, 210, 210), width=4)
        draw.ellipse((86, 86, 170, 170), fill=(12, 12, 14))
    elif kind == "alligator":
        # Dense intersecting fatigue crack network
        for step in range(24, 240, 28):
            draw.line((20, step, 236, step + 18), fill=(20, 20, 20), width=3)
            draw.line((step, 20, step - 14, 236), fill=(25, 25, 25), width=3)
    elif kind == "transverse":
        draw.line((12, 128, 244, 132), fill=(18, 18, 18), width=4)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


class TestAIIntegration(unittest.TestCase):
    def setUp(self):
        self.client = app.test_client()
        self._orig_provider = AI_CONFIG["provider"]
        self._orig_gemini = AI_CONFIG["gemini_api_key"]

    def tearDown(self):
        AI_CONFIG["provider"] = self._orig_provider
        AI_CONFIG["gemini_api_key"] = self._orig_gemini

    def test_local_cv_distinguishes_healthy_vs_pothole_vs_crack(self):
        AI_CONFIG["provider"] = "local_cv"

        healthy_res = analyze_road_image_with_ai(_make_png_bytes("healthy"), "img1.png")
        self.assertEqual(healthy_res["damage_type"], "No Damage (Healthy Road)")
        self.assertEqual(healthy_res["severity"], "None")
        self.assertIsNone(healthy_res["bounding_box"])

        pothole_res = analyze_road_image_with_ai(_make_png_bytes("pothole"), "img2.png")
        self.assertEqual(pothole_res["damage_type"], "Pothole")
        self.assertIsNotNone(pothole_res["bounding_box"])

        crack_res = analyze_road_image_with_ai(_make_png_bytes("alligator"), "img3.png")
        self.assertIn("Crack", crack_res["damage_type"])

    @patch("services.ai_vision_client.requests.post")
    def test_gemini_vision_integration_parses_structured_json(self, mock_post):
        AI_CONFIG["provider"] = "gemini"
        AI_CONFIG["gemini_api_key"] = "test-gemini-key-123456"

        fake_payload = {
            "is_road_surface": True,
            "damage_type": "Alligator Crack",
            "severity": "Critical",
            "confidence": 0.96,
            "risk_base": 88,
            "estimated_area_sqm": 3.4,
            "estimated_depth_cm": 2.8,
            "bounding_box": {"ymin": 0.15, "xmin": 0.12, "ymax": 0.82, "xmax": 0.88},
            "current_condition": "Severe fatigue crack network visible across wheelpath.",
            "deterioration_timeline": "High risk of pothole formation within 10 days.",
            "recommendation": "Execute cold milling and micro-surfacing overlay.",
            "preventive_window_days": 5,
        }
        mock_resp = MagicMock()
        mock_resp.raise_for_status.return_value = None
        mock_resp.json.return_value = {
            "candidates": [{"content": {"parts": [{"text": json.dumps(fake_payload)}]}}]
        }
        mock_post.return_value = mock_resp

        res = analyze_road_image_with_ai(_make_png_bytes("alligator"), "sample.png")
        self.assertEqual(res["damage_type"], "Alligator Crack")
        self.assertEqual(res["severity"], "Critical")
        self.assertEqual(res["confidence"], 0.96)
        self.assertIn("Google Gemini Vision", res["ai_provider_used"])
        self.assertIsNone(res["fallback_reason"])

    def test_ai_config_masks_keys(self):
        AI_CONFIG["gemini_api_key"] = "AIzaSyTestSecretKey9876"
        res = self.client.get("/api/ai/config")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["providers"]["gemini"]["configured"])
        self.assertNotIn("AIzaSyTestSecretKey9876", json.dumps(data))
        self.assertIn("••••", data["providers"]["gemini"]["masked_key"])

    def test_ai_detect_multipart_upload(self):
        AI_CONFIG["provider"] = "local_cv"
        png_bytes = _make_png_bytes("pothole")
        res = self.client.post(
            "/api/ai/detect",
            data={"image": (io.BytesIO(png_bytes), "road_scan.png")},
            content_type="multipart/form-data",
        )
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["detected"])
        self.assertEqual(data["primary_damage"]["damage_type"], "Pothole")

    def test_mitra_ai_chat_endpoint(self):
        AI_CONFIG["provider"] = "local_cv"
        res = self.client.post("/api/ai/chat", json={"message": "What are the PWD SOR rates?"})
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("PWD-SOR", data["reply"])

    def test_budget_optimizer_endpoint(self):
        res = self.client.post("/api/budget/optimize", json={"budget_inr": 15000})
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertLessEqual(data["allocated_spend"], 15000.0)
        self.assertGreaterEqual(data["selected_count"], 1)


if __name__ == "__main__":
    unittest.main()
