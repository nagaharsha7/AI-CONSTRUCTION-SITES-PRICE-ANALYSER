from flask import Blueprint, jsonify, send_file
from database import db_get_estimate_by_id
from routes.auth import token_required
from services.pdf_generator import build_pdf

reports_bp = Blueprint("reports", __name__)

@reports_bp.route("/report/<estimate_id>", methods=["GET"])
@token_required
def download_pdf_report(current_user, estimate_id):
    estimate = db_get_estimate_by_id(estimate_id, str(current_user.id))
    if not estimate:
        return jsonify({"detail": "Estimate worksheet not found"}), 404
        
    if not estimate.report:
        return jsonify({"detail": "AI report analysis has not been built for this project"}), 400
        
    estimate_dict = {
        "area": estimate.area,
        "building_type": estimate.building_type,
        "floors": estimate.floors,
        "quality": estimate.quality,
        "location": estimate.location,
        "has_basement": estimate.has_basement,
        "has_parking": estimate.has_parking,
        "interior_finish": estimate.interior_finish,
        "estimated_cost": estimate.estimated_cost
    }
    
    report_dict = {
        "executive_summary": estimate.report.executive_summary,
        "cost_breakdown_analysis": estimate.report.cost_breakdown_analysis,
        "major_cost_drivers": estimate.report.major_cost_drivers,
        "budget_evaluation": estimate.report.budget_evaluation,
        "cost_saving_suggestions": estimate.report.cost_saving_suggestions,
        "construction_risks": estimate.report.construction_risks,
        "recommended_buffer": estimate.report.recommended_buffer,
        "final_recommendation": estimate.report.final_recommendation
    }
    
    pdf_buffer = build_pdf(estimate_dict, report_dict)
    clean_filename = f"construction_estimate_{estimate_id[:8]}.pdf"
    
    return send_file(
        pdf_buffer,
        as_attachment=True,
        download_name=clean_filename,
        mimetype="application/pdf"
    )
