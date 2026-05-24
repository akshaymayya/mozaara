from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
import uuid
import sys
import os
from typing import List, Optional

# Add parent dir to path to import database
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from database import get_db_connection

app = FastAPI(title="Mozaara Newsletter Engine API", version="1.0")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── SCHEMAS ──
class EmailSubscription(BaseModel):
    email: EmailStr
    city_interest: Optional[List[str]] = None

class ArticleResponse(BaseModel):
    id: str
    title: str
    source_url: str
    source_name: str
    ai_summary: str
    sentiment_score: float
    target_city: str
    growth_category: str
    published_date: str
    created_at: str

class CityGrowthScoreResponse(BaseModel):
    city_name: str
    infrastructure_score: float
    corporate_footprint_score: float
    overall_demand_score: float
    latitude: float
    longitude: float
    last_updated: str

# ── ENDPOINTS ──

@app.get("/")
def read_root():
    return {"message": "Welcome to Mozaara Newsletter Engine API", "status": "active"}

@app.get("/api/newsletter", response_model=List[ArticleResponse])
def get_articles(
    city: Optional[str] = Query(None, description="Filter articles by target city"),
    category: Optional[str] = Query(None, description="Filter by growth category (e.g. Infrastructure, Tech)")
):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = "SELECT * FROM growth_articles"
    params = []
    
    conditions = []
    if city:
        conditions.append("target_city = ?")
        params.append(city)
    if category:
        conditions.append("growth_category = ?")
        params.append(category)
        
    if conditions:
        query += " WHERE " + " AND ".join(conditions)
        
    query += " ORDER BY published_date DESC, created_at DESC"
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

@app.post("/api/subscribe")
def subscribe_newsletter(sub: EmailSubscription):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if email already exists
    cursor.execute("SELECT email FROM user_leads WHERE email = ?", (sub.email,))
    if cursor.fetchone():
        conn.close()
        return {"message": "You are already subscribed to the Mozaara Newsletter!", "status": "already_subscribed"}
    
    city_interest_str = ",".join(sub.city_interest) if sub.city_interest else ""
    lead_id = str(uuid.uuid4())
    
    try:
        cursor.execute(
            "INSERT INTO user_leads (id, email, city_interest) VALUES (?, ?, ?)",
            (lead_id, sub.email, city_interest_str)
        )
        conn.commit()
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
        
    conn.close()
    return {"message": "Successfully subscribed to the Mozaara Newsletter!", "status": "success", "lead_id": lead_id}

@app.get("/api/heatmap", response_model=List[CityGrowthScoreResponse])
def get_heatmap_data():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM city_growth_scores ORDER BY overall_demand_score DESC")
    rows = cursor.fetchall()
    conn.close()
    
    return [dict(row) for row in rows]

# Endpoint to trigger manually populating mock articles if empty
@app.post("/api/seed-articles")
def seed_articles():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) FROM growth_articles")
    if cursor.fetchone()[0] > 0:
        conn.close()
        return {"message": "Articles database already populated", "count": "populated"}
        
    demo_articles = [
        (
            str(uuid.uuid4()),
            "Karnataka Cabinet clears Mangalore 'Silicon Beach' IT corridor layout",
            "https://deccanherald.com/city/mangalore",
            "Deccan Herald",
            "The Government of Karnataka has formally approved the zoning blueprint for the Mangalore Silicon Beach IT corridor, allocating 150 acres for software export parks and startup incubators near Surathkal. The project offers special tax incentives for IT companies, expected to catalyze commercial land values near the coast and Hassan-Mangalore NH-66 highway corridors.",
            "Karnataka government approved the 150-acre Surathkal IT Corridor (Silicon Beach). This project offers tax incentives and is expected to raise commercial land values along NH-66 near Mangalore.",
            0.90,
            "Mangalore",
            "Infrastructure",
            "2026-05-22"
        ),
        (
            str(uuid.uuid4()),
            "Mysore Semiconductor Cluster secures 1200Cr electronics investment",
            "https://timesofindia.indiatimes.com/city/mysuru",
            "Times of India",
            "A national electronics manufacturer has finalized plans to set up a semi-conductor testing and packaging assembly unit in the Koorgalli Industrial Area, Mysore. Spanning 45 acres, the facility is projected to create 3,500 local manufacturing jobs, boosting warehouse demand and HNI land investments in Mysuru.",
            "Mysore secures a semiconductor testing unit in Koorgalli Industrial Area, driving 3,500 manufacturing jobs and increasing industrial warehouse demand in Mysuru district.",
            0.88,
            "Mysore",
            "Manufacturing",
            "2026-05-21"
        ),
        (
            str(uuid.uuid4()),
            "Tech major leases 3 Lakh Sq Ft Grade-A office space in Outer Ring Road, Bengaluru",
            "https://moneycontrol.com/news/business/real-estate",
            "Moneycontrol",
            "A global financial-tech institution has signed a long-term lease for 3,00,000 square feet of premium Grade-A commercial office space along Bengaluru's Outer Ring Road (ORR). The lease represents a key step-up in local commercial space absorption, expected to push rental yields higher in adjacent residential sectors like Bellandur and Marathahalli.",
            "Fin-tech giant leases 300,000 sq ft of Grade-A office space on Outer Ring Road, Bengaluru. This absorption is expected to lift rental yields in Bellandur and Marathahalli.",
            0.95,
            "Bengaluru",
            "Tech",
            "2026-05-20"
        ),
        (
            str(uuid.uuid4()),
            "Hubli Logistics Depot cleared by KIADB on NH-48 corridor",
            "https://thehindu.com/news/national/karnataka",
            "The Hindu",
            "The Karnataka Industrial Areas Development Board (KIADB) has cleared the land acquisition for a 120-acre logistics and dry-port park on the Hubli-Dharwad bypass (NH-48). The hub will serve as a freight aggregation depot for South-West India, driving industrial real estate interest in northern Karnataka.",
            "Hubli-Dharwad bypass to get a 120-acre logistics park cleared by KIADB. It will serve as a South-West cargo hub, driving industrial real estate demand in Hubli.",
            0.82,
            "Hubli",
            "Infrastructure",
            "2026-05-17"
        )
    ]
    
    cursor.executemany("""
    INSERT INTO growth_articles (id, title, source_url, source_name, raw_content, ai_summary, sentiment_score, target_city, growth_category, published_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, demo_articles)
    
    conn.commit()
    conn.close()
    return {"message": "Successfully seeded Karnataka growth articles", "count": len(demo_articles)}
