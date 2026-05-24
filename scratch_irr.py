from packages.analytics.financial_engine import calc_irr, calc_npv

flows = [-100.0, 20.0, 30.0, 40.0, 50.0, 60.0]
print("NPV at 0.25:", calc_npv(0.25, flows))
print("NPV at 0.26:", calc_npv(0.26, flows))
irr = calc_irr(flows)
print("Calculated IRR:", irr)
