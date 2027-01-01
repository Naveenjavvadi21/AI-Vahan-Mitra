"""
Unit & Integration Tests for AI Vahana Mitra Services & Endpoints.
"""

import unittest
import sys
import os

# Add backend to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.sor_calculator import calculate_repair_cost, SOR_RATES
from services.sensor_fusion import verify_sensor_fusion, generate_accelerometer_waveform
from services.clustering import haversine_distance_meters, cluster_damage_detections
from services.ai_detector import run_yolo_detection
from services.repair_verifier import verify_repair_work
from app import app

class TestVahanaMitraServices(unittest.TestCase):

    def test_sor_calculator(self):
        """Test PWD Schedule of Rates calculation."""
        res = calculate_repair_cost(
            damage_type="Pothole",
            severity="Critical",
            dimensions={"area_sqm": 2.5, "depth_cm": 8.0, "length_m": 2.0}
        )
        self.assertIn("total_estimated_cost", res)
        self.assertGreater(res["total_estimated_cost"], 1000.0)
        self.assertEqual(res["sor_item_code"], "PWD-SOR-4.1.2")
        self.assertEqual(res["currency"], "INR")

    def test_sensor_fusion_true_hazard(self):
        """Test camera detection with vertical shock spike > 2.2G is verified."""
        camera = {"detected": True, "damage_type": "Pothole", "confidence": 0.94}
        imu = {"peak_g": 3.45, "vehicle_speed_kmh": 42.0}
        fusion = verify_sensor_fusion(camera, imu)
        
        self.assertTrue(fusion["is_verified"])
        self.assertEqual(fusion["fusion_status"], "VERIFIED_ROAD_DAMAGE")
        self.assertGreaterEqual(fusion["fusion_confidence"], 0.90)

    def test_sensor_fusion_false_positive(self):
        """Test optical detection with low shock is rejected as false positive (shadow/oil)."""
        camera = {"detected": True, "damage_type": "Pothole", "confidence": 0.88}
        imu = {"peak_g": 1.10, "vehicle_speed_kmh": 38.0}
        fusion = verify_sensor_fusion(camera, imu)
        
        self.assertFalse(fusion["is_verified"])
        self.assertEqual(fusion["fusion_status"], "REJECTED_FALSE_POSITIVE")

    def test_haversine_distance(self):
        """Test geospatial distance calculation."""
        # Distance between ~10 meters delta
        lat1, lon1 = 28.568400, 77.242800
        lat2, lon2 = 28.568480, 77.242850
        dist = haversine_distance_meters(lat1, lon1, lat2, lon2)
        self.assertLess(dist, 20.0)

    def test_geospatial_clustering(self):
        """Test duplicate cluster aggregation."""
        hits = [
            {"id": "H1", "damage_type": "Pothole", "latitude": 28.5684, "longitude": 77.2428, "severity": "Critical", "risk_score": 90, "vehicle_id": "V1"},
            {"id": "H2", "damage_type": "Pothole", "latitude": 28.56845, "longitude": 77.24282, "severity": "Critical", "risk_score": 92, "vehicle_id": "V2"},
            {"id": "H3", "damage_type": "Pothole", "latitude": 28.56842, "longitude": 77.24281, "severity": "High", "risk_score": 88, "vehicle_id": "V3"},
            # Distinct far away location (> 1 km)
            {"id": "H4", "damage_type": "Crack", "latitude": 28.6189, "longitude": 77.2415, "severity": "Medium", "risk_score": 45, "vehicle_id": "V1"}
        ]
        res = cluster_damage_detections(hits, distance_threshold_meters=18.0)
        self.assertEqual(res["summary"]["raw_count"], 4)
        self.assertEqual(res["summary"]["unique_count"], 2)
        self.assertEqual(res["summary"]["duplicates_eliminated"], 2)

    def test_yolo_detection_simulation(self):
        """Test YOLOv11 inference response structure."""
        res = run_yolo_detection(image_name="test_pothole.jpg")
        self.assertTrue(res["detected"])
        self.assertIn("primary_damage", res)
        self.assertIn("confidence", res["primary_damage"])
        self.assertIn("bounding_box", res["primary_damage"])

    def test_repair_verification(self):
        """Test AI Before vs After repair verification."""
        pass_result = verify_repair_work(manual_override_outcome="pass")
        self.assertTrue(pass_result["is_verified"])
        self.assertEqual(pass_result["verification_status"], "Repair Verified")

        fail_result = verify_repair_work(manual_override_outcome="fail")
        self.assertFalse(fail_result["is_verified"])
        self.assertEqual(fail_result["verification_status"], "Repair Requires Review")

    def test_api_health_endpoint(self):
        """Test Flask health check endpoint."""
        client = app.test_client()
        res = client.get("/api/health")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertEqual(data["status"], "HEALTHY")
        self.assertIn("TRL 4", data["trl_level"])

    def test_api_demo_simulation_endpoint(self):
        """Test Judge demo simulation endpoint."""
        client = app.test_client()
        res = client.post("/api/demo/run-simulation")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertTrue(data["success"])
        self.assertEqual(len(data["stages"]), 8)

if __name__ == "__main__":
    unittest.main()
