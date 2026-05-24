import os
import sys
import uuid
import httpx
from datetime import datetime
from dotenv import load_dotenv

# Add parent directory to path to import database
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import get_db_connection

load_dotenv()

NVIDIA_API_KEY = os.getenv("NVIDIA_API_KEY")
NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1/chat/completions"

# Demo RSS / Press Release inputs to simulate incoming news
MOCK_FEED_ITEMS = [
    {
        "title": "Mysore semiconductor park expands as packaging unit registers new facility",
        "url": "https://timesofindia.indiatimes.com/city/mysuru",
        "source": "Times of India",
        "content": "Mysore is witnessing a rapid expansion of its semiconductor testing and packaging assembly sector. A major electronics manufacturer has leased 45,000 square feet of cleanroom space in the Koorgalli Industrial Area. The firm plans to start operations with 400 employees by late 2026. Real estate analysts project this will lead to increased demand for warehousing and HNI land investments in Mysuru."
    },
    {
        "title": "Government grants approval for Mangalore surathkal smart-city flyover & port connectivity",
        "url": "https://deccanherald.com/mangalore",
        "source": "Deccan Herald",
        "content": "The central government has approved a budget of 450 Crores for a dedicated elevated port corridor connecting the New Mangalore Port Trust (NMPT) to Surathkal on National Highway 66. This project is intended to ease heavy logistics traffic and improve industrial freight movement. The surrounding industrial zones in Surathkal are expected to see an increase in warehousing and terminal demand."
    }
]

def summarize_with_nvidia_nim(raw_content: str) -> dict:
    """
    Calls NVIDIA NIM Catalog (Llama-3 model) to summarize raw news content,
    determine the target city, categorize the development, and score the sentiment.
    """
    if not NVIDIA_API_KEY:
        print("WARNING: NVIDIA_API_KEY not found in environment variables. Running simulated LLM response...")
        # Simulate LLM output based on keywords
        city = "Mangalore" if "mangalore" in raw_content.lower() else ("Mysore" if "mysore" in raw_content.lower() or "mysuru" in raw_content.lower() else "Unknown")
        category = "Infrastructure" if "port" in raw_content.lower() or "highway" in raw_content.lower() else "Tech"
        
        return {
            "ai_summary": f"Simulated Summary: The article discusses growth developments in {city}. It notes key indicators in the {category} sector, projecting a growth in real estate interest in this zone.",
            "target_city": city,
            "growth_category": category,
            "sentiment_score": 0.85
        }

    headers = {
        "Authorization": f"Bearer {NVIDIA_API_KEY}",
        "Content-Type": "application/json"
    }

    prompt = f"""
    You are a real estate intelligence analyst. Read this news article and extract details:
    "{raw_content}"

    Format your output EXACTLY as a JSON object with these keys:
    - "ai_summary": A concise 2-3 sentence summary explaining what happened and how it INDIRECTLY impacts local land or property demand in the city. Keep it professional.
    - "target_city": The main Indian city impacted (e.g., "Mangalore" or "Mysore"). Must be a single word.
    - "growth_category": One of these: "Infrastructure", "Tech", "Manufacturing", "Macroeconomics".
    - "sentiment_score": A decimal between 0.0 and 1.0 showing positive impact on property demand.

    Do not output any markdown formatting, only raw JSON.
    """

    payload = {
        "model": "meta/llama3-8b-instruct",
        "messages": [{"role": "user", "content": prompt}],
        "temperature": 0.2,
        "max_tokens": 512
    }

    try:
        response = httpx.post(NVIDIA_BASE_URL, headers=headers, json=payload, timeout=20.0)
        response.raise_for_status()
        result = response.json()
        raw_text = result["choices"][0]["message"]["content"].strip()
        
        # Simple cleanup if model returns markdown ticks
        if raw_text.startswith("```"):
            raw_text = raw_text.split("```")[1]
            if raw_text.startswith("json"):
                raw_text = raw_text[4:]
        
        import json
        return json.loads(raw_text)
    except Exception as e:
        print(f"Error calling NVIDIA NIM: {str(e)}. Falling back to simulation.")
        return {
            "ai_summary": "Error parsing article details. Summary unavailable.",
            "target_city": "Unknown",
            "growth_category": "Macroeconomics",
            "sentiment_score": 0.50
        }

def run_pipeline():
    """
    Simulates scraping local feeds, processing summaries, and storing them in the DB.
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    
    processed_count = 0
    
    for item in MOCK_FEED_ITEMS:
        # Check if article already exists
        cursor.execute("SELECT id FROM growth_articles WHERE title = ?", (item["title"],))
        if cursor.fetchone():
            continue
            
        print(f"Processing: {item['title']}")
        llm_data = summarize_with_nvidia_nim(item["content"])
        
        article_id = str(uuid.uuid4())
        published_date = datetime.now().strftime("%Y-%m-%d")
        
        cursor.execute("""
        INSERT INTO growth_articles (
            id, title, source_url, source_name, raw_content, 
            ai_summary, sentiment_score, target_city, growth_category, published_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            article_id,
            item["title"],
            item["url"],
            item["source"],
            item["content"],
            llm_data["ai_summary"],
            llm_data["sentiment_score"],
            llm_data["target_city"],
            llm_data["growth_category"],
            published_date
        ))
        processed_count += 1
        
    conn.commit()
    conn.close()
    print(f"Pipeline run completed. Processed {processed_count} new articles.")

if __name__ == "__main__":
    run_pipeline()
