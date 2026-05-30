import os
from flask import Flask, jsonify
from flask_cors import CORS
from database import init_db
from routes.auth import auth_bp
from routes.estimator import estimator_bp
from routes.dashboard import dashboard_bp
from routes.reports import reports_bp

app = Flask(__name__)

# Configure CORS so the React frontend can query our endpoints
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Mount routes under the /api prefix to match frontend Axios URLs
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(estimator_bp, url_prefix="/api/estimator")
app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
app.register_blueprint(reports_bp, url_prefix="/api/reports")

@app.route("/")
def read_root():
    return jsonify({
        "status": "online",
        "service": "AI Construction Cost Estimator Flask Backend",
        "details": "Serving cost engineering models and ReportLab downloads"
    })

# Sync tables at startup
with app.app_context():
    try:
        init_db()
        print("Supabase PostgreSQL tables initialized successfully.")
    except Exception as e:
        print(f"Warning: Database connection failed at startup: {str(e)}")

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=True)
