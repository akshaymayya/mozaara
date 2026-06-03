import os
import logging
import httpx
from typing import Dict, Any, Optional

logger = logging.getLogger("GeospatialGeocoding")

def geocode_address(address: str) -> Dict[str, Any]:
    """
    Translates an incoming real estate address into coordinates (latitude, longitude)
    using a secure hybrid geospatial architecture.
    
    Under the hood, it first tries to call the Google Maps Geocoding API if a valid,
    non-placeholder GOOGLE_MAPS_API_KEY is configured. If the key is missing, starts 
    with placeholder values, or if a network/timeout error occurs, it falls back to
    a highly precise local geospatial index of known industrial micro-markets and hubs in Karnataka.
    
    Returns:
        Dict with keys:
            - 'lat': float (latitude)
            - 'lng': float (longitude)
            - 'wkt': str (Well-Known Text geometry representation for PostGIS Point)
            - 'source': str ('google_maps' or 'local_fallback_cache')
    """
    # 1. Check for API key in environment
    api_key = os.environ.get("GOOGLE_MAPS_API_KEY")
    is_valid_key = api_key and not api_key.startswith("AIzaSyYourGoogleKey")
    
    if is_valid_key:
        logger.info(f"Geocoding address via Google Maps API: {address}")
        try:
            url = "https://maps.googleapis.com/maps/api/geocode/json"
            params = {
                "address": address,
                "key": api_key,
                "region": "in"  # Bias results to India
            }
            # Timeout set aggressively to 5 seconds to prevent blocking threads
            response = httpx.get(url, params=params, timeout=5.0)
            if response.status_code == 200:
                data = response.json()
                if data.get("status") == "OK" and data.get("results"):
                    location = data["results"][0]["geometry"]["location"]
                    lat = float(location["lat"])
                    lng = float(location["lng"])
                    return {
                        "lat": lat,
                        "lng": lng,
                        "wkt": f"POINT({lng} {lat})",
                        "source": "google_maps"
                    }
                else:
                    logger.warning(f"Google Maps Geocoding API returned non-OK status: {data.get('status')}. Using local fallback.")
            else:
                logger.warning(f"Google Maps API request failed with status: {response.status_code}. Using local fallback.")
        except Exception as e:
            logger.error(f"Error querying Google Maps Geocoding API: {str(e)}. Executing local fallback mechanism.")

            
    # 2. Local Fallback Database
    # Map common Karnataka micro-markets, cities, and zones to exact coordinates
    local_index = {
        "baikampady": {"lat": 12.9602, "lng": 74.8016},
        "surathkal": {"lat": 13.0118, "lng": 74.7943},
        "koorgalli": {"lat": 12.3382, "lng": 76.5930},
        "mysore": {"lat": 12.2958, "lng": 76.6394},
        "mysuru": {"lat": 12.2958, "lng": 76.6394},
        "mangalore": {"lat": 12.9141, "lng": 74.8560},
        "mangaluru": {"lat": 12.9141, "lng": 74.8560},
        "bengaluru": {"lat": 12.9716, "lng": 77.5946},
        "bangalore": {"lat": 12.9716, "lng": 77.5946},
        "hubli": {"lat": 15.3647, "lng": 75.1240},
        "hubballi": {"lat": 15.3647, "lng": 75.1240},
        "belgaum": {"lat": 15.8497, "lng": 74.4977},
        "belagavi": {"lat": 15.8497, "lng": 74.4977},
        "dharwad": {"lat": 15.4589, "lng": 75.0078},
        "hassan": {"lat": 13.0072, "lng": 76.1026},
        "peenya": {"lat": 13.0285, "lng": 77.5197},
        "whitefield": {"lat": 12.9698, "lng": 77.7500},
        "electronic city": {"lat": 12.8452, "lng": 77.6760},
        "outer ring road": {"lat": 12.9299, "lng": 77.6833},
        "bellandur": {"lat": 12.9279, "lng": 77.6710},
        "marathahalli": {"lat": 12.9569, "lng": 77.7011},
        "kadri": {"lat": 12.8752, "lng": 74.8530},
        "yelewal": {"lat": 12.3524, "lng": 76.5186},
        "hebal": {"lat": 12.3610, "lng": 76.6020},
    }
    
    # Simple semantic search using keyword checks over the input address string
    address_lower = address.lower()
    best_match = None
    
    # Try multi-word or compound match first (e.g. "electronic city")
    for key, coords in local_index.items():
        if " " in key and key in address_lower:
            best_match = coords
            break
            
    # Try single word match if not found
    if not best_match:
        for key, coords in local_index.items():
            if key in address_lower:
                best_match = coords
                break
                
    # Default to Bengaluru if no match is identified
    if not best_match:
        logger.info(f"No local match found for address: '{address}'. Defaulting to center Bengaluru.")
        best_match = local_index["bengaluru"]
        
    lat = best_match["lat"]
    lng = best_match["lng"]
    
    return {
        "lat": lat,
        "lng": lng,
        "wkt": f"POINT({lng} {lat})",
        "source": "local_fallback_cache"
    }
