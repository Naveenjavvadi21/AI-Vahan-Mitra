"""
REST API Routes for Predictive Road Maintenance.
Endpoints:
  POST   /api/predict/road-condition
  GET    /api/predict/history
  GET    /api/predict/<id>
  DELETE /api/predict/<id>
  GET    /api/predict/kpis
"""

import base64
from flask import Blueprint, request, jsonify

from prediction.models.prediction_model import prediction_db
from prediction.services.predictor import analyze_road_image_for_prediction
from prediction.schemas.prediction_schema import validate_image_file
from database import db

prediction_bp = Blueprint("prediction", __name__)


@prediction_bp.route("/road-condition", methods=["POST"])
def predict_road_condition():
    """
    Accepts multipart/form-data with road image and context fields.
    Runs real AI Vision distress detection and calculates future deterioration risk.
    """
    image_file = request.files.get("image") or request.files.get("file")
    if not image_file:
        return jsonify({"error": "Please select a road image first."}), 400
    is_valid, err_msg = validate_image_file(image_file)
    if not is_valid:
        return jsonify({"error": err_msg}), 400

    filename = image_file.filename
    image_bytes = image_file.read()
    image_file.seek(0)
    ext = filename.rsplit(".", 1)[-1].lower()
    mime = f"image/{'jpeg' if ext in ['jpg', 'jpeg'] else ext}"
    b64_encoded = base64.b64encode(image_bytes).decode("utf-8")
    data_uri = f"data:{mime};base64,{b64_encoded}"

    form_meta = {
        "location_name": request.form.get("location_name"),
        "latitude": request.form.get("latitude"),
        "longitude": request.form.get("longitude"),
        "historical_detections": request.form.get("historical_detections"),
        "avg_impact_g": request.form.get("avg_impact_g"),
        "traffic_density": request.form.get("traffic_density"),
        "weather_condition": request.form.get("weather_condition"),
    }

    try:
        prediction_result = analyze_road_image_for_prediction(
            image_file=image_file,
            filename=filename,
            form_metadata=form_meta,
            image_bytes=image_bytes,
            mime_type=mime,
        )
        prediction_result["imageUrl"] = data_uri

        prediction_db.add_prediction(prediction_result)

        db.add_audit_log(
            user="Authorized Engineer (Predictive AI)",
            action="Road Deterioration Analysis Executed",
            module="Predictive Maintenance",
            status="Success",
            details=(
                f"Analyzed {filename} via {prediction_result.get('aiProvider', 'Vision AI')} -> "
                f"{prediction_result['damageType']} ({prediction_result['riskLevel']} Risk: {prediction_result['riskScore']}/100)"
            ),
        )

        return jsonify({
            "success": True,
            "prediction": prediction_result,
            **prediction_result,
        }), 201
    except Exception as e:
        return jsonify({"error": f"Unable to analyze the image: {str(e)}"}), 500


@prediction_bp.route("/history", methods=["GET"])
def get_prediction_history():
    """Returns list of past road damage predictions."""
    history = prediction_db.get_all()
    return jsonify({"history": history, "total": len(history)})


@prediction_bp.route("/<pred_id>", methods=["GET"])
def get_prediction_detail(pred_id):
    """Returns single prediction details."""
    record = prediction_db.get_by_id(pred_id)
    if not record:
        return jsonify({"error": "Prediction record not found"}), 404
    return jsonify({"prediction": record})


@prediction_bp.route("/<pred_id>", methods=["DELETE"])
def delete_prediction(pred_id):
    """Deletes a prediction record."""
    deleted = prediction_db.delete_by_id(pred_id)
    if not deleted:
        return jsonify({"error": "Prediction record not found"}), 404
    return jsonify({"success": True, "message": f"Prediction {pred_id} deleted."})


@prediction_bp.route("/kpis", methods=["GET"])
def get_prediction_kpis():
    """Returns aggregated predictive maintenance KPIs and chart distributions."""
    kpi_data = prediction_db.get_kpis()
    return jsonify(kpi_data)
