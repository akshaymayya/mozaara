from sqlalchemy import Column, String, Integer, Numeric, Boolean, Date, DateTime, ForeignKey, text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from packages.shared.database import Base

class Tenant(Base):
    __tablename__ = "tenants"

    tenant_id = Column(String(100), primary_key=True)
    name = Column(String(255), nullable=False)
    subdomain = Column(String(100), unique=True, nullable=False)
    branding_config = Column(JSONB, server_default='{"theme": "dark", "logo_url": null}')
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)

class Property(Base):
    __tablename__ = "properties"

    property_id = Column(String, primary_key=True)
    tenant_id = Column(String(100), ForeignKey("tenants.tenant_id"), default="global")
    is_global = Column(Boolean, default=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    address = Column(String, nullable=False)
    city = Column(String(100), nullable=False)
    micro_market = Column(String(100), nullable=False)
    coordinates = Column(String, nullable=False) # Stored via geometry operations
    type = Column(String(100), nullable=False)
    sub_type = Column(String(100))
    grade = Column(String(10), nullable=False)
    total_area_sqft = Column(Integer, nullable=False)
    land_area_acres = Column(Numeric(10, 2))
    built_up_area_sqft = Column(Integer)
    age_years = Column(Integer)
    owner_name = Column(String(255))
    owner_type = Column(String(100))
    rera_number = Column(String(100))
    oc_status = Column(String(50), default="Pending")
    cc_status = Column(String(50), default="Pending")
    title_clarity_score = Column(Numeric(3, 1))
    flood_zone = Column(String(50), default="Low")
    earthquake_zone = Column(String(50), default="Zone III")
    fsi_allowed = Column(Numeric(4, 2))
    fsi_used = Column(Numeric(4, 2))
    zone_classification = Column(String(100))
    images = Column(JSONB, server_default="[]")
    documents = Column(JSONB, server_default="[]")
    status = Column(String(50), default="draft")
    created_by = Column(String(100))
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    last_updated = Column(DateTime(timezone=True), default=datetime.utcnow)

    # Relationships
    financials = relationship("FinancialMetrics", uselist=False, back_populates="property")
    warehouse = relationship("Warehouse", uselist=False, back_populates="property")

class FinancialMetrics(Base):
    __tablename__ = "financial_metrics"

    property_id = Column(String, ForeignKey("properties.property_id", ondelete="CASCADE"), primary_key=True)
    market_value_cr = Column(Numeric(10, 2), nullable=False)
    circle_rate_per_sqft = Column(Numeric(10, 2))
    last_sale_price_cr = Column(Numeric(10, 2))
    last_sale_date = Column(Date)
    monthly_rent_inr = Column(Numeric(15, 2), nullable=False)
    annual_rent_inr = Column(Numeric(15, 2), nullable=False)
    annual_expenses_inr = Column(Numeric(15, 2), nullable=False)
    gross_yield_pct = Column(Numeric(5, 2), nullable=False)
    net_yield_pct = Column(Numeric(5, 2), nullable=False)
    cap_rate_pct = Column(Numeric(5, 2), nullable=False)
    cash_on_cash_pct = Column(Numeric(5, 2))
    irr_5yr_pct = Column(Numeric(5, 2))
    irr_10yr_pct = Column(Numeric(5, 2))
    payback_period_years = Column(Numeric(5, 2))
    price_appreciation_3yr_pct = Column(Numeric(5, 2))
    best_loan_bank = Column(String(100))
    best_loan_rate_pct = Column(Numeric(5, 2))
    best_ltv_pct = Column(Numeric(5, 2))
    after_tax_yield_individual_pct = Column(Numeric(5, 2))
    after_tax_yield_pvt_ltd_pct = Column(Numeric(5, 2))
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    # Back relationship
    property = relationship("Property", back_populates="financials")

class Reit(Base):
    __tablename__ = "reits"

    reit_id = Column(String, primary_key=True)
    name = Column(String(255), nullable=False)
    nse_ticker = Column(String(50), unique=True, nullable=False)
    bse_code = Column(String(50), nullable=False)
    price_live = Column(Numeric(10, 2), nullable=False)
    price_52w_high = Column(Numeric(10, 2))
    price_52w_low = Column(Numeric(10, 2))
    nav_per_unit = Column(Numeric(10, 2), nullable=False)
    premium_discount_pct = Column(Numeric(5, 2), nullable=False)
    distribution_yield_pct = Column(Numeric(5, 2), nullable=False)
    dpu_q1 = Column(Numeric(10, 2))
    dpu_q2 = Column(Numeric(10, 2))
    dpu_q3 = Column(Numeric(10, 2))
    dpu_q4 = Column(Numeric(10, 2))
    dpu_trailing_12m = Column(Numeric(10, 2), nullable=False)
    total_aum_cr = Column(Numeric(10, 2))
    total_gla_msf = Column(Numeric(10, 2))
    number_of_properties = Column(Integer)
    occupancy_pct = Column(Numeric(5, 2))
    walb_years = Column(Numeric(5, 2))
    debt_to_asset_pct = Column(Numeric(5, 2))
    cost_of_debt_pct = Column(Numeric(5, 2))
    dscr = Column(Numeric(5, 2))
    top_tenant_1_name = Column(String(100))
    top_tenant_1_pct = Column(Numeric(5, 2))
    promoter_holding_pct = Column(Numeric(5, 2))
    fii_holding_pct = Column(Numeric(5, 2))
    sector_office_pct = Column(Numeric(5, 2), default=0.00)
    sector_retail_pct = Column(Numeric(5, 2), default=0.00)
    sector_hospitality_pct = Column(Numeric(5, 2), default=0.00)
    cities = Column(JSONB, server_default="[]")
    last_price_update = Column(DateTime(timezone=True), default=datetime.utcnow)
    last_fundamentals_update = Column(DateTime(timezone=True), default=datetime.utcnow)

class Warehouse(Base):
    __tablename__ = "warehouses"

    warehouse_id = Column(String, primary_key=True)
    property_id = Column(String, ForeignKey("properties.property_id", ondelete="CASCADE"))
    available_area_sqft = Column(Integer, nullable=False)
    clear_height_m = Column(Numeric(5, 2))
    floor_load_capacity_mt = Column(Numeric(5, 2))
    loading_docks_count = Column(Integer)
    has_cold_storage = Column(Boolean, default=False)
    cold_storage_temp_range = Column(String(50))
    cold_storage_capacity_mt = Column(Numeric(10, 2))
    power_load_kva = Column(Numeric(10, 2))
    fire_noc_status = Column(String(50), default="Pending")
    fssai_license_number = Column(String(100))
    connectivity_score = Column(Numeric(5, 2))
    owner_contact = Column(String)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    # Back relationship
    property = relationship("Property", back_populates="warehouse")

class NewsletterArticle(Base):
    __tablename__ = "newsletter_articles"

    article_id = Column(String, primary_key=True)
    title = Column(String(500), nullable=False)
    slug = Column(String(255), unique=True, nullable=False)
    subtitle = Column(String(500))
    hero_image_url = Column(String)
    content_markdown = Column(String, nullable=False)
    category = Column(String(100), nullable=False)
    city_tags = Column(JSONB, server_default="[]")
    reit_tags = Column(JSONB, server_default="[]")
    access_tier = Column(String(50), default="free")
    author = Column(String(100), default="RE Intelligence Team")
    status = Column(String(50), default="draft")
    published_at = Column(DateTime(timezone=True))
    email_sent = Column(Boolean, default=False)
    email_sent_at = Column(DateTime(timezone=True))
    email_open_rate = Column(Numeric(5, 2), default=0.00)
    email_click_rate = Column(Numeric(5, 2), default=0.00)
    seo_title = Column(String(255))
    seo_description = Column(String)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)

class InfraAlert(Base):
    __tablename__ = "infra_alerts"

    alert_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    description = Column(String, nullable=False)
    city = Column(String(100), nullable=False)
    coordinates = Column(String, nullable=False) # Geometry spatial coordinates
    radius_km = Column(Numeric(5, 2), nullable=False)
    infra_type = Column(String(100), nullable=False)
    impact_level = Column(String(50), default="Medium")
    source_url = Column(String)
    publish_to_website = Column(Boolean, default=True)
    publish_to_newsletter = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True)
    tenant_id = Column(String(100), ForeignKey("tenants.tenant_id"), default="global")
    email = Column(String(255), unique=True, nullable=False)
    phone = Column(String(255))
    name = Column(String(255))
    city = Column(String(100))
    is_nri = Column(Boolean, default=False)
    nri_country = Column(String(100))
    plan = Column(String(50), default="free")
    plan_start_date = Column(Date)
    plan_end_date = Column(Date)
    payment_status = Column(String(50), default="inactive")
    razorpay_customer_id = Column(String(100))
    newsletter_subscribed = Column(Boolean, default=True)
    newsletter_frequency = Column(String(50), default="weekly")
    watched_properties = Column(JSONB, server_default="[]")
    watched_cities = Column(JSONB, server_default="[]")
    role = Column(String(50), default="user")
    kyc_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    last_login = Column(DateTime(timezone=True), default=datetime.utcnow)

class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    chunk_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    property_id = Column(String, ForeignKey("properties.property_id", ondelete="CASCADE"))
    document_name = Column(String(255), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    content = Column(String, nullable=False)
    embedding = Column(String) # Handled by raw SQL queries to map pgvector embedding types
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

class SecurityAuditLog(Base):
    __tablename__ = "security_audit_logs"

    log_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    actor_id = Column(String(100), nullable=False)
    actor_email = Column(String(255), nullable=False)
    action = Column(String(100), nullable=False)
    ip_address = Column(String(45), nullable=False)
    user_agent = Column(String)
    payload = Column(JSONB)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
