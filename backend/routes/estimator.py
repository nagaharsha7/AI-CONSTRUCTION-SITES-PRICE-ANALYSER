from flask import Blueprint, request, jsonify
from database import (
    db_create_estimate, db_create_report, 
    db_get_estimates_by_user, db_get_estimate_by_id, 
    db_delete_estimate
)
from routes.auth import token_required
from services.cost_engine import calculate_costs
from services.gemini_service import generate_construction_report, chat_with_construction_bot

estimator_bp = Blueprint("estimator", __name__)

def enrich_estimate(estimate_orm, include_report: bool = True) -> dict:
    calc_results = calculate_costs(
        area=estimate_orm.area,
        building_type=estimate_orm.building_type,
        floors=estimate_orm.floors,
        quality=estimate_orm.quality,
        location=estimate_orm.location,
        has_basement=estimate_orm.has_basement,
        has_parking=estimate_orm.has_parking,
        interior_finish=estimate_orm.interior_finish
    )
    
    response = {
        "id": str(estimate_orm.id),
        "area": estimate_orm.area,
        "building_type": estimate_orm.building_type,
        "floors": estimate_orm.floors,
        "quality": estimate_orm.quality,
        "location": estimate_orm.location,
        "has_basement": estimate_orm.has_basement,
        "has_parking": estimate_orm.has_parking,
        "interior_finish": estimate_orm.interior_finish,
        "estimated_cost": estimate_orm.estimated_cost,
        "created_at": estimate_orm.created_at,
        "breakdown": calc_results["breakdown"]
    }
    
    if include_report and estimate_orm.report:
        response["report"] = {
            "executive_summary": estimate_orm.report.executive_summary,
            "cost_breakdown_analysis": estimate_orm.report.cost_breakdown_analysis,
            "major_cost_drivers": estimate_orm.report.major_cost_drivers,
            "budget_evaluation": estimate_orm.report.budget_evaluation,
            "cost_saving_suggestions": estimate_orm.report.cost_saving_suggestions,
            "construction_risks": estimate_orm.report.construction_risks,
            "recommended_buffer": estimate_orm.report.recommended_buffer,
            "final_recommendation": estimate_orm.report.final_recommendation
        }
    return response

@estimator_bp.route("/estimate", methods=["POST"])
@token_required
def create_estimate(current_user):
    data = request.get_json() or {}
    area = data.get("area")
    building_type = data.get("building_type")
    floors = data.get("floors")
    quality = data.get("quality")
    location = data.get("location")
    has_basement = data.get("has_basement", False)
    has_parking = data.get("has_parking", False)
    interior_finish = data.get("interior_finish")
    
    if area is None or not building_type or floors is None or not quality or not location or not interior_finish:
        return jsonify({"detail": "Missing construction project parameters"}), 400
        
    try:
        area_val = float(area)
        floors_val = int(floors)
    except ValueError:
        return jsonify({"detail": "Plot dimensions and floor counts must be numbers"}), 400
        
    # 1. Calculation
    engine_data = calculate_costs(
        area=area_val,
        building_type=building_type,
        floors=floors_val,
        quality=quality,
        location=location,
        has_basement=has_basement,
        has_parking=has_parking,
        interior_finish=interior_finish
    )
    total_cost = engine_data["total_estimated_cost"]
    
    # 2. Persist Estimate via REST HTTP client
    try:
        estimate = db_create_estimate(
            user_id=str(current_user.id),
            area=area_val,
            building_type=building_type,
            floors=floors_val,
            quality=quality,
            location=location,
            has_basement=has_basement,
            has_parking=has_parking,
            interior_finish=interior_finish,
            estimated_cost=total_cost
        )
        
        # 3. Call Gemini API
        ai_report_data = generate_construction_report(
            area=area_val,
            building_type=building_type,
            floors=floors_val,
            location=location,
            quality=quality,
            cost=total_cost,
            has_basement=has_basement,
            has_parking=has_parking,
            interior_finish=interior_finish
        )
        
        # 4. Save report via REST HTTP client
        report = db_create_report(
            estimate_id=str(estimate.id),
            executive_summary=ai_report_data.get("executive_summary", "Unavailable"),
            cost_breakdown_analysis=ai_report_data.get("cost_breakdown_analysis", "Unavailable"),
            major_cost_drivers=ai_report_data.get("major_cost_drivers", "Unavailable"),
            budget_evaluation=ai_report_data.get("budget_evaluation", "Unavailable"),
            cost_saving_suggestions=ai_report_data.get("cost_saving_suggestions", "Unavailable"),
            construction_risks=ai_report_data.get("construction_risks", "Unavailable"),
            recommended_buffer=ai_report_data.get("recommended_buffer", "Unavailable"),
            final_recommendation=ai_report_data.get("final_recommendation", "Unavailable")
        )
        
        estimate.report = report
        return jsonify(enrich_estimate(estimate))
    except Exception as e:
        return jsonify({"detail": f"Database REST operation failed: {str(e)}"}), 500

@estimator_bp.route("/history", methods=["GET"])
@token_required
def get_history(current_user):
    search = request.args.get("search")
    building_type = request.args.get("building_type")
    quality = request.args.get("quality")
    
    estimates = db_get_estimates_by_user(
        user_id=str(current_user.id),
        search=search,
        building_type=building_type,
        quality=quality
    )
    return jsonify([enrich_estimate(est, include_report=False) for est in estimates])

@estimator_bp.route("/estimate/<estimate_id>", methods=["GET"])
@token_required
def get_estimate_details(current_user, estimate_id):
    estimate = db_get_estimate_by_id(estimate_id, str(current_user.id))
    if not estimate:
        return jsonify({"detail": "Estimate worksheet not found"}), 404
    return jsonify(enrich_estimate(estimate))

@estimator_bp.route("/estimate/<estimate_id>", methods=["DELETE"])
@token_required
def delete_estimate(current_user, estimate_id):
    success = db_delete_estimate(estimate_id, str(current_user.id))
    if not success:
        return jsonify({"detail": "Estimate worksheet not found or deletion failed"}), 404
    return jsonify({"message": "Estimate successfully deleted"})

@estimator_bp.route("/chat", methods=["POST"])
@token_required
def chatbot_query(current_user):
    data = request.get_json() or {}
    user_msg = data.get("content")
    if not user_msg:
        return jsonify({"detail": "Message content cannot be blank"}), 400
        
    reply = chat_with_construction_bot(user_msg)
    return jsonify({"reply": reply})
