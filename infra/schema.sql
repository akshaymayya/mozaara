-- PostgreSQL Database Schema Setup for RE Intelligence Platform
-- Sourced: Confirms with SOC2 and multi-tenant standards

-- Enable geospatial and semantic vector search extensions
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Multi-Tenant Administration Table
CREATE TABLE IF NOT EXISTS tenants (
    tenant_id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    branding_config JSONB DEFAULT '{"theme": "dark", "logo_url": null}'::jsonb,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Commercial Properties Database Table
CREATE TABLE IF NOT EXISTS properties (
    property_id TEXT PRIMARY KEY,
    tenant_id VARCHAR(100) REFERENCES tenants(tenant_id) DEFAULT 'global',
    is_global BOOLEAN DEFAULT TRUE,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    address TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    micro_market VARCHAR(100) NOT NULL,
    coordinates GEOMETRY(Point, 4326) NOT NULL,
    type VARCHAR(100) NOT NULL, -- 'Office', 'Retail', 'Industrial/Warehouse', 'Land'
    sub_type VARCHAR(100),
    grade VARCHAR(10) NOT NULL, -- 'A', 'A+', 'B', 'B+', 'C'
    total_area_sqft INTEGER NOT NULL,
    land_area_acres NUMERIC(10, 2),
    built_up_area_sqft INTEGER,
    age_years INTEGER,
    owner_name VARCHAR(255),
    owner_type VARCHAR(100), -- 'Private', 'Government', 'REIT', 'Institutional'
    rera_number VARCHAR(100),
    oc_status VARCHAR(50) DEFAULT 'Pending',
    cc_status VARCHAR(50) DEFAULT 'Pending',
    title_clarity_score NUMERIC(3, 1), -- 1 to 10
    flood_zone VARCHAR(50) DEFAULT 'Low', -- 'Low', 'Medium', 'High'
    earthquake_zone VARCHAR(50) DEFAULT 'Zone III',
    fsi_allowed NUMERIC(4, 2),
    fsi_used NUMERIC(4, 2),
    zone_classification VARCHAR(100), -- 'Industrial', 'Commercial', 'Agricultural'
    images JSONB DEFAULT '[]'::jsonb,
    documents JSONB DEFAULT '[]'::jsonb,
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'live', 'archived'
    created_by VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable Row-Level Security on Properties for Tenant Isolation
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- 3. Deal Underwriting & Financial Metrics Table
CREATE TABLE IF NOT EXISTS financial_metrics (
    property_id TEXT PRIMARY KEY REFERENCES properties(property_id) ON DELETE CASCADE,
    market_value_cr NUMERIC(10, 2) NOT NULL,
    circle_rate_per_sqft NUMERIC(10, 2),
    last_sale_price_cr NUMERIC(10, 2),
    last_sale_date DATE,
    monthly_rent_inr NUMERIC(15, 2) NOT NULL,
    annual_rent_inr NUMERIC(15, 2) NOT NULL,
    annual_expenses_inr NUMERIC(15, 2) NOT NULL,
    gross_yield_pct NUMERIC(5, 2) NOT NULL,
    net_yield_pct NUMERIC(5, 2) NOT NULL,
    cap_rate_pct NUMERIC(5, 2) NOT NULL,
    cash_on_cash_pct NUMERIC(5, 2),
    irr_5yr_pct NUMERIC(5, 2),
    irr_10yr_pct NUMERIC(5, 2),
    payback_period_years NUMERIC(5, 2),
    price_appreciation_3yr_pct NUMERIC(5, 2),
    best_loan_bank VARCHAR(100),
    best_loan_rate_pct NUMERIC(5, 2),
    best_ltv_pct NUMERIC(5, 2),
    after_tax_yield_individual_pct NUMERIC(5, 2),
    after_tax_yield_pvt_ltd_pct NUMERIC(5, 2),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. REIT Aggregator Profiles Table
CREATE TABLE IF NOT EXISTS reits (
    reit_id TEXT PRIMARY KEY, -- 'EMBASSY', 'MINDSPACE', 'BIRET', 'NEXUS'
    name VARCHAR(255) NOT NULL,
    nse_ticker VARCHAR(50) UNIQUE NOT NULL,
    bse_code VARCHAR(50) NOT NULL,
    price_live NUMERIC(10, 2) NOT NULL,
    price_52w_high NUMERIC(10, 2),
    price_52w_low NUMERIC(10, 2),
    nav_per_unit NUMERIC(10, 2) NOT NULL,
    premium_discount_pct NUMERIC(5, 2) NOT NULL,
    distribution_yield_pct NUMERIC(5, 2) NOT NULL,
    dpu_q1 NUMERIC(10, 2),
    dpu_q2 NUMERIC(10, 2),
    dpu_q3 NUMERIC(10, 2),
    dpu_q4 NUMERIC(10, 2),
    dpu_trailing_12m NUMERIC(10, 2) NOT NULL,
    total_aum_cr NUMERIC(10, 2),
    total_gla_msf NUMERIC(10, 2),
    number_of_properties INTEGER,
    occupancy_pct NUMERIC(5, 2),
    walb_years NUMERIC(5, 2),
    debt_to_asset_pct NUMERIC(5, 2),
    cost_of_debt_pct NUMERIC(5, 2),
    dscr NUMERIC(5, 2),
    top_tenant_1_name VARCHAR(100),
    top_tenant_1_pct NUMERIC(5, 2),
    promoter_holding_pct NUMERIC(5, 2),
    fii_holding_pct NUMERIC(5, 2),
    sector_office_pct NUMERIC(5, 2) DEFAULT 0.00,
    sector_retail_pct NUMERIC(5, 2) DEFAULT 0.00,
    sector_hospitality_pct NUMERIC(5, 2) DEFAULT 0.00,
    cities JSONB DEFAULT '[]'::jsonb,
    last_price_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_fundamentals_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Warehouse & Cold Storage Catalog Table
CREATE TABLE IF NOT EXISTS warehouses (
    warehouse_id TEXT PRIMARY KEY,
    property_id TEXT REFERENCES properties(property_id) ON DELETE CASCADE,
    available_area_sqft INTEGER NOT NULL,
    clear_height_m NUMERIC(5, 2),
    floor_load_capacity_mt NUMERIC(5, 2),
    loading_docks_count INTEGER,
    has_cold_storage BOOLEAN DEFAULT FALSE,
    cold_storage_temp_range VARCHAR(50),
    cold_storage_capacity_mt NUMERIC(10, 2),
    power_load_kva NUMERIC(10, 2),
    fire_noc_status VARCHAR(50) DEFAULT 'Pending',
    fssai_license_number VARCHAR(100),
    connectivity_score NUMERIC(5, 2),
    owner_contact TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Rich Newsletter System Table
CREATE TABLE IF NOT EXISTS newsletter_articles (
    article_id TEXT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    subtitle VARCHAR(500),
    hero_image_url TEXT,
    content_markdown TEXT NOT NULL,
    category VARCHAR(100) NOT NULL, -- 'REIT Update', 'Market Report', 'Infra Alert', 'City Focus'
    city_tags JSONB DEFAULT '[]'::jsonb,
    reit_tags JSONB DEFAULT '[]'::jsonb,
    access_tier VARCHAR(50) DEFAULT 'free', -- 'free', 'paid'
    author VARCHAR(100) DEFAULT 'RE Intelligence Team',
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'scheduled', 'published'
    published_at TIMESTAMP WITH TIME ZONE,
    email_sent BOOLEAN DEFAULT FALSE,
    email_sent_at TIMESTAMP WITH TIME ZONE,
    email_open_rate NUMERIC(5, 2) DEFAULT 0.00,
    email_click_rate NUMERIC(5, 2) DEFAULT 0.00,
    seo_title VARCHAR(255),
    seo_description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. PM Gati Shakti Infrastructure Proximity Alerts
CREATE TABLE IF NOT EXISTS infra_alerts (
    alert_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    coordinates GEOMETRY(Point, 4326) NOT NULL,
    radius_km NUMERIC(5, 2) NOT NULL,
    infra_type VARCHAR(100) NOT NULL, -- 'highway', 'metro', 'port', 'industrial'
    impact_level VARCHAR(50) DEFAULT 'Medium', -- 'Low', 'Medium', 'High'
    source_url TEXT,
    publish_to_website BOOLEAN DEFAULT TRUE,
    publish_to_newsletter BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Users & Subscription Management Table
CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY, -- Clerk User ID
    tenant_id VARCHAR(100) REFERENCES tenants(tenant_id) DEFAULT 'global',
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(255),
    name VARCHAR(255),
    city VARCHAR(100),
    is_nri BOOLEAN DEFAULT FALSE,
    nri_country VARCHAR(100),
    plan VARCHAR(50) DEFAULT 'free', -- 'free', 'investor_basic', 'investor_pro', 'broker', 'developer'
    plan_start_date DATE,
    plan_end_date DATE,
    payment_status VARCHAR(50) DEFAULT 'inactive',
    razorpay_customer_id VARCHAR(100),
    newsletter_subscribed BOOLEAN DEFAULT TRUE,
    newsletter_frequency VARCHAR(50) DEFAULT 'weekly',
    watched_properties JSONB DEFAULT '[]'::jsonb,
    watched_cities JSONB DEFAULT '[]'::jsonb,
    role VARCHAR(50) DEFAULT 'user', -- 'user', 'editor', 'admin', 'super_admin'
    kyc_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS on User Data
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 9. Semantic Vector Document Search Chunks (pgvector)
CREATE TABLE IF NOT EXISTS document_chunks (
    chunk_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    property_id TEXT REFERENCES properties(property_id) ON DELETE CASCADE,
    document_name VARCHAR(255) NOT NULL,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    embedding VECTOR(1536), -- Match text-embedding-3-small
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. Immutable Security & Transaction Audit Trail Table
CREATE TABLE IF NOT EXISTS security_audit_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id VARCHAR(100) NOT NULL,
    actor_email VARCHAR(255) NOT NULL,
    action VARCHAR(100) NOT NULL, -- 'PROPERTY_CREATE', 'FINANCIAL_OVERRIDE', 'ROLE_UPGRADE'
    ip_address VARCHAR(45) NOT NULL,
    user_agent TEXT,
    payload JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Apply Immutable Denials (Write-Only Strict Protection)
CREATE RULE protect_audit_logs_delete AS ON DELETE TO security_audit_logs DO INSTEAD NOTHING;
CREATE RULE protect_audit_logs_update AS ON UPDATE TO security_audit_logs DO INSTEAD NOTHING;


-- ====================================================================
-- INDEXING CONFIGURATIONS
-- ====================================================================

-- Spatial indexing using GIST
CREATE INDEX IF NOT EXISTS idx_properties_coords ON properties USING GIST(coordinates);
CREATE INDEX IF NOT EXISTS idx_infra_alerts_coords ON infra_alerts USING GIST(coordinates);

-- HNSW Vector searching optimization forpgvector
CREATE INDEX IF NOT EXISTS idx_document_chunks_embedding 
ON document_chunks USING hnsw (embedding vector_cosine_ops);

-- B-Tree queries for standard filtering operations
CREATE INDEX IF NOT EXISTS idx_properties_city_market ON properties(city, micro_market);
CREATE INDEX IF NOT EXISTS idx_properties_type_grade ON properties(type, grade);
CREATE INDEX IF NOT EXISTS idx_properties_tenant_global ON properties(tenant_id, is_global);
CREATE INDEX IF NOT EXISTS idx_newsletter_slug ON newsletter_articles(slug);


-- ====================================================================
-- MATERIALIZED VIEWS & PRECOMPUTATIONS
-- ====================================================================

-- Aggregated yield statistics computed at the micro-market level
CREATE MATERIALIZED VIEW IF NOT EXISTS mv_city_yield_metrics AS
SELECT 
    p.city,
    p.micro_market,
    AVG(fm.gross_yield_pct) AS avg_gross_yield,
    AVG(fm.net_yield_pct) AS avg_net_yield,
    AVG(fm.cap_rate_pct) AS avg_cap_rate,
    COUNT(p.property_id) AS total_assets,
    NOW() AS last_compiled_at
FROM properties p
JOIN financial_metrics fm ON p.property_id = fm.property_id
WHERE p.status = 'live'
GROUP BY p.city, p.micro_market;

-- Fast concurrent index on Materialized View
CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_city_yield_metrics_key ON mv_city_yield_metrics(city, micro_market);


-- ====================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- Property multi-tenant isolation policy
CREATE POLICY tenant_isolation_policy ON properties
    FOR ALL
    USING (
        is_global = TRUE 
        OR tenant_id = current_setting('app.current_tenant_id', true)
    );

-- User details isolation policy
CREATE POLICY user_isolation_policy ON users
    FOR ALL
    USING (
        user_id = current_setting('app.current_user_id', true)
        OR role = 'super_admin'
    );
