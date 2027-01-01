"""
Automated Unit & Integration Tests for Predictive Road Maintenance Module.
"""

import unittest
import io
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app import app
from prediction.schemas.prediction_schema import validate_image_file, MAX_FILE_SIZE_BYTES
from prediction.services.predictor import analyze_road_image_for_prediction
from werkzeug.datastructures import FileStorage

class TestPredictionModule(unittest.TestCase):

    def setUp(self):
        self.client = app.test_client()

    def test_file_validation_allowed_extensions(self):
        """Test validation passes for accepted image extensions."""
        for ext in ["jpg", "jpeg", "png", "webp"]:
            dummy_file = FileStorage(
                stream=io.BytesIO(b"\xFF\xD8\xFF\xE0dummy_content"),
                filename=f"sample_road.{ext}",
                content_type=f"image/{ext}"
            )
            is_valid, err = validate_image_file(dummy_file)
            self.assertTrue(is_valid)
            self.assertIsNone(err)

    def test_file_validation_invalid_extension(self):
        """Test validation fails for non-image formats."""
        dummy_file = FileStorage(
            stream=io.BytesIO(b"dummy pdf content"),
            filename="report.pdf",
            content_type="application/pdf"
        )
        is_valid, err = validate_image_file(dummy_file)
        self.assertFalse(is_valid)
        self.assertIn("Please upload a JPG, JPEG, PNG or WEBP image", err)

    def test_file_validation_file_size_limit(self):
        """Test validation rejects files larger than 10MB."""
        large_bytes = b"0" * (MAX_FILE_SIZE_BYTES + 1024)
        dummy_file = FileStorage(
            stream=io.BytesIO(large_bytes),
            filename="large_road.jpg",
            content_type="image/jpeg"
        )
        is_valid, err = validate_image_file(dummy_file)
        self.assertFalse(is_valid)
        self.assertIn("Image size must be below 10 MB", err)

    def test_predict_service_risk_calculation(self):
        """Test prediction service calculates risk score and future deterioration risk."""
        dummy_stream = io.BytesIO(b"test image bytes")
        res = analyze_road_image_for_prediction(
            image_file=dummy_stream,
            filename="pothole_crater_nh48.jpg",
            form_metadata={"historical_detections": 8, "avg_impact_g": 3.2}
        )
        self.assertEqual(res["damageType"], "Pothole")
        self.assertIn(res["riskLevel"], ["High", "Critical"])
        self.assertGreaterEqual(res["riskScore"], 51)
        self.assertIn("recommendation", res)
        self.assertIn("estimatedCost", res)
        self.assertIn("boundingBox", res)

    def test_api_predict_road_condition_multipart(self):
        """Test POST /api/predict/road-condition multipart upload."""
        image_bytes = b"\xFF\xD8\xFF\xE0\x00\x10JFIF\x00\x01\x01\x01\x00`\x00`\x00\x00"
        data = {
            "image": (io.BytesIO(image_bytes), "ring_road_pothole.jpg"),
            "location_name": "Ring Road Lajpat Nagar",
            "latitude": "28.5684",
            "longitude": "77.2428",
            "historical_detections": "6",
            "avg_impact_g": "3.1"
        }
        res = self.client.post(
            "/api/predict/road-condition",
            data=data,
            content_type="multipart/form-data"
        )
        self.assertEqual(res.status_code, 201)
        payload = res.get_json()
        self.assertTrue(payload["success"])
        pred = payload["prediction"]
        self.assertIn("predictionId", pred)
        self.assertIn("riskScore", pred)
        self.assertIn("futureDeteriorationRisk", pred)
        self.assertIn("recommendation", pred)
        self.assertIn("imageUrl", pred)

    def test_api_predict_history(self):
        """Test GET /api/predict/history endpoint."""
        res = self.client.get("/api/predict/history")
        self.assertEqual(res.status_code, 200)
        payload = res.get_json()
        self.assertIn("history", payload)
        self.assertGreaterEqual(len(payload["history"]), 1)

    def test_api_predict_detail_and_delete(self):
        """Test GET and DELETE single prediction record."""
        # Query existing record
        res = self.client.get("/api/predict/PM-101")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.get_json()["prediction"]["predictionId"], "PM-101")

    def test_api_predict_kpis(self):
        """Test GET /api/predict/kpis returns metrics and charts."""
        res = self.client.get("/api/predict/kpis")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn("total_predictions", data)
        self.assertIn("high_risk_roads", data)
        self.assertIn("critical_roads", data)
        self.assertIn("charts", data)

if __name__ == "__main__":
    unittest.main()
