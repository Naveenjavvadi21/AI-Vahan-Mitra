"""
Predictive Road Maintenance & Deterioration Modeling Service.
Integrates Multimodal Vision AI (Gemini / OpenAI / Groq / OpenRouter) and
Pillow Local Computer Vision with inertial/traffic/weather deterioration forecasting.
"""

import random
import time
from services.sor_calculator import calculate_repair_cost
from services.ai_vision_client import analyze_road_image_with_ai


def _read_image_bytes(image_file):
    if image_file is None:
        return b""
    if isinstance(image_file, (bytes, bytearray)):
        return bytes(image_file)
    try:
        pos = image_file.tell()
    except Exception:
        pos = None
    try:
        if pos not in (None, 0):
            image_file.seek(0)
        data = image_file.read()
        image_file.seek(0)
        return data or b""
    except Exception:
        return b""


def analyze_road_image_for_prediction(
    image_file,
    filename="",
    form_metadata=None,
    image_bytes=None,
    mime_type="image/jpeg",
):
    """
    Main entry point for Predictive Road Maintenance.
    1. Runs real Vision AI (or Local CV pixel analyzer) on the uploaded road image.
    2. Extracts accurate damage type, severity, confidence, dimensions, and bounding box.
    3. Factors in telemetry & environmental context (IMU shock, repeat hits, traffic, weather).
    4. Calculates composite 0-100 Risk Score, Future Deterioration Risk, and 7/30/90-day forecast.
    5. Computes PWD SOR repair cost & preventive savings.
    """
    if not form_metadata:
        form_metadata = {}

    raw_bytes = image_bytes if image_bytes is not None else _read_image_bytes(image_file)

    # Parse context factors cleanly
    hist_raw = form_metadata.get("historical_detections")
    try:
        hist_hits = int(hist_raw) if hist_raw is not None and str(hist_raw).strip() != "" else 4
    except (ValueError, TypeError):
        hist_hits = 4
    hist_hits = max(0, min(50, hist_hits))

    impact_raw = form_metadata.get("avg_impact_g")
    try:
        avg_impact = float(impact_raw) if impact_raw is not None and str(impact_raw).strip() != "" else None
    except (ValueError, TypeError):
        avg_impact = None

    traffic_density = (form_metadata.get("traffic_density") or "Urban Arterial").strip()
    weather_condition = (form_metadata.get("weather_condition") or "Dry").strip()

    # Run AI Vision Analysis
    ai_res = analyze_road_image_with_ai(
        image_bytes=raw_bytes,
        mime_type=mime_type,
        filename=filename or "uploaded_road_image.jpg",
        context_metadata={
            "location_name": form_metadata.get("location_name"),
            "historical_detections": hist_hits,
            "avg_impact_g": avg_impact,
            "traffic_density": traffic_density,
            "weather_condition": weather_condition,
        },
    )

    damage_type = ai_res["damage_type"]
    severity = ai_res["severity"]
    confidence = ai_res["confidence"]
    risk_base = ai_res["risk_base"]
    is_healthy = damage_type == "No Damage (Healthy Road)" or severity == "None"

    # Estimate plausible IMU impact if user didn't supply one
    if avg_impact is None:
        if is_healthy:
            avg_impact = 1.05
        elif damage_type == "Pothole":
            avg_impact = 3.15
        elif damage_type in ("Alligator Crack", "Edge Collapse"):
            avg_impact = 2.45
        else:
            avg_impact = 1.65

    # Composite Predictive Risk Score (0-100)
    if is_healthy:
        risk_score = min(22, max(5, int(risk_base)))
        risk_level = "Low"
        suggested_priority = "Low"
        deterioration_risk = "Low"
    else:
        traffic_bonus = {
            "Light Residential": 0,
            "Urban Arterial": 5,
            "Heavy Commercial / Highway": 11,
        }.get(traffic_density, 5)
        weather_bonus = 9 if "monsoon" in weather_condition.lower() or "wet" in weather_condition.lower() else 0
        impact_factor = min(18, int((avg_impact / 4.0) * 18))
        repeat_factor = min(16, int((min(hist_hits, 12) / 12.0) * 16))
        base_factor = int(risk_base * 0.62)

        risk_score = min(99, max(18, base_factor + impact_factor + repeat_factor + traffic_bonus + weather_bonus))

        if risk_score >= 76:
            risk_level = "Critical"
            suggested_priority = "Critical"
            deterioration_risk = "Critical"
        elif risk_score >= 51:
            risk_level = "High"
            suggested_priority = "High"
            deterioration_risk = "High"
        elif risk_score >= 26:
            risk_level = "Moderate"
            suggested_priority = "Medium"
            deterioration_risk = "Moderate"
        else:
            risk_level = "Low"
            suggested_priority = "Low"
            deterioration_risk = "Low"

    # SOR Cost Estimation
    area_est = ai_res.get("estimated_area_sqm", 1.8)
    depth_est = ai_res.get("estimated_depth_cm", 5.0)
    if is_healthy:
        sor_calc = {
            "sor_item_code": "N/A",
            "sor_item_name": "No Repair Needed (Routine Monitoring)",
            "total_estimated_cost": 0.0,
        }
    else:
        sor_calc = calculate_repair_cost(
            damage_type=damage_type,
            severity="Medium" if severity == "None" else severity,
            dimensions={"area_sqm": area_est, "depth_cm": depth_est, "length_m": max(1.2, area_est * 2.0)},
        )

    # Multi-horizon deterioration forecast (7 / 30 / 90 days if left unrepaired)
    base_cost = sor_calc["total_estimated_cost"]
    if is_healthy:
        forecast_horizon = [
            {"horizon": "Today", "risk": risk_score, "projected_cost": 0},
            {"horizon": "7 Days", "risk": min(25, risk_score + 1), "projected_cost": 0},
            {"horizon": "30 Days", "risk": min(25, risk_score + 3), "projected_cost": 0},
            {"horizon": "90 Days", "risk": min(28, risk_score + 6), "projected_cost": 0},
        ]
    else:
        escalation_mult = 1.35 if "monsoon" in weather_condition.lower() else 1.15
        forecast_horizon = [
            {"horizon": "Today", "risk": risk_score, "projected_cost": round(base_cost, 0)},
            {"horizon": "7 Days", "risk": min(99, int(risk_score + 6 * escalation_mult)), "projected_cost": round(base_cost * 1.18, 0)},
            {"horizon": "30 Days", "risk": min(100, int(risk_score + 16 * escalation_mult)), "projected_cost": round(base_cost * 1.65, 0)},
            {"horizon": "90 Days", "risk": 100 if risk_score >= 60 else min(98, int(risk_score + 28 * escalation_mult)), "projected_cost": round(base_cost * 2.45, 0)},
        ]

    # GPS info handling
    lat = form_metadata.get("latitude")
    lon = form_metadata.get("longitude")
    loc_name = form_metadata.get("location_name")

    try:
        lat = float(lat) if lat is not None and str(lat).strip() != "" else None
        lon = float(lon) if lon is not None and str(lon).strip() != "" else None
    except (ValueError, TypeError):
        lat = None
        lon = None

    if not loc_name:
        loc_name = (
            "Corridor Location Pending GPS Verification"
            if not (lat is not None and lon is not None)
            else f"Road Section at [{lat:.4f}, {lon:.4f}]"
        )

    pred_id = f"PM-{random.randint(200, 999)}"
    color_map = {
        "Critical": "#ef4444",
        "High": "#f97316",
        "Moderate": "#eab308",
        "Low": "#10b981",
    }

    return {
        "predictionId": pred_id,
        "fileName": filename or "uploaded_road_image.jpg",
        "isRoadSurface": ai_res.get("is_road_surface", True),
        "damageType": damage_type,
        "severity": severity,
        "confidence": confidence,
        "confidencePct": f"{int(confidence * 100)}%",
        "riskScore": risk_score,
        "riskLevel": risk_level,
        "riskColor": color_map[risk_level],
        "currentCondition": ai_res["current_condition"],
        "futureDeteriorationRisk": deterioration_risk,
        "deteriorationTimeline": ai_res["deterioration_timeline"],
        "recommendation": ai_res["recommendation"],
        "preventiveWindowDays": ai_res.get("preventive_window_days", 14),
        "suggestedPriority": suggested_priority,
        "estimatedAreaSqm": area_est,
        "estimatedDepthCm": depth_est,
        "estimatedCost": sor_calc["total_estimated_cost"],
        "projectedDelayedCost90d": forecast_horizon[-1]["projected_cost"],
        "preventiveSavings90d": max(0.0, round(forecast_horizon[-1]["projected_cost"] - sor_calc["total_estimated_cost"], 2)),
        "forecastHorizon": forecast_horizon,
        "sorItemCode": sor_calc["sor_item_code"],
        "sorItemName": sor_calc["sor_item_name"],
        "historicalDetections": hist_hits,
        "averageImpact": f"{avg_impact}G Impact",
        "trafficDensity": traffic_density,
        "weatherCondition": weather_condition,
        "latitude": lat,
        "longitude": lon,
        "locationName": loc_name,
        "boundingBox": ai_res.get("bounding_box"),
        "createdAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "status": "Monitored (Healthy)" if is_healthy else ("Preventive Repair Recommended" if risk_score >= 51 else "Monitored"),
        "modelArchitecture": ai_res.get("ai_provider_used", "AI Vision Pavement Analyzer"),
        "aiProvider": ai_res.get("ai_provider_used"),
        "fallbackReason": ai_res.get("fallback_reason"),
    }
