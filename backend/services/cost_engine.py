BASE_RATES = {
    "Basic": 1800.0,
    "Standard": 2200.0,
    "Premium": 2800.0,
    "Luxury": 3500.0
}

LOCATION_MULTIPLIERS = {
    "Hyderabad": 1.00,
    "Bangalore": 1.10,
    "Chennai": 1.05,
    "Delhi": 1.15,
    "Mumbai": 1.20,
    "Pune": 1.08,
    "Custom": 1.00
}

INTERIOR_MULTIPLIERS = {
    "Basic": 0.00,
    "Standard": 0.05,
    "Premium": 0.15,
    "Luxury": 0.25
}

def calculate_costs(
    area: float,
    building_type: str,
    floors: int,
    quality: str,
    location: str,
    has_basement: bool,
    has_parking: bool,
    interior_finish: str
) -> dict:
    """
    Calculates detailed construction costs based on parameters.
    """
    # 1. Base rate select
    rate = BASE_RATES.get(quality, BASE_RATES["Standard"])
    
    # 2. Base construction cost
    base_cost = area * floors * rate
    
    # 3. Location multiplier
    loc_mult = LOCATION_MULTIPLIERS.get(location, 1.00)
    
    # 4. Feature factors
    basement_factor = 0.10 if has_basement else 0.00
    parking_factor = 0.05 if has_parking else 0.00
    interior_factor = INTERIOR_MULTIPLIERS.get(interior_finish, 0.00)
    
    additional_factors = 1.0 + basement_factor + parking_factor + interior_factor
    
    # 5. Total cost computation
    total_cost = base_cost * loc_mult * additional_factors
    
    # 6. Apply percentage breakdown
    breakdown = {
        "material_cost": round(total_cost * 0.55, 2),
        "labor_cost": round(total_cost * 0.25, 2),
        "electrical_cost": round(total_cost * 0.05, 2),
        "plumbing_cost": round(total_cost * 0.05, 2),
        "interior_cost": round(total_cost * 0.07, 2),
        "approvals_misc_cost": round(total_cost * 0.03, 2),
        "total_cost": round(total_cost, 2)
    }
    
    return {
        "base_cost": round(base_cost, 2),
        "location_multiplier": loc_mult,
        "additional_factors": additional_factors,
        "breakdown": breakdown,
        "total_estimated_cost": round(total_cost, 2)
    }
