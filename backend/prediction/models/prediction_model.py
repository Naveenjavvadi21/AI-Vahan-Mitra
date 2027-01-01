"""
Predictive Maintenance Models & Repository.
Thread-safe store for road damage predictions, risk scores, and preventive recommendations.
"""

import threading
import time
from datetime import datetime

class PredictionStore:
    def __init__(self):
        self.lock = threading.Lock()
        self.predictions = []
        self._seed_initial_history()

    def _seed_initial_history(self):
        self.predictions = [
            {
                "predictionId": "PM-101",
                "fileName": "ring_road_km14_pavement.jpg",
                "damageType": "Pothole",
                "severity": "High",
                "confidence": 0.93,
                "confidencePct": "93%",
                "riskScore": 82,
                "riskLevel": "High",
                "currentCondition": "Localized bituminous cavitation with exposed granular sub-base.",
                "futureDeteriorationRisk": "High",
                "deteriorationTimeline": "Estimated rapid deterioration within 7–14 days under heavy axle transit loads.",
                "recommendation": "Schedule road inspection and preventive cold-mix/DBM patch within 7 days.",
                "suggestedPriority": "High",
                "estimatedCost": 4250.0,
                "historicalDetections": 7,
                "averageImpact": "3.18G Shock",
                "latitude": 28.5684,
                "longitude": 77.2428,
                "locationName": "Ring Road Near Lajpat Nagar Flyover (Pillar 14)",
                "boundingBox": {"ymin": 0.28, "xmin": 0.24, "ymax": 0.72, "xmax": 0.76, "box_color": "#f97316"},
                "imageUrl": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
                "createdAt": "2026-09-14 10:30:00",
                "status": "Preventive Repair Recommended",
                "workOrderId": None
            },
            {
                "predictionId": "PM-102",
                "fileName": "nh48_expressway_crack.jpg",
                "damageType": "Alligator Crack",
                "severity": "Critical",
                "confidence": 0.91,
                "confidencePct": "91%",
                "riskScore": 88,
                "riskLevel": "Critical",
                "currentCondition": "Interconnected structural fatigue fissures with water ingress along wheelpath.",
                "futureDeteriorationRisk": "Critical",
                "deteriorationTimeline": "High probability of subgrade saturation and pothole blowout in the next monsoon shower.",
                "recommendation": "Immediate micro-surfacing and geotextile crack-seal required.",
                "suggestedPriority": "Critical",
                "estimatedCost": 5800.0,
                "historicalDetections": 12,
                "averageImpact": "2.45G Vibration",
                "latitude": 28.5385,
                "longitude": 77.1215,
                "locationName": "NH-48 Expressway Km 14.2 Southbound",
                "boundingBox": {"ymin": 0.22, "xmin": 0.18, "ymax": 0.78, "xmax": 0.82, "box_color": "#ef4444"},
                "imageUrl": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
                "createdAt": "2026-09-13 15:45:00",
                "status": "Preventive Repair Recommended",
                "workOrderId": None
            },
            {
                "predictionId": "PM-103",
                "fileName": "aurobindo_marg_thermal_crack.jpg",
                "damageType": "Transverse Crack",
                "severity": "Medium",
                "confidence": 0.89,
                "confidencePct": "89%",
                "riskScore": 46,
                "riskLevel": "Moderate",
                "currentCondition": "Linear thermal contraction crack perpendicular to traffic flow.",
                "futureDeteriorationRisk": "Moderate",
                "deteriorationTimeline": "Expected progression to edge ravelling within 30–45 days if left unsealed.",
                "recommendation": "Apply rubberized elastomeric bitumen crack sealing within 14 days.",
                "suggestedPriority": "Medium",
                "estimatedCost": 1850.0,
                "historicalDetections": 3,
                "averageImpact": "1.35G Rumble",
                "latitude": 28.5581,
                "longitude": 77.2062,
                "locationName": "Aurobindo Marg near Green Park Metro",
                "boundingBox": {"ymin": 0.35, "xmin": 0.20, "ymax": 0.65, "xmax": 0.80, "box_color": "#eab308"},
                "imageUrl": "https://images.unsplash.com/photo-1584463699020-008b8b0e8c05?auto=format&fit=crop&w=800&q=80",
                "createdAt": "2026-09-12 11:20:00",
                "status": "Inspection Scheduled",
                "workOrderId": "WO-2026-082"
            },
            {
                "predictionId": "PM-104",
                "fileName": "sector18_surface_ravelling.jpg",
                "damageType": "Surface Damage",
                "severity": "Low",
                "confidence": 0.86,
                "confidencePct": "86%",
                "riskScore": 22,
                "riskLevel": "Low",
                "currentCondition": "Minor loss of surface binder with superficial roughness.",
                "futureDeteriorationRisk": "Low",
                "deteriorationTimeline": "Stable road surface; expected to maintain serviceable condition for >6 months.",
                "recommendation": "Include in routine annual pavement preservation schedule.",
                "suggestedPriority": "Low",
                "estimatedCost": 950.0,
                "historicalDetections": 1,
                "averageImpact": "1.05G Smooth",
                "latitude": 28.6315,
                "longitude": 77.2167,
                "locationName": "Connaught Place Radial Sector 18",
                "boundingBox": {"ymin": 0.30, "xmin": 0.25, "ymax": 0.60, "xmax": 0.70, "box_color": "#10b981"},
                "imageUrl": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
                "createdAt": "2026-09-11 09:10:00",
                "status": "Monitored",
                "workOrderId": None
            }
        ]

    def add_prediction(self, record):
        with self.lock:
            self.predictions.insert(0, record)
            return record

    def get_all(self):
        with self.lock:
            return list(self.predictions)

    def get_by_id(self, pred_id):
        with self.lock:
            for p in self.predictions:
                if p["predictionId"] == pred_id:
                    return dict(p)
            return None

    def delete_by_id(self, pred_id):
        with self.lock:
            for i, p in enumerate(self.predictions):
                if p["predictionId"] == pred_id:
                    del self.predictions[i]
                    return True
            return False

    def update_status(self, pred_id, updates):
        with self.lock:
            for i, p in enumerate(self.predictions):
                if p["predictionId"] == pred_id:
                    self.predictions[i].update(updates)
                    return self.predictions[i]
            return None

    def get_kpis(self):
        with self.lock:
            total = len(self.predictions)
            critical = sum(1 for p in self.predictions if p["riskLevel"] == "Critical")
            high = sum(1 for p in self.predictions if p["riskLevel"] == "High")
            recommended = sum(1 for p in self.predictions if "Recommended" in p.get("status", "") or p["riskLevel"] in ["Critical", "High"])
            avg_risk = round(sum(p["riskScore"] for p in self.predictions) / total, 1) if total > 0 else 0

            return {
                "total_predictions": total,
                "critical_roads": critical,
                "high_risk_roads": high,
                "preventive_repairs_recommended": recommended,
                "average_risk_score": avg_risk,
                "charts": {
                    "risk_distribution": [
                        {"name": "Critical (76-100)", "value": critical, "color": "#ef4444"},
                        {"name": "High (51-75)", "value": high, "color": "#f97316"},
                        {"name": "Moderate (26-50)", "value": sum(1 for p in self.predictions if p["riskLevel"] == "Moderate"), "color": "#eab308"},
                        {"name": "Low (0-25)", "value": sum(1 for p in self.predictions if p["riskLevel"] == "Low"), "color": "#10b981"}
                    ],
                    "damage_type_distribution": [
                        {"type": "Pothole", "count": sum(1 for p in self.predictions if p["damageType"] == "Pothole")},
                        {"type": "Alligator Crack", "count": sum(1 for p in self.predictions if p["damageType"] == "Alligator Crack")},
                        {"type": "Transverse Crack", "count": sum(1 for p in self.predictions if p["damageType"] == "Transverse Crack")},
                        {"type": "Surface Damage", "count": sum(1 for p in self.predictions if p["damageType"] == "Surface Damage")}
                    ],
                    "deterioration_trend": [
                        {"period": "Week 1", "critical_risk": 2, "high_risk": 5, "moderate_risk": 8},
                        {"period": "Week 2", "critical_risk": 4, "high_risk": 8, "moderate_risk": 11},
                        {"period": "Week 3", "critical_risk": 7, "high_risk": 12, "moderate_risk": 9},
                        {"period": "Week 4", "critical_risk": 9, "high_risk": 15, "moderate_risk": 7}
                    ],
                    "preventive_vs_reactive": [
                        {"month": "Jun", "preventive_savings": 45000, "reactive_cost": 120000},
                        {"month": "Jul", "preventive_savings": 78000, "reactive_cost": 210000},
                        {"month": "Aug", "preventive_savings": 92000, "reactive_cost": 185000},
                        {"month": "Sep", "preventive_savings": 64000, "reactive_cost": 140000}
                    ]
                }
            }

prediction_db = PredictionStore()
