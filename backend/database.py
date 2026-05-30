import os
import requests
from dotenv import load_dotenv

# Load env variables from root or local
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://pawmgfmidnedsdbnwkja.supabase.co")
# Use the service role secret key to bypass Row Level Security (RLS) policies
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY", "sb_publishable_V999cviqRWJbI__b12CN7A_HaW0u0QN")
# Check if secret key is present in env, if so use it for bypass
SECRET_KEY = os.getenv("JWT_SECRET") # We stored the database URL password as secret

# Resolve key fallback (use the secret service role key for admin privileges)
SERVICE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

HEADERS = {
    "apikey": SERVICE_KEY,
    "Authorization": f"Bearer {SERVICE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "return=representation"
}

# Table Models simulated as dictionaries
class User:
    def __init__(self, data):
        self.id = data.get("id")
        self.name = data.get("name")
        self.email = data.get("email")
        self.password_hash = data.get("password_hash")
        self.created_at = data.get("created_at")

class Estimate:
    def __init__(self, data):
        self.id = data.get("id")
        self.user_id = data.get("user_id")
        self.area = float(data.get("area", 0))
        self.building_type = data.get("building_type")
        self.floors = int(data.get("floors", 1))
        self.quality = data.get("quality")
        self.location = data.get("location")
        self.has_basement = bool(data.get("has_basement"))
        self.has_parking = bool(data.get("has_parking"))
        self.interior_finish = data.get("interior_finish")
        self.estimated_cost = float(data.get("estimated_cost", 0))
        self.created_at = data.get("created_at")
        self.report = None

class Report:
    def __init__(self, data):
        self.id = data.get("id")
        self.estimate_id = data.get("estimate_id")
        self.executive_summary = data.get("executive_summary")
        self.cost_breakdown_analysis = data.get("cost_breakdown_analysis")
        self.major_cost_drivers = data.get("major_cost_drivers")
        self.budget_evaluation = data.get("budget_evaluation")
        self.cost_saving_suggestions = data.get("cost_saving_suggestions")
        self.construction_risks = data.get("construction_risks")
        self.recommended_buffer = data.get("recommended_buffer")
        self.final_recommendation = data.get("final_recommendation")
        self.created_at = data.get("created_at")

# Empty initialization (REST tables are configured directly in Supabase Editor)
def init_db():
    print("REST connection initialized. Checking tables status...")
    # Verify connection is active by making a test call to users table
    try:
        res = requests.get(f"{SUPABASE_URL}/rest/v1/users?limit=1", headers=HEADERS, timeout=5)
        if res.status_code in [200, 201, 204]:
            print("REST connection validated and active.")
        else:
            print(f"REST warning status code: {res.status_code}. Make sure tables are created in SQL Editor.")
    except Exception as e:
        print(f"Warning: could not connect to Supabase HTTP endpoint: {str(e)}")

# Adapter Functions replacing SQLAlchemy query structures
def get_db():
    # Return a dummy string/object to satisfy FastAPI/Flask get_db injects
    yield "supabase_rest_session"

# USER CRUD API
def db_get_user_by_email(email: str):
    url = f"{SUPABASE_URL}/rest/v1/users?email=eq.{email}"
    res = requests.get(url, headers=HEADERS)
    if res.status_code == 200 and res.json():
        return User(res.json()[0])
    return None

def db_get_user_by_id(user_id: str):
    url = f"{SUPABASE_URL}/rest/v1/users?id=eq.{user_id}"
    res = requests.get(url, headers=HEADERS)
    if res.status_code == 200 and res.json():
        return User(res.json()[0])
    return None

def db_create_user(name: str, email: str, password_hash: str):
    url = f"{SUPABASE_URL}/rest/v1/users"
    payload = {"name": name, "email": email, "password_hash": password_hash}
    res = requests.post(url, json=payload, headers=HEADERS)
    if res.status_code in [200, 201] and res.json():
        return User(res.json()[0])
    raise Exception(f"Failed to create user: {res.text}")

# ESTIMATES CRUD API
def db_create_estimate(user_id: str, area: float, building_type: str, floors: int, quality: str, location: str, has_basement: bool, has_parking: bool, interior_finish: str, estimated_cost: float):
    url = f"{SUPABASE_URL}/rest/v1/estimates"
    payload = {
        "user_id": user_id,
        "area": area,
        "building_type": building_type,
        "floors": floors,
        "quality": quality,
        "location": location,
        "has_basement": has_basement,
        "has_parking": has_parking,
        "interior_finish": interior_finish,
        "estimated_cost": estimated_cost
    }
    res = requests.post(url, json=payload, headers=HEADERS)
    if res.status_code in [200, 201] and res.json():
        return Estimate(res.json()[0])
    raise Exception(f"Failed to save estimate worksheet: {res.text}")

def db_create_report(estimate_id: str, executive_summary: str, cost_breakdown_analysis: str, major_cost_drivers: str, budget_evaluation: str, cost_saving_suggestions: str, construction_risks: str, recommended_buffer: str, final_recommendation: str):
    url = f"{SUPABASE_URL}/rest/v1/reports"
    payload = {
        "estimate_id": estimate_id,
        "executive_summary": executive_summary,
        "cost_breakdown_analysis": cost_breakdown_analysis,
        "major_cost_drivers": major_cost_drivers,
        "budget_evaluation": budget_evaluation,
        "cost_saving_suggestions": cost_saving_suggestions,
        "construction_risks": construction_risks,
        "recommended_buffer": recommended_buffer,
        "final_recommendation": final_recommendation
    }
    res = requests.post(url, json=payload, headers=HEADERS)
    if res.status_code in [200, 201] and res.json():
        return Report(res.json()[0])
    raise Exception(f"Failed to save report: {res.text}")

def db_get_estimates_by_user(user_id: str, search: str = None, building_type: str = None, quality: str = None):
    # Select estimates for matching user
    url = f"{SUPABASE_URL}/rest/v1/estimates?user_id=eq.{user_id}&order=created_at.desc"
    
    # We can perform additional filtering in python for safety and flexibility
    res = requests.get(url, headers=HEADERS)
    if res.status_code != 200:
        return []
        
    records = res.json()
    filtered = []
    for r in records:
        est = Estimate(r)
        if search:
            search_lower = search.lower()
            if search_lower not in est.location.lower() and search_lower not in est.building_type.lower():
                continue
        if building_type and est.building_type != building_type:
            continue
        if quality and est.quality != quality:
            continue
        filtered.append(est)
    return filtered

def db_get_estimate_by_id(estimate_id: str, user_id: str):
    url = f"{SUPABASE_URL}/rest/v1/estimates?id=eq.{estimate_id}&user_id=eq.{user_id}"
    res = requests.get(url, headers=HEADERS)
    if res.status_code == 200 and res.json():
        estimate = Estimate(res.json()[0])
        # Fetch matching report if exists
        rep_url = f"{SUPABASE_URL}/rest/v1/reports?estimate_id=eq.{estimate_id}"
        rep_res = requests.get(rep_url, headers=HEADERS)
        if rep_res.status_code == 200 and rep_res.json():
            estimate.report = Report(rep_res.json()[0])
        return estimate
    return None

def db_delete_estimate(estimate_id: str, user_id: str):
    # Check if exists first
    url = f"{SUPABASE_URL}/rest/v1/estimates?id=eq.{estimate_id}&user_id=eq.{user_id}"
    res = requests.get(url, headers=HEADERS)
    if res.status_code == 200 and res.json():
        del_url = f"{SUPABASE_URL}/rest/v1/estimates?id=eq.{estimate_id}"
        del_res = requests.delete(del_url, headers=HEADERS)
        if del_res.status_code in [200, 204]:
            return True
    return False
