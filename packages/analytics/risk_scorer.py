from typing import Dict, Any

RISK_WEIGHTS = {
    "tenant_default_risk": 0.20,
    "vacancy_risk": 0.20,
    "liquidity_risk": 0.15,
    "natural_disaster_risk": 0.15,
    "regulatory_risk": 0.10,
    "market_risk": 0.10,
    "debt_risk": 0.05,
    "infrastructure_risk": 0.05
}

def calculate_property_risk(inputs: Dict[str, float]) -> Dict[str, Any]:
    """
    Calculates overall property risk score (1.0 to 10.0) based on weighted dimensions.
    Returns composite score, dimension details, and an AI-ready explanation.
    """
    dimension_scores = {}
    weighted_score = 0.0
    
    for key, weight in RISK_WEIGHTS.items():
        score = inputs.get(key, 5.0) # Default to 5.0 (neutral) if not provided
        # Clamp score between 1.0 and 10.0
        score = max(1.0, min(10.0, float(score)))
        dimension_scores[key] = score
        weighted_score += score * weight
        
    weighted_score = round(weighted_score, 2)
    
    # Generate structured summary narrative
    if weighted_score <= 3.5:
        risk_grade = "Low Risk / Institutional Grade"
        summary = "Asset displays strong occupancy, low default exposure, clear RERA title registries, and low natural disaster risk."
    elif weighted_score <= 6.5:
        risk_grade = "Medium Risk / Mid-Market Opportunity"
        summary = "Asset has moderate tenant concentrations, typical vacancy turnover patterns, or standard infrastructure proximity margins."
    else:
        risk_grade = "High Risk / Speculative Play"
        summary = "Asset carries high vacancy exposure, legacy title litigation disputes, high leverage, or is situated near high-risk flood boundaries."

    return {
        "overall_risk_score": weighted_score,
        "risk_grade": risk_grade,
        "dimension_breakdown": dimension_scores,
        "narrative_explanation": summary
    }
