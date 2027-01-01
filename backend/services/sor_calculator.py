"""
SOR (Schedule of Rates) Calculator for Road Maintenance & Repairs.
Based on Government PWD / CPWD / NHAI Standard Schedule of Rates.
"""

SOR_RATES = {
    "POTHOLE_DBM_BC": {
        "item_code": "PWD-SOR-4.1.2",
        "name": "Bituminous Concrete & DBM Patchwork (Deep Pothole)",
        "unit": "sq.m",
        "rate_per_unit": 720.0,
        "description": "Cutting edges, cleaning cavity, tack coat @ 0.25 kg/sq.m, filling with DBM and wearing course BC with vibratory roller compaction."
    },
    "POTHOLE_COLD_MIX": {
        "item_code": "PWD-SOR-3.4.1",
        "name": "Cold Mix Asphalt Emergency Patch (Rapid Repair)",
        "unit": "sq.m",
        "rate_per_unit": 540.0,
        "description": "Ready-to-use modified cold mix bituminous patch for monsoon / all-weather urgent pothole filling."
    },
    "CRACK_SEALING_RUBBERIZED": {
        "item_code": "PWD-SOR-5.1.0",
        "name": "Hot-Poured Rubberized Bitumen Crack Sealing",
        "unit": "linear_m",
        "rate_per_unit": 185.0,
        "description": "Air compressor cleaning of cracks, application of hot elastomeric sealant to prevent moisture infiltration."
    },
    "SURFACE_MILLING_OVERLAY": {
        "item_code": "PWD-SOR-2.2.0",
        "name": "Cold Milling & Micro-Surfacing Overlay",
        "unit": "sq.m",
        "rate_per_unit": 380.0,
        "description": "Milling deteriorated asphalt surface up to 30mm depth followed by polymer-modified micro-surfacing."
    },
    "EDGE_COLLAPSE_REPAIR": {
        "item_code": "PWD-SOR-6.2.3",
        "name": "Pavement Edge & Shoulder Re-instatement",
        "unit": "sq.m",
        "rate_per_unit": 610.0,
        "description": "Granular sub-base repair, curb protection, and asphalt shoulder reinstatement."
    }
}

def calculate_repair_cost(damage_type, severity, dimensions=None):
    """
    Calculates estimated repair cost based on damage type, severity, and dimensions.
    Returns itemized SOR breakdown.
    """
    if not dimensions:
        dimensions = {}
        
    area = dimensions.get("area_sqm", 1.8)
    depth_cm = dimensions.get("depth_cm", 6.5)
    length_m = dimensions.get("length_m", 4.2)
    
    selected_sor = SOR_RATES["POTHOLE_DBM_BC"]
    quantity = area
    unit = "sq.m"
    
    damage_lower = damage_type.lower()
    if "no damage" in damage_lower or "healthy" in damage_lower or severity.lower() == "none":
        return {
            "sor_item_code": "N/A",
            "sor_item_name": "No Repair Required (Healthy Pavement)",
            "description": "Road surface within serviceable tolerance; routine patrol monitoring only.",
            "unit": "sq.m",
            "rate_per_unit": 0.0,
            "quantity": 0.0,
            "base_material_labour_cost": 0.0,
            "machinery_compactor_charge": 0.0,
            "traffic_safety_cess": 0.0,
            "gst_18_pct": 0.0,
            "total_estimated_cost": 0.0,
            "currency": "INR",
            "is_authority_confirmed": False,
            "disclaimer": "Healthy pavement verified. No PWD repair allocation needed.",
        }

    if "crack" in damage_lower:
        selected_sor = SOR_RATES["CRACK_SEALING_RUBBERIZED"]
        quantity = length_m
        unit = "linear_m"
    elif "surface" in damage_lower or "rutting" in damage_lower:
        selected_sor = SOR_RATES["SURFACE_MILLING_OVERLAY"]
        quantity = max(area, 2.5)
        unit = "sq.m"
    else:
        # Pothole
        if severity.lower() == "critical" or depth_cm > 8:
            selected_sor = SOR_RATES["POTHOLE_DBM_BC"]
            quantity = max(area, 2.0)
        else:
            selected_sor = SOR_RATES["POTHOLE_COLD_MIX"]
            quantity = max(area, 1.2)
            
    base_cost = quantity * selected_sor["rate_per_unit"]
    
    # Severity multiplier (labour/traffic marshals on high-risk roads)
    severity_multiplier = {
        "low": 1.0,
        "medium": 1.1,
        "high": 1.25,
        "critical": 1.4
    }.get(severity.lower(), 1.2)
    
    machinery_charge = 850.0 if quantity > 1.5 else 400.0
    traffic_safety_cess = round(base_cost * 0.05, 2)
    gst = round((base_cost + machinery_charge + traffic_safety_cess) * 0.18, 2)
    total_estimated_cost = round(base_cost * severity_multiplier + machinery_charge + traffic_safety_cess + gst, 2)
    
    return {
        "sor_item_code": selected_sor["item_code"],
        "sor_item_name": selected_sor["name"],
        "description": selected_sor["description"],
        "unit": unit,
        "rate_per_unit": selected_sor["rate_per_unit"],
        "quantity": round(quantity, 2),
        "base_material_labour_cost": round(base_cost, 2),
        "machinery_compactor_charge": machinery_charge,
        "traffic_safety_cess": traffic_safety_cess,
        "gst_18_pct": gst,
        "total_estimated_cost": total_estimated_cost,
        "currency": "INR",
        "is_authority_confirmed": False,
        "disclaimer": "Government SOR rate estimate. Authorized Executive Engineer may revise final quantities upon site inspection."
    }
