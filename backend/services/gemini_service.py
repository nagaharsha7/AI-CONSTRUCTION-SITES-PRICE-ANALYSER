import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load environments
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), "..", ".env"))

API_KEY = os.getenv("GEMINI_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)

# Define schemas for report generation to ensure strict JSON structure
REPORT_JSON_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "executive_summary": {"type": "STRING", "description": "Brief executive summary of the estimate and project parameters."},
        "cost_breakdown_analysis": {"type": "STRING", "description": "Detailed analysis of material, labor, and other components."},
        "major_cost_drivers": {"type": "STRING", "description": "Identify what is driving the cost (floors, quality, location, etc.)."},
        "budget_evaluation": {"type": "STRING", "description": "Evaluate if the cost aligns with the selected quality and size specifications."},
        "cost_saving_suggestions": {"type": "STRING", "description": "Practical tips to reduce cost without compromising essential quality."},
        "construction_risks": {"type": "STRING", "description": "Potential risks like location factors, material shortages, or labor issues."},
        "recommended_buffer": {"type": "STRING", "description": "Financial buffer recommendation (percentage and absolute value) for unforeseen costs."},
        "final_recommendation": {"type": "STRING", "description": "Final expert construction consultant recommendation."}
    },
    "required": [
        "executive_summary",
        "cost_breakdown_analysis",
        "major_cost_drivers",
        "budget_evaluation",
        "cost_saving_suggestions",
        "construction_risks",
        "recommended_buffer",
        "final_recommendation"
    ]
}

def generate_construction_report(
    area: float,
    building_type: str,
    floors: int,
    location: str,
    quality: str,
    cost: float,
    has_basement: bool,
    has_parking: bool,
    interior_finish: str
) -> dict:
    """
    Generates a structured construction analysis report using Gemini 2.5 Flash.
    """
    if not API_KEY:
        # Return fallback mock report if no API key is configured
        return {
            "executive_summary": f"This is a mock executive summary for a {building_type} located in {location} with {area} sq ft.",
            "cost_breakdown_analysis": "Mock analysis: Material costs constitute the majority (55%), followed by Labor (25%).",
            "major_cost_drivers": f"The primary cost drivers are the {quality} quality selection and {floors} floors setup.",
            "budget_evaluation": f"An estimated budget of ₹{cost:,.2f} is standard for {location}.",
            "cost_saving_suggestions": "Consider procuring materials locally and optimizing the design layout to reduce structural costs.",
            "construction_risks": "Potential delays due to seasonal weather changes and fluctuations in cement and steel pricing.",
            "recommended_buffer": "We recommend a buffer of 10% (approx ₹" + f"{cost * 0.1:,.2f}) for unforeseen design adjustments.",
            "final_recommendation": "Proceed with detailed architectural planning and finalize material vendor quotes."
        }

    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            generation_config={"response_mime_type": "application/json", "response_schema": REPORT_JSON_SCHEMA}
        )
        
        prompt = f"""
        You are a professional construction consultant and estimator.
        Analyze the following construction project specifications and generate a highly professional consultant report:
        
        Project Details:
        - Plot Area: {area} Sq. Ft.
        - Building Type: {building_type}
        - Number of Floors: {floors}
        - Location: {location}
        - Material Quality: {quality}
        - Basement Included: {'Yes' if has_basement else 'No'}
        - Parking Included: {'Yes' if has_parking else 'No'}
        - Interior Finish Level: {interior_finish}
        - Calculated Baseline Cost: ₹{cost:,.2f} INR
        
        Please format the output exactly as specified by the JSON schema.
        Provide professional, detailed, and realistic industry insights in each field. Use Indian Rupee (₹) and metric contexts.
        """
        
        response = model.generate_content(prompt)
        report_data = json.loads(response.text)
        return report_data
    except Exception as e:
        print(f"Error calling Gemini API: {str(e)}")
        # Fallback in case of error
        return {
            "executive_summary": f"Project analysis report for {area} sq ft {building_type} in {location}.",
            "cost_breakdown_analysis": "Failed to generate AI cost breakdown. Standard breakdown percentages apply.",
            "major_cost_drivers": "Calculated based on area, floors, and location modifiers.",
            "budget_evaluation": "Budget falls within typical market bounds.",
            "cost_saving_suggestions": "Procure materials in bulk and minimize customized designs.",
            "construction_risks": "Usual construction site and permit delays.",
            "recommended_buffer": "12% buffer recommended.",
            "final_recommendation": f"Detailed quotation requested for ₹{cost:,.2f} INR."
        }

def chat_with_construction_bot(user_message: str, chat_history: list = None) -> str:
    """
    Answers construction-related questions using Gemini 2.5 Flash.
    """
    if not API_KEY:
        return "I am currently running in offline mode. Please configure a valid GEMINI_API_KEY in the environment to chat with me!"
        
    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            system_instruction=(
                "You are 'StructAI', a friendly, professional AI construction consultant chatbot. "
                "You answer questions for developers, architects, engineers, and homeowners. "
                "You provide advice on structural options, cost-saving building techniques, material selections "
                "(cement, steel, brick types), floor plan layout advice, ventilation, and approvals. "
                "Keep responses professional, well-formatted, and concise. Use Indian construction context and terms "
                "where applicable (e.g. lakhs, crores, vastu, standard local regulations)."
            )
        )
        
        # Build chat history context
        formatted_history = []
        if chat_history:
            for chat in chat_history:
                formatted_history.append({"role": chat.get("role"), "parts": [chat.get("content")]})
        
        chat = model.start_chat(history=formatted_history)
        response = chat.send_message(user_message)
        return response.text
    except Exception as e:
        return f"Sorry, I encountered an issue while generating a response: {str(e)}"
