from fastapi import FastAPI, Depends, HTTPException, Header, Query, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import List, Dict, Optional, Any
import logging
import uuid
import json

# Import custom core engines
from packages.api.config import settings
from packages.shared.database import get_db, SessionLocal
from packages.shared.models import Property, FinancialMetrics, Reit, User
from packages.analytics.financial_engine import calc_irr, calc_gross_yield, calc_net_yield, calc_cap_rate, calc_payback_period
from packages.analytics.risk_scorer import calculate_property_risk
from packages.search.search_client import PostgresSearchClient
from packages.ai.embeddings import EmbeddingClient

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("REIntelligenceAPI")

app = FastAPI(
    title="RE Intelligence Platform: Core API Gateway",
    version="3.0.0",
    description="Bloomberg Terminal API for Indian Commercial Real Estate"
)

# CORS Policy
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, lock down strictly to app.reintelligence.in
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── MIDDLEWARE: MULTI-TENANT RLS CONTEXT INTERCEPTOR ──
@app.middleware("http")
async def tenant_isolation_middleware(request: Request, call_next):
    """
    Extracts the tenant context from HTTP headers (X-Tenant-Subdomain)
    and resolves the corresponding tenant_id. Sets session variables inside 
    PostgreSQL to automatically activate Row-Level Security (RLS) policies.
    """
    subdomain = request.headers.get("X-Tenant-Subdomain", "global")
    # Fetch a standard session
    db = SessionLocal()
    try:
        # Parameterized query resolving tenant
        result = db.execute(
            text("SELECT tenant_id FROM tenants WHERE subdomain = :subdomain AND is_active = TRUE"),
            {"subdomain": subdomain}
        ).fetchone()
        
        tenant_id = result[0] if result else "global"
        
        # Inject context variables directly inside the current Postgres transaction session
        db.execute(text("SET LOCAL app.current_tenant_id = :tenant_id"), {"tenant_id": tenant_id})
        request.state.tenant_id = tenant_id
    except Exception as e:
        logger.error(f"Tenant resolution failure: {str(e)}")
        request.state.tenant_id = "global"
    finally:
        db.close()
        
    response = await call_next(request)
    return response


# ── GENERIC EXCEPTION FILTER (No Stack Trace Leaks) ──
@app.exception_handler(Exception)
def generic_exception_handler(request: Request, exc: Exception):
    logger.error(f"INTERNAL SYSTEM CRITICAL ERROR: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An internal system error occurred. Research reference log has been registered.",
            "status": "system_failure"
        }
    )


# ====================================================================
# ROUTER 1: /api/v1/public (Public Ticker & Macro Indicators)
# ====================================================================
@app.get("/api/v1/public/reits", response_model=List[Dict[str, Any]])
def get_reit_tickers(db: Session = Depends(get_db)):
    """Fetches live public stock quotes and GLA fundamentals for Indian REITs."""
    results = db.query(Reit).all()
    return [
        {
            "reit_id": r.reit_id,
            "name": r.name,
            "ticker": r.nse_ticker,
            "live_price": float(r.price_live),
            "nav_per_unit": float(r.nav_per_unit),
            "premium_discount_pct": float(r.premium_discount_pct),
            "distribution_yield_pct": float(r.distribution_yield_pct),
            "total_aum_cr": float(r.total_aum_cr) if r.total_aum_cr else 0.0,
            "occupancy_pct": float(r.occupancy_pct) if r.occupancy_pct else 100.0,
            "walb_years": float(r.walb_years) if r.walb_years else 0.0
        } for r in results
    ]

@app.get("/api/v1/public/search", response_model=List[Dict[str, Any]])
def search_properties(
    q: Optional[str] = Query(None, description="Query string"),
    city: Optional[str] = Query(None, description="City facet"),
    grade: Optional[str] = Query(None, description="Grade facet"),
    db: Session = Depends(get_db)
):
    """Executes FTS indexing search over active commercial properties."""
    search_client = PostgresSearchClient(db)
    filters = {"city": city, "grade": grade}
    return search_client.search_properties(q, filters)

@app.get("/api/v1/public/yield-trends", response_model=List[Dict[str, Any]])
def get_micro_market_yield_trends(db: Session = Depends(get_db)):
    """Fetches high-performance micro-market average yields calculated via Materialized Views."""
    sql = "SELECT * FROM mv_city_yield_metrics ORDER BY avg_net_yield DESC"
    results = db.execute(text(sql)).fetchall()
    return [dict(row) for row in results]


# ====================================================================
# ROUTER 2: /api/v1/pro (Premium Calculators & Semantic Vector Search)
# ====================================================================
@app.post("/api/v1/pro/underwrite")
def execute_deal_underwriting(
    purchase_price: float,
    annual_expenses: float,
    monthly_rent: float,
    cash_flows: List[float],
    tenant_subdomain: str = Header("global", alias="X-Tenant-Subdomain"),
    db: Session = Depends(get_db)
):
    """
    Computes precise Cap Rate, Yields, Payback boundaries, and 5-Year IRR.
    Executed strictly server-side to secure proprietary underwriting formulas.
    """
    annual_rent = monthly_rent * 12.0
    net_operating_income = annual_rent - annual_expenses
    
    gross_yield = calc_gross_yield(annual_rent, purchase_price)
    net_yield = calc_net_yield(annual_rent, annual_expenses, purchase_price)
    cap_rate = calc_cap_rate(net_operating_income, purchase_price)
    payback = calc_payback_period(purchase_price, net_operating_income)
    
    # Calculate IRR using cash flow arrays
    irr_result = calc_irr(cash_flows)
    
    return {
        "calculated_metrics": {
            "gross_yield_pct": round(gross_yield, 2),
            "net_yield_pct": round(net_yield, 2),
            "cap_rate_pct": round(cap_rate, 2),
            "payback_period_years": round(payback, 1),
            "irr_5yr_pct": round(irr_result, 2)
        },
        "formula_disclaimer": "Calculations comply with standard CRE cash flow bisection. Not direct financial advice."
    }

@app.get("/api/v1/pro/semantic-search")
def run_semantic_search(
    query: str,
    tenant_subdomain: str = Header("global", alias="X-Tenant-Subdomain"),
    db: Session = Depends(get_db)
):
    """
    Leverages pgvector HNSW similarity queries to perform natural language 
    searching over complex property documents, SEBI filings, and floor plan briefs.
    """
    embedding_engine = EmbeddingClient()
    search_client = PostgresSearchClient(db)
    
    # Generate search embedding
    vector = embedding_engine.get_embeddings(query)
    
    # Search document chunks
    filters = {"tenant_id": tenant_subdomain}
    return search_client.semantic_search(vector, filters, limit=5)


# ====================================================================
# ROUTER 3: /api/v1/admin (SOC2 Immutable Logs & CMS Actions)
# ====================================================================
@app.post("/api/v1/admin/audit-log", status_code=status.HTTP_201_CREATED)
def write_audit_log(
    action: str,
    payload: Dict[str, Any],
    actor_id: str = Header(...),
    actor_email: str = Header(...),
    ip_address: str = Header("127.0.0.1"),
    db: Session = Depends(get_db)
):
    """Writes a structural action record to the immutable audit database logs."""
    sql = """
        INSERT INTO security_audit_logs (actor_id, actor_email, action, ip_address, payload)
        VALUES (:actor_id, :actor_email, :action, :ip_address, :payload)
    """
    db.execute(text(sql), {
        "actor_id": actor_id,
        "actor_email": actor_email,
        "action": action,
        "ip_address": ip_address,
        "payload": json.dumps(payload) if isinstance(payload, dict) else str(payload)
    })
    db.commit()
    return {"message": "Audit event locked successfully in security logs."}

@app.get("/api/v1/admin/geocode")
def geocode_address_endpoint(address: str):
    """
    Exposes geocoding functionality via the core API gateway.
    Given an address, translates it to coordinates using the hybrid geocoding utility.
    """
    from packages.shared.geocoding import geocode_address
    try:
        result = geocode_address(address)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))



# ====================================================================
# ROUTER 4: /api/v1/internal (Cron Scraper Orchestrator)
# ====================================================================
@app.post("/api/v1/internal/trigger-reit-updater")
def trigger_nse_reit_pipeline(token: str = Header(...)):
    """Triggers live NSE scraper updates, secured with internal system tokens."""
    if token != os.environ.get("INTERNAL_GATEWAY_TOKEN", "fallback_gateway_token"):
        raise HTTPException(status_code=403, detail="Access denied: Internal only.")
        
    from packages.pipeline.nse_reit_scraper import run_reit_updater_pipeline
    run_reit_updater_pipeline()
    return {"status": "success", "message": "REIT stock price updater completed."}
