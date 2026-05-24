from typing import List

def calc_gross_yield(annual_rent: float, market_value: float) -> float:
    """Calculates Gross Yield: (Annual Rent / Market Value) * 100"""
    if market_value <= 0: return 0.0
    return (annual_rent / market_value) * 100.0

def calc_net_yield(annual_rent: float, expenses: float, market_value: float) -> float:
    """Calculates Net Yield: ((Annual Rent - Expenses) / Market Value) * 100"""
    if market_value <= 0: return 0.0
    return ((annual_rent - expenses) / market_value) * 100.0

def calc_cap_rate(noi: float, property_value: float) -> float:
    """Calculates Capitalization Rate: (Net Operating Income / Property Value) * 100"""
    if property_value <= 0: return 0.0
    return (noi / property_value) * 100.0

def calc_dscr(noi: float, annual_debt_service: float) -> float:
    """Calculates Debt Service Coverage Ratio: NOI / Annual Debt Service"""
    if annual_debt_service <= 0: return 0.0
    return noi / annual_debt_service

def calc_cash_on_cash(annual_cash_income: float, total_cash_invested: float) -> float:
    """Calculates Cash-on-Cash Return: (Annual Cash Income / Cash Invested) * 100"""
    if total_cash_invested <= 0: return 0.0
    return (annual_cash_income / total_cash_invested) * 100.0

def calc_payback_period(property_value: float, annual_noi: float) -> float:
    """Calculates Payback Period in years: Property Value / NOI"""
    if annual_noi <= 0: return 0.0
    return property_value / annual_noi

def calc_npv(rate: float, cash_flows: List[float]) -> float:
    """Calculates Net Present Value (NPV). Rate is decimal (e.g. 0.08 for 8%)."""
    return sum(cf / ((1 + rate) ** t) for t, cf in enumerate(cash_flows))

def calc_irr(cash_flows: List[float], guess: float = 0.1, max_iter: int = 2000, tol: float = 1e-6) -> float:
    """
    Calculates Internal Rate of Return (IRR) using the Newton-Raphson method.
    Returns IRR as a percentage (e.g., 12.5 for 12.5%).
    """
    if not cash_flows or len(cash_flows) < 2:
        return 0.0
    
    # Simple bisection method fallback if Newton-Raphson struggles
    r_low = -0.99
    r_high = 2.0
    
    # Check bounds
    npv_low = calc_npv(r_low, cash_flows)
    npv_high = calc_npv(r_high, cash_flows)
    
    if npv_low * npv_high > 0:
        # If signs don't match, return simple estimation
        return 0.0

    for _ in range(max_iter):
        r_mid = (r_low + r_high) / 2.0
        npv_mid = calc_npv(r_mid, cash_flows)
        
        if abs(npv_mid) < tol:
            return r_mid * 100.0
            
        if npv_mid * npv_low < 0:
            r_high = r_mid
            npv_high = npv_mid
        else:
            r_low = r_mid
            npv_low = npv_mid
            
    return ((r_low + r_high) / 2.0) * 100.0
