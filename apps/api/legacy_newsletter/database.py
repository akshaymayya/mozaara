import sqlite3
import os

DB_FILE = os.path.join(os.path.dirname(__file__), "mozara.db")

def get_db_connection():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 1. User Leads
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS user_leads (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        signup_date TEXT DEFAULT CURRENT_TIMESTAMP,
        subscription_status TEXT DEFAULT 'free',
        city_interest TEXT
    );
    """)
    
    # 2. Growth Articles
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS growth_articles (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        source_url TEXT NOT NULL,
        source_name TEXT NOT NULL,
        raw_content TEXT,
        ai_summary TEXT NOT NULL,
        sentiment_score REAL,
        target_city TEXT NOT NULL,
        growth_category TEXT NOT NULL,
        published_date TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)
    
    # 3. City Growth Scores
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS city_growth_scores (
        city_name TEXT PRIMARY KEY,
        infrastructure_score REAL DEFAULT 0.0,
        corporate_footprint_score REAL DEFAULT 0.0,
        overall_demand_score REAL DEFAULT 0.0,
        latitude REAL,
        longitude REAL,
        last_updated TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)
    
    # Seed initial demo cities for heat map
    cursor.execute("SELECT COUNT(*) FROM city_growth_scores")
    if cursor.fetchone()[0] == 0:
        cursor.executemany("""
        INSERT INTO city_growth_scores (city_name, infrastructure_score, corporate_footprint_score, overall_demand_score, latitude, longitude)
        VALUES (?, ?, ?, ?, ?, ?)
        """, [
            ("Bengaluru", 9.5, 9.7, 9.6, 12.9716, 77.5946),
            ("Mangalore", 8.4, 7.8, 8.1, 12.9141, 74.8560),
            ("Mysore", 7.9, 7.2, 7.5, 12.2958, 76.6394),
            ("Hubli", 7.5, 6.8, 7.1, 15.3647, 75.1240),
            ("Belgaum", 7.2, 6.3, 6.7, 15.8497, 74.4977)
        ])
    
    conn.commit()
    conn.close()

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully.")
