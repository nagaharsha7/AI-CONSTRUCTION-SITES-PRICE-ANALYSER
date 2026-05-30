from flask import Blueprint, jsonify
from database import db_get_estimates_by_user
from routes.auth import token_required
from routes.estimator import enrich_estimate

dashboard_bp = Blueprint("dashboard", __name__)

@dashboard_bp.route("", methods=["GET"])
@token_required
def get_dashboard_data(current_user):
    # Fetch all estimates for user via REST helper
    estimates = db_get_estimates_by_user(user_id=str(current_user.id))
    
    total_estimates = len(estimates)
    
    if total_estimates == 0:
        return jsonify({
            "summary": {
                "total_estimates": 0,
                "average_cost": 0.0,
                "highest_cost": 0.0,
                "lowest_cost": 0.0
            },
            "recent_estimates": [],
            "charts": {
                "bar_comparison": [],
                "trend_line": [],
                "type_distribution": []
            }
        })
        
    costs = [est.estimated_cost for est in estimates]
    average_cost = sum(costs) / total_estimates
    highest_cost = max(costs)
    lowest_cost = min(costs)
    
    recent_estimates = [enrich_estimate(est, include_report=False) for est in estimates[:5]]
    
    bar_comparison = []
    for est in reversed(estimates[:6]):
        label = f"{est.location} ({est.building_type})"
        if len(label) > 20:
            label = f"{est.location[:8]}.. {est.building_type[:8]}"
        bar_comparison.append({
            "name": label,
            "cost": round(est.estimated_cost, 2),
            "area": est.area
        })
        
    trend_line = []
    for est in reversed(estimates):
        import dateutil.parser
        # Safely format parsing string ISO timestamps
        try:
            dt = dateutil.parser.isoparse(est.created_at)
            date_str = dt.strftime("%b %d, %Y")
        except Exception:
            date_str = est.created_at[:10]
            
        trend_line.append({
            "date": date_str,
            "cost": round(est.estimated_cost, 2)
        })
        
    type_counts = {}
    for est in estimates:
        type_counts[est.building_type] = type_counts.get(est.building_type, 0) + 1
        
    type_distribution = []
    for btype, count in type_counts.items():
        type_distribution.append({
            "name": btype,
            "value": count
        })
        
    return jsonify({
        "summary": {
            "total_estimates": total_estimates,
            "average_cost": round(average_cost, 2),
            "highest_cost": round(highest_cost, 2),
            "lowest_cost": round(lowest_cost, 2)
        },
        "recent_estimates": recent_estimates,
        "charts": {
            "bar_comparison": bar_comparison,
            "trend_line": trend_line,
            "type_distribution": type_distribution
        }
    })
