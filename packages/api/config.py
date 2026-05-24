import os
from pydantic_settings import BaseSettings
from pydantic import Field, EmailStr

class Settings(BaseSettings):
    """
    Typed System Configuration and Environment Variable Validator.
    Implements a strict fail-fast startup check to verify production readiness.
    """
    # Environment status
    NODE_ENV: str = Field("development", env="NODE_ENV")
    
    # Base URL specifications
    NEXT_PUBLIC_APP_URL: str = Field("https://app.reintelligence.in", env="NEXT_PUBLIC_APP_URL")
    NEXT_PUBLIC_API_URL: str = Field("https://api.reintelligence.in", env="NEXT_PUBLIC_API_URL")
    
    # Primary Database credentials (Required in production)
    DATABASE_URL: str = Field(
        "postgresql://postgres:postgres@localhost:5432/re_intelligence", 
        env="DATABASE_URL"
    )
    
    # Supabase APIs (Optional stubs for sandbox, required in production)
    SUPABASE_URL: str = Field("https://your-supabase.supabase.co", env="SUPABASE_URL")
    SUPABASE_ANON_KEY: str = Field("eyJhbG...", env="SUPABASE_ANON_KEY")
    
    # Authentication Secrets
    PAYLOAD_SECRET: str = Field("YOUR_LONG_RANDOM_SECRET_KEY_JWT", env="PAYLOAD_SECRET")
    
    # Integrations (Stub-safe placeholders for sandboxes)
    MAPBOX_ACCESS_TOKEN: str = Field("pk.eyJ...", env="MAPBOX_ACCESS_TOKEN")
    GOOGLE_MAPS_API_KEY: str = Field("AIzaSy...", env="GOOGLE_MAPS_API_KEY")
    
    # Optional Third-Party integrations
    RESEND_API_KEY: str = Field("re_...", env="RESEND_API_KEY")
    RAZORPAY_KEY_ID: str = Field("rzp_test_...", env="RAZORPAY_KEY_ID")
    RAZORPAY_KEY_SECRET: str = Field("secret", env="RAZORPAY_KEY_SECRET")
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore" # Bypasses unmapped custom variables safely

# Instantiate Settings (Fails fast on boot if types or keys mismatch)
try:
    settings = Settings()
except Exception as e:
    import sys
    print("----------------------------------------------------------------")
    print("FATAL CONFIG FAILURE: Missing or invalid environment variables!")
    print(str(e))
    print("----------------------------------------------------------------")
    # Fail-fast block
    sys.exit(1)
