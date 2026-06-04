import unittest
from packages.analytics.financial_engine import calc_irr, calc_gross_yield, calc_net_yield, calc_cap_rate, calc_payback_period
from packages.analytics.risk_scorer import calculate_property_risk
from packages.ai.embeddings import EmbeddingClient

class TestCREIntelligencePlatform(unittest.TestCase):
    """
    Test suite verifying calculations, algorithms, and 
    mathematical operations of the core RE Intelligence Platform.
    """
    
    def test_financial_yields(self):
        """Verifies Cap Rate, Gross Yield, and Net Yield calculations."""
        # Property Value = 5 Crore, Monthly Rent = 3 Lakhs, Annual Expenses = 5 Lakhs
        value = 50000000.0
        monthly_rent = 300000.0
        annual_rent = monthly_rent * 12.0 # 36 Lakhs
        expenses = 500000.0
        
        gross = calc_gross_yield(annual_rent, value)
        net = calc_net_yield(annual_rent, expenses, value)
        cap = calc_cap_rate(annual_rent - expenses, value)
        payback = calc_payback_period(value, annual_rent - expenses)
        
        self.assertAlmostEqual(gross, 7.2, places=5)
        self.assertAlmostEqual(net, 6.2, places=5)
        self.assertAlmostEqual(cap, 6.2, places=5)
        self.assertAlmostEqual(payback, 16.129, places=2)

    def test_dcf_irr_solvers(self):
        """Verifies pure-python IRR bisection-solver against deterministic standard cash flows."""
        # Standard initial outlay: -100, cash flows: 20, 30, 40, 50, 60
        # Expected IRR is mathematically 23.29%
        flows = [-100.0, 20.0, 30.0, 40.0, 50.0, 60.0]
        irr_pct = calc_irr(flows)
        self.assertTrue(23.0 < irr_pct < 24.0)

    def test_eight_dimension_risk_grading(self):
        """Verifies weighted composite risk grading and narrative generation."""
        risk_inputs = {
            "tenant_default_risk": 2.0,
            "vacancy_risk": 3.0,
            "liquidity_risk": 2.0,
            "natural_disaster_risk": 1.0,
            "regulatory_risk": 2.0,
            "market_risk": 3.0,
            "debt_risk": 1.0,
            "infrastructure_risk": 2.0
        }
        res = calculate_property_risk(risk_inputs)
        
        # Calculated weighted sum: 2.10
        self.assertEqual(res["overall_risk_score"], 2.1)
        self.assertEqual(res["risk_grade"], "Low Risk / Institutional Grade")
        self.assertIn("strong occupancy", res["narrative_explanation"])

    def test_semantic_vector_normalization(self):
        """Verifies that offline mock embeddings are correctly normalized to unit length."""
        client = EmbeddingClient()
        vec_a = client.get_embeddings("warehouse near Mangalore port")
        vec_b = client.get_embeddings("logistics hub with dry docks")
        
        self.assertEqual(len(vec_a), 1536)
        self.assertEqual(len(vec_b), 1536)
        
        # Norm should equal 1.0 (or extremely close due to floating point accuracy)
        norm_a = sum(x**2 for x in vec_a) ** 0.5
        norm_b = sum(x**2 for x in vec_b) ** 0.5
        self.assertAlmostEqual(norm_a, 1.0, places=5)
        self.assertAlmostEqual(norm_b, 1.0, places=5)
        
        similarity = client.calculate_cosine_similarity(vec_a, vec_b)
        self.assertTrue(-1.0 <= similarity <= 1.0)

if __name__ == "__main__":
    unittest.main()
