# 🏢 RE Intelligence Platform
## Production-Grade ERP Document — v2.0
### Merged & Updated | Confidential | May 2025

---

> **Purpose:** This is the single source of truth for building the Real Estate Intelligence Platform. Every AI agent, developer, and system must follow this document exactly. It defines architecture, modules, data, APIs, security, CMS strategy, and dual-view structure.

---

## TABLE OF CONTENTS

1. [Product Vision & Definition](#1-product-vision--definition)
2. [Dual-View Architecture](#2-dual-view-architecture)
3. [CMS / Admin Dashboard Specification](#3-cms--admin-dashboard-specification)
4. [Public Website Specification](#4-public-website-specification)
5. [ERP System Modules](#5-erp-system-modules)
6. [Complete Data Fields Master List](#6-complete-data-fields-master-list)
7. [Real Government & Public APIs](#7-real-government--public-apis)
8. [Data Schema](#8-data-schema)
9. [Technical Architecture](#9-technical-architecture)
10. [Security Standards](#10-security-standards)
11. [Revenue Model](#11-revenue-model)
12. [Legal & Compliance](#12-legal--compliance)
13. [Implementation Roadmap](#13-implementation-roadmap)
14. [AI Agent Build Instructions](#14-ai-agent-build-instructions)
15. [Glossary](#15-glossary)

---

## 1. PRODUCT VISION & DEFINITION

### 1.1 One-Line Definition

> A **Bloomberg Terminal for Indian Commercial Real Estate** — where any user types a property address, REIT name, or city and instantly receives every financial, legal, locational, risk, and infrastructure data point in one unified, professional interface — sourced from real government APIs and structured data pipelines.

### 1.2 Core Problem Statements

| # | Problem | Who Suffers |
|---|---|---|
| 1 | REIT data scattered across NSE, BSE, SEBI, annual reports | Retail & HNI investors |
| 2 | Commercial property prices vary broker-to-broker with no standard | Every investor & developer |
| 3 | No platform compares rental yields across Tier-2 cities | Investors, NRIs |
| 4 | Warehouse/cold storage availability is phone-call based | Logistics businesses |
| 5 | Banks manually underwrite commercial property loans — no AVM tool | Banks, NBFCs |
| 6 | NRIs have zero transparent data source for Indian commercial RE | 32 million NRIs |
| 7 | PM Gati Shakti infrastructure data not investor-readable | Developers, investors |
| 8 | No real estate equivalent of Screener.in or Trendlyne | All market participants |

### 1.3 What We Provide

- Single search → complete property intelligence report
- Live REIT data from NSE + SEBI filings
- Rental yield comparison across cities and asset types
- Warehouse discovery map with real logistics data
- Financial tools: yield calculator, deal underwriter, tax optimizer
- Risk scores using 50+ data points per property
- Infrastructure alerts from PM Gati Shakti public data
- Newsletter engine with AI-summarized government & market news
- Professional CMS for team to manage all platform content

### 1.4 User Segments & Pricing

| User Type | Core Need | Monthly Price |
|---|---|---|
| Retail REIT Investors | REIT comparison, yield, risk, tax clarity | ₹299–999 |
| HNI / NRI Investors | Commercial property intelligence, deal analysis | ₹999–4,999 |
| Real Estate Brokers | Market data, comparable transactions, client reports | ₹2,999–9,999 |
| Developers | Demand data, competitor pricing, land analytics | ₹10,000–50,000 |
| Banks / NBFCs | Property valuation for loan underwriting (AVM) | ₹5L–1Cr/year |
| REIT Fund Managers | Portfolio analytics, benchmarking | ₹10L–2Cr/year |
| Logistics Businesses | Warehouse finder, cold storage map | ₹5,000–25,000 |

---

## 2. DUAL-VIEW ARCHITECTURE

### 2.1 Overview — Two Completely Separate Systems

This platform operates as **two independent applications** that share one database:

```
┌─────────────────────────────────────────────────────────┐
│                    SHARED DATABASE                       │
│              (PostgreSQL + PostGIS on Supabase)          │
│    Properties | REITs | Articles | Users | Analytics     │
└────────────────────┬────────────────────────────────────┘
                     │
          ┌──────────┴──────────┐
          │                     │
┌─────────▼──────────┐ ┌───────▼────────────┐
│   ADMIN CMS        │ │  PUBLIC WEBSITE    │
│   (View 1)         │ │   (View 2)         │
│                    │ │                    │
│  cms.yourdomain.in │ │  yourdomain.in     │
│                    │ │                    │
│  - ONLY YOU &      │ │  - All customers   │
│    YOUR TEAM       │ │  - Paid users      │
│  - Password        │ │  - Free visitors   │
│    protected       │ │  - No CMS access   │
│  - Upload all      │ │  - Reads data from │
│    content here    │ │    database only   │
│  - Control what    │ │                    │
│    users see       │ │                    │
└────────────────────┘ └────────────────────┘
```

### 2.2 Key Principle

> **The admin CMS controls everything on the public website. But the public website has ZERO knowledge of the CMS. There are no CMS-related buttons, links, or references anywhere on the public website. A customer will never find or access the admin panel.**

### 2.3 Hosting Separation Strategy

#### Option A — Recommended: Separate Subdomain (Simplest & Best)

```
Public Website:    app.reintelligence.in    → Vercel (public)
Admin CMS:         cms.reintelligence.in    → Vercel (private, IP-restricted)
Backend API:       api.reintelligence.in    → Railway (private)
Database:          Supabase (private)
```

**Why this is best:**
- Single codebase (monorepo), two deployments
- Same database, different access rules
- CMS subdomain blocked by Cloudflare to non-team IPs
- Zero performance cost — Vercel handles both

#### Option B — Separate Repository & Deployment

```
Repo 1: re-intelligence-website   → deploys to app.reintelligence.in
Repo 2: re-intelligence-cms       → deploys to cms.reintelligence.in
Shared: re-intelligence-api       → single backend both use
```

**Use this if** the team grows and you want separate deployment pipelines.

#### Option C — Use a Dedicated CMS Tool (Fastest to Launch)

Instead of building the admin from scratch, use an existing headless CMS:

| CMS Tool | Best For | Cost | Why Suitable |
|---|---|---|---|
| **Payload CMS** | Full custom admin — recommended | Free (self-host) | Built-in auth, media upload, custom fields, REST + GraphQL API |
| **Directus** | Non-technical team members | Free (self-host) | Excel-like interface, easy for non-devs |
| **Sanity.io** | Rich content (newsletter articles) | Free tier | Best for image-heavy content management |
| **Strapi** | Developers who want full control | Free (self-host) | Highly customizable, REST API |

> **Recommendation for your case: Payload CMS** — It gives you a professional admin dashboard out of the box, self-hosted so completely private, and connects directly to your PostgreSQL database.

### 2.4 Access Control Between Views

```
PUBLIC WEBSITE (app.reintelligence.in):
  - No login required for basic views
  - Subscription login for paid features
  - Zero reference to CMS or admin panel
  - Reads from database via public API endpoints only

ADMIN CMS (cms.reintelligence.in):
  - Requires team login (email + password + MFA)
  - Cloudflare Access rule: only whitelisted IPs or team Google accounts
  - Writes to database via admin API endpoints (separate route prefix /admin/*)
  - Admin API endpoints are 403 Forbidden to all non-admin tokens
  - Never linked from public website — not even in source code comments
```

---

## 3. CMS / ADMIN DASHBOARD SPECIFICATION

### 3.1 What the CMS Must Do

The admin CMS is where **you and your team manage every piece of content and data** that appears on the public website. Think of it as your backstage control room.

### 3.2 CMS Sections & Features

#### Section A — Newsletter Management
This is the most critical CMS section. You will use this to write and publish your weekly newsletter.

```
Features:
├── Create New Article / Edition
│   ├── Title
│   ├── Subtitle / Tagline
│   ├── Hero Image Upload (drag-and-drop)
│   ├── Rich Text Editor (Markdown + WYSIWYG)
│   ├── Category Tag (REIT Update / Market Report / Infra Alert / City Focus)
│   ├── City Tag (Mangalore / Bengaluru / Chennai / Pan-India)
│   ├── Target Audience (Free / Paid Investor / Broker / All)
│   ├── Publish Status (Draft / Scheduled / Published)
│   ├── Schedule Date & Time
│   └── SEO Meta (title, description, OG image)
│
├── Newsletter Editions List
│   ├── All editions with status
│   ├── Open rate, click rate (after send)
│   └── Quick edit / duplicate
│
├── Email Send Manager
│   ├── Select edition to send
│   ├── Select audience segment
│   ├── Preview email before send
│   ├── Send now / Schedule
│   └── Sent history with analytics
```

#### Section B — Property Data Management
Upload and manage all commercial property data shown on the public website.

```
Features:
├── Add New Property
│   ├── Basic Info (name, address, type, grade)
│   ├── Financial Data (rent, yield, cap rate, market value)
│   ├── Location Data (coordinates, distances)
│   ├── Legal Data (RERA, OC, encumbrance)
│   ├── Images (multiple upload, drag to reorder)
│   ├── Documents (floor plans, certificates as PDF)
│   ├── Risk Score (manual override or auto-calculated)
│   └── Publish Status (Draft / Live / Archived)
│
├── Property List
│   ├── Filter by city, type, status
│   ├── Bulk update (e.g., update all Mangalore rents)
│   ├── Quick edit mode
│   └── Export to CSV
│
├── Bulk Import
│   ├── Upload CSV template
│   ├── Map columns to fields
│   └── Validation before import
```

#### Section C — REIT Data Management
Manage REIT data that supplements auto-fetched NSE/SEBI data.

```
Features:
├── REIT Profiles
│   ├── Add/edit REIT description and analysis
│   ├── Upload REIT-specific images and logos
│   ├── Manual data override (when API fails)
│   └── Add analyst notes (shown to Pro users)
│
├── REIT News & Updates
│   ├── Link news articles to specific REITs
│   └── Upload distribution announcements
```

#### Section D — Market Reports & Research

```
Features:
├── Upload Research Reports
│   ├── PDF upload
│   ├── Set access tier (Free / Paid / Enterprise)
│   ├── Pricing (if sold individually)
│   └── City/sector tags
│
├── Market Data Manual Entry
│   ├── Rental rate tables by city
│   ├── Vacancy rate updates
│   └── Market trend notes
```

#### Section E — Infrastructure Alerts Manager

```
Features:
├── Create Infrastructure Alert
│   ├── Alert title and description
│   ├── Affected city / area (with map pin)
│   ├── Affected property radius (km)
│   ├── Infrastructure type (highway / port / metro / SEZ)
│   ├── Impact level (High / Medium / Low)
│   ├── Source URL (government announcement link)
│   └── Publish to: website / newsletter / both
│
└── Active Alerts List
    ├── Edit / Archive alerts
    └── Linked properties affected
```

#### Section F — User & Subscription Management

```
Features:
├── User List
│   ├── View all registered users
│   ├── Filter by plan, city, signup date
│   ├── Manual plan upgrade / downgrade
│   └── Block / suspend account
│
├── Subscription Overview
│   ├── Active subscriptions count by plan
│   ├── Monthly recurring revenue (MRR) widget
│   ├── Churn rate
│   └── Failed payment list
│
└── NRI User Segment
    ├── NRI-specific users view
    └── Country distribution map
```

#### Section G — Website Content Control

```
Features:
├── Homepage Content
│   ├── Hero banner text and image
│   ├── Featured properties (select from database)
│   ├── Featured REIT of the week
│   └── Announcement bar (on/off toggle)
│
├── City Pages
│   ├── Enable / disable city (e.g., add Chennai when ready)
│   ├── City description and hero image
│   └── Featured properties per city
│
├── SEO Manager
│   ├── Meta titles and descriptions per page
│   ├── Schema markup settings
│   └── Sitemap regeneration trigger
│
└── Media Library
    ├── All uploaded images in one place
    ├── Search and filter
    └── Image optimization on upload (auto WebP conversion)
```

#### Section H — Analytics Dashboard (Internal)

```
Features:
├── Platform Analytics
│   ├── Daily active users
│   ├── Most searched properties / cities
│   ├── Most viewed REIT pages
│   ├── Search terms that returned no results → tells you what data to add next
│   └── Subscription funnel (visitor → signup → paid)
│
├── Newsletter Analytics
│   ├── Open rate by edition
│   ├── Click rate
│   ├── Unsubscribe rate
│   └── Top-performing content
│
└── Revenue Dashboard
    ├── MRR trend
    ├── New vs churned subscribers
    └── Revenue by plan type
```

### 3.3 CMS Tech Recommendation — Payload CMS

```
Why Payload CMS for your use case:

✓ Self-hosted → completely private, your server, your data
✓ Built-in admin UI → professional dashboard out of the box
✓ Rich text editor → write newsletter articles with images
✓ Media management → upload and manage property images
✓ Role-based access → you (super admin) vs team members (editor)
✓ REST + GraphQL API → public website reads data from this API
✓ TypeScript native → type-safe, integrates with Next.js perfectly
✓ Free → no monthly SaaS fees, just hosting cost (~₹500/month)
✓ PostgreSQL support → same database as rest of platform

Setup:
  - Admin URL: cms.reintelligence.in
  - Runs on: Railway (Node.js service)
  - Database: Same Supabase PostgreSQL
  - Media: Cloudflare R2 (free 10GB) or AWS S3
```

### 3.4 CMS User Roles

| Role | Who | What They Can Do |
|---|---|---|
| `super_admin` | Founder only | Everything + user management + billing + delete |
| `admin` | CTO / tech lead | Everything except billing |
| `editor` | Content team | Create/edit articles, upload images, manage newsletter |
| `data_entry` | Data analysts | Add/edit property data, no publishing rights |
| `viewer` | Investor / CA advisers | Read-only access to internal analytics |

---

## 4. PUBLIC WEBSITE SPECIFICATION

### 4.1 Pages & Routes

```
Public Website — app.reintelligence.in

/                          → Homepage
/search                    → Property & REIT search
/property/[id]             → Full property intelligence report
/reit                      → All REITs overview
/reit/[ticker]             → Individual REIT deep dive
/warehouse                 → Warehouse & cold storage finder
/cities                    → City index
/cities/[city-slug]        → City-specific market report
/infrastructure            → Infrastructure alert map
/newsletter                → Newsletter archive (free editions)
/newsletter/[slug]         → Individual newsletter edition
/compare                   → Side-by-side property / REIT comparison
/tools/yield-calculator    → Standalone yield calculator (free)
/tools/deal-underwriter    → Deal analysis tool (paid)
/tools/tax-optimizer       → Tax planning tool (paid)
/pricing                   → Subscription plans
/login                     → User authentication
/signup                    → Registration
/dashboard                 → User portfolio dashboard (post-login)
/dashboard/portfolio       → Personal holdings tracker
/dashboard/alerts          → Custom property / REIT alerts
/api-access                → Enterprise API documentation
/about                     → About page
/contact                   → Contact form
```

### 4.2 Public Website Rules

```
ABSOLUTE RULES for public website build:

1. ZERO reference to CMS or admin panel — not in code, not in comments, not in UI
2. ZERO admin routes — /admin, /cms, /dashboard/admin must return 404
3. ALL data comes from read-only API endpoints (/api/v1/*)
4. NO direct database connection from frontend — always through API
5. Authentication handled by Clerk or Supabase Auth — NOT custom-built
6. Subscription check on EVERY paid feature before rendering
7. Graceful degradation — if API fails, show cached data with timestamp
8. All pages server-side rendered (Next.js SSR) for SEO
```

### 4.3 Public Website Feature Tiers

```
FREE (no login):
  - REIT ticker bar (live prices)
  - Basic property summary (name, type, area, location)
  - 3 property searches per month
  - Newsletter archive (last 3 editions)
  - Yield calculator (basic version)
  - City overview pages

INVESTOR BASIC (₹299/month):
  - Full REIT intelligence (all metrics, history, comparison)
  - Unlimited property search
  - Full newsletter access
  - Portfolio tracker (up to 5 assets)
  - Infrastructure alerts for 2 cities

INVESTOR PRO (₹999/month):
  - Everything in Basic
  - Deal underwriter tool
  - Tax optimizer
  - PDF report export
  - Portfolio tracker (unlimited)
  - Infrastructure alerts (all cities)
  - Risk score details
  - Email alerts

BROKER (₹2,999/month):
  - Everything in Pro
  - Market comparables data
  - Rental transaction history
  - Client-ready PDF reports (branded)
  - Bulk property data export
  - API access (limited)

ENTERPRISE (custom):
  - Full API access
  - AVM integration
  - Custom data feeds
  - White-label dashboard
  - SLA guarantee
```

---

## 5. ERP SYSTEM MODULES

### Module 1 — REIT Intelligence Engine
**Priority: CRITICAL — Build First**

Data sourced from: NSE Public API, SEBI filings, company annual reports

Features:
- Live REIT unit price and 52-week range
- NAV per unit and premium/discount to NAV
- Distribution yield (trailing 12 months)
- Quarterly distribution history (chart)
- WALB — Weighted Average Lease Balance
- Portfolio occupancy rate
- Total AUM and GLA
- Top 10 tenants with revenue contribution %
- Debt-to-asset ratio and DSCR
- Sector and geography breakdown (pie chart)
- Promoter and FII holding %
- REIT vs REIT comparison tool
- Yield vs FD vs G-Sec vs Nifty comparison
- SEBI filing alerts (quarterly results, NAV updates)
- AI-generated plain-language summary of latest REIT results

**REITs to track (all 4 listed in India):**
- Embassy Office Parks REIT (NSE: EMBASSY)
- Mindspace Business Parks REIT (NSE: MINDSPACE)
- Brookfield India REIT (NSE: BIRET)
- Nexus Select Trust REIT (NSE: NEXUS)

---

### Module 2 — Commercial Property Database
**Priority: CRITICAL — Build First**

Data sourced from: Manual entry via CMS, RERA portals, Kaveri/Bhoomi (Karnataka), broker network

Features:
- Address-based property search with autocomplete
- Coordinate-based lookup (click on map)
- Full property profile page (see Section 6 for all fields)
- RERA registration status and project details
- Ownership records and encumbrance status
- OC/CC (Occupancy/Completion Certificate) status
- Transaction history (last 5 sales with prices and dates)
- Title clarity score (1–10, calculated from legal data)
- Property images gallery (uploaded via CMS)
- Floor plans and documents (uploaded via CMS)
- Comparable properties in the same micro-market
- Circle rate vs market value gap indicator

**Initial data scope:**
- Phase 1: Mangalore commercial properties (manual data, 30–50 properties to start)
- Phase 2: Karnataka expansion (Bengaluru, Mysuru, Hubballi)
- Phase 3: South India (Chennai, Hyderabad, Kochi, Coimbatore)

---

### Module 3 — Financial Analytics Engine
**Priority: CRITICAL — Build First**

All calculations done server-side with transparent formula display.

Tools:
- **Gross Yield Calculator**: `Annual Rent ÷ Market Value × 100`
- **Net Yield Calculator**: `(Annual Rent - Annual Expenses) ÷ Market Value × 100`
- **Cap Rate**: `NOI ÷ Property Value × 100`
- **IRR Calculator**: DCF model, 5-year and 10-year projections
- **Cash-on-Cash Return**: `Annual Cash Income ÷ Total Cash Invested × 100`
- **Equity Multiple**: `Total Return ÷ Equity Invested`
- **After-Tax Yield**: Net yield adjusted for individual/company tax rates
- **Break-Even Occupancy**: `Fixed Costs ÷ Total Potential Rent`
- **DSCR**: `NOI ÷ Annual Debt Service`
- **Deal Underwriter**: Full pro-forma model (purchase price, rent, loan, expenses → IRR, cap rate, payback)
- **EMI Calculator**: Loan amount, rate, tenure → monthly EMI
- **Asset Comparison**: This property vs REIT vs FD vs Gold vs Nifty 50

**Disclaimer on all financial tools:**
> "Calculations are for informational purposes only and do not constitute investment advice. Consult a SEBI-registered adviser before investing."

---

### Module 4 — Location Intelligence & Maps
**Priority: HIGH**

Data sourced from: Google Maps API, PM Gati Shakti Public Portal, ISRO Bhuvan, KIADB

Features:
- Interactive property map (pin-drop navigation)
- Infrastructure proximity scan (port, highway, airport, railway, industrial zone)
- Radius-based development query (show all upcoming projects within X km)
- Industrial zone boundaries overlay
- KIADB zone classification map
- SEZ boundaries
- Flood zone layer (NDMA/Bhuvan data)
- Earthquake risk zone overlay
- Upcoming infrastructure projects layer (PM Gati Shakti)
- Paywalled detailed reports (Pro+ users only)

---

### Module 5 — Warehouse & Cold Storage Finder
**Priority: HIGH — Unique to Mangalore's port context**

Data sourced from: Manual entry via CMS, FSSAI portal, KIADB listings, direct owner outreach

Features:
- Filter by: city, available area, clear height, cold storage (yes/no), FSSAI approval, distance from port/highway
- Map view of available warehouses
- Side-by-side comparison of up to 3 warehouses
- Specification sheet per warehouse (area, height, floor load, docks, power, rent)
- Cold storage temperature range and capacity
- 3PL (Third-Party Logistics) directory linked to warehouse zones
- Connectivity score (highway + port + railway weighted index)
- Contact owner / enquiry form (lead generation monetization)
- FSSAI license verification (linked to FSSAI API)

---

### Module 6 — Risk Scoring Engine
**Priority: HIGH**

Risk score calculated from 8 dimensions, each weighted:

| Dimension | Weight | Data Sources |
|---|---|---|
| Tenant Default Risk | 20% | Tenant credit history, industry health |
| Vacancy Risk | 20% | Micro-market vacancy trend, comparable absorption |
| Liquidity Risk | 15% | Transaction frequency in area, asset type liquidity |
| Natural Disaster Risk | 15% | NDMA flood zones, earthquake zones, ISRO data |
| Regulatory Risk | 10% | RERA compliance status, legal disputes, OC status |
| Market Risk | 10% | Rental trend, capital value trend, supply pipeline |
| Debt Risk | 5% | Encumbrance status, mortgage details |
| Infrastructure Risk | 5% | Road quality, power reliability, connectivity score |

Output: Overall risk score 1–10 (1 = lowest risk) with dimension breakdown and plain-language summary.

---

### Module 7 — Infrastructure Alert System
**Priority: HIGH — Core Differentiator**

Data sourced from: PM Gati Shakti Public Portal, KIADB notifications, PIB (Press Information Bureau), NMPT announcements

Features:
- Monitor PM Gati Shakti for new project announcements
- KIADB industrial zone notifications
- NMPT (New Mangalore Port) expansion announcements
- NHAI highway project updates
- Metro / suburban rail proposals
- SEZ new notifications from Ministry of Commerce
- Alert creation via CMS (team manually adds alerts with government source links)
- Property impact score: "This project is within 5 km of X properties in your watchlist"
- User notification: email alert when infrastructure announced near watched property
- Public infrastructure map (free) vs detailed impact analysis (paid)

---

### Module 8 — Financing Intelligence
**Priority: MEDIUM**

Data sourced from: Bank websites (scraped/manual), RBI data, NBFC rate cards

Features:
- Bank rate comparison for commercial property loans (SBI, Canara, Karnataka Bank, HDFC, ICICI)
- LTV ratio by bank and property type
- EMI simulator with amortization schedule
- NBFC vs bank comparison for specific use cases
- Loan eligibility check (income, property value, LTV)
- REIT loan products (loan against REIT units)
- Interest rate trend chart (linked to RBI repo rate history)

---

### Module 9 — Tax Intelligence
**Priority: MEDIUM**

Data sourced from: Income Tax Act, GST rules, SEBI REIT taxation guidelines

Features:
- After-tax yield calculator (individual vs HUF vs Pvt Ltd vs LLP)
- REIT distribution tax breakdown (interest component / dividend / capital return — each taxed differently)
- GST on commercial rent calculator (18% applicable)
- TDS on rent calculator (10% for rent > ₹2.4L/year)
- LTCG vs STCG calculator for property sale
- LTCG for REIT units (10% after 1 year)
- Depreciation benefit calculator
- Ownership structure optimizer: "Which structure gives you highest after-tax yield?"
- Disclaimer: "Consult your CA for personalized tax advice."

---

### Module 10 — Portfolio Tracker
**Priority: MEDIUM**

Features:
- Add REIT holdings (units × current price = current value)
- Add direct property investments
- Total portfolio value (REIT + direct RE)
- Portfolio yield (weighted average)
- Monthly income tracker (REIT distributions + property rent)
- Lease expiry calendar (alerts 6 months before lease ends)
- Net worth contribution from real estate
- Monthly PDF portfolio report (Pro users)
- Year-over-year portfolio performance

---

### Module 11 — Newsletter & Macro-Trend Engine
**Priority: CRITICAL — First Revenue Driver**

This is the content and marketing engine. Content written via CMS, published to website and email.

Sub-modules:

**11a — Content Creation (CMS-side)**
- Rich text editor for writing weekly newsletter
- Image upload and management
- Template library (REIT Update, Market Report, City Focus, Infra Alert)
- Scheduled publishing
- Draft → Review → Publish workflow
- Multi-language support (English primary, Kannada planned)

**11b — Automated Data Feeds**
- PIB (Press Information Bureau) scraper for government RE announcements
- SEBI circular tracker (REIT-related circulars)
- NSE/BSE corporate action tracker (REIT distributions, AGMs)
- RBI rate decision tracker
- KIADB tender/notification scraper
- NMPT cargo statistics monthly update

**11c — AI Growth Summarizer**
- Claude API integration: feed raw government announcements → get plain-English summary
- Auto-suggest newsletter headlines from current week's data
- MNC hiring tracker: LinkedIn/job board scraping → indicator of commercial RE demand
- City demand trend index: composite of hiring data, infrastructure, rental trend

**11d — Distribution**
- Email newsletter via Resend / Mailchimp API
- Audience segmentation: free users / paid investors / brokers / NRI segment
- Open rate and click tracking
- Unsubscribe management
- Newsletter archive on public website
- SEO-optimized newsletter page (drives organic traffic)

**Pricing for newsletter:**
- Free: Once-monthly market overview
- Paid (₹299/month): Weekly deep-dive newsletter
- Enterprise: Custom city/sector research reports

---

### Module 12 — API & Data Marketplace
**Priority: MEDIUM (Phase 2)**

Features:
- REST API access for enterprise clients
- API documentation (Swagger/OpenAPI spec)
- API key management (generate, rotate, revoke)
- Usage dashboard (calls made, rate limit remaining)
- Webhook subscriptions (get notified on new property data, REIT updates, infrastructure alerts)
- Bulk data export (CSV, JSON, Excel)
- White-label dashboard (embed our platform inside enterprise client's intranet)
- Data licensing agreements (PDF generation)

---

## 6. COMPLETE DATA FIELDS MASTER LIST

### A. Property Identification & Legal

| Field | Source | Type |
|---|---|---|
| RERA Registration Number | Karnataka RERA Portal | Free/Scrape |
| RERA Project Status | Karnataka RERA Portal | Free/Scrape |
| Occupancy Certificate (OC) | BBMP / MCC portal | Free/Scrape |
| Completion Certificate (CC) | Municipal portal | Free/Scrape |
| Land Record / Survey Number | Bhoomi Karnataka | Free/Scrape |
| Property Tax Status | BBMP / MCC | Free/Scrape |
| Encumbrance Certificate | Kaveri Online Services | Free/Scrape |
| Circle Rate | Karnataka IGR / SRO | Free/Scrape |
| Property Owner Name & Type | Land Registry / Bhoomi | Free/Scrape |
| Court Cases / Legal Disputes | eCourts API / NIC | Free/Scrape |
| FSI / FAR Allowed vs Used | Municipal zoning | Manual |
| Zone Classification | Town Planning dept | Manual |
| Title Clarity Score (1–10) | Calculated composite | Calculated |

### B. Financial Metrics

| Field | Formula / Source |
|---|---|
| Gross Rental Yield | Annual Rent ÷ Market Value × 100 |
| Net Rental Yield | (Annual Rent - Expenses) ÷ Market Value × 100 |
| Cap Rate | NOI ÷ Property Value × 100 |
| 5-Year IRR | DCF model with exit cap rate assumption |
| 10-Year IRR | DCF model with 10-year hold period |
| Cash-on-Cash Return | Annual Cash Income ÷ Cash Invested × 100 |
| Equity Multiple | Total Return ÷ Equity Invested |
| After-Tax Yield (Individual) | Net Yield × (1 - 30% tax) |
| After-Tax Yield (Pvt Ltd) | Net Yield × (1 - 25% tax) |
| Break-Even Occupancy | Fixed Costs ÷ Total Potential Rent × 100 |
| DSCR | NOI ÷ Annual Debt Service |
| Payback Period | Property Value ÷ Annual NOI (years) |
| Market Value vs Circle Rate Gap | Market Value - Circle Rate (% difference) |

### C. REIT-Specific Data

| Field | Source |
|---|---|
| Live Unit Price | NSE Public API |
| 52-Week High / Low | NSE Historical Data |
| NAV per Unit | SEBI Filings (quarterly) |
| Premium / Discount to NAV | (Price - NAV) ÷ NAV × 100 |
| Distribution Per Unit (DPU) — Quarterly | NSE Corporate Actions |
| Trailing 12-Month Yield | Calculated: Sum(4 DPUs) ÷ Price × 100 |
| Total AUM (₹ Crore) | REIT Annual Report |
| Total GLA (Million Sq Ft) | REIT Annual Report |
| Portfolio Occupancy % | REIT Quarterly Report |
| WALB (Years) | REIT Annual Report |
| Debt-to-Asset Ratio | REIT Balance Sheet |
| DSCR | REIT Financial Statements |
| Cost of Debt | REIT Annual Report |
| Top 10 Tenants + % of Revenue | REIT Investor Presentation |
| Tenant Industry Diversification | REIT Annual Report |
| Promoter Holding % | NSE Shareholding Data |
| FII Holding % | NSE Shareholding Data |
| DII Holding % | NSE Shareholding Data |
| Sector Mix (Office / Retail / Warehouse) | REIT Annual Report |
| Geography Mix (City-wise) | REIT Annual Report |

### D. Location & Infrastructure

| Field | Source |
|---|---|
| Coordinates (Lat/Long) | Google Maps Geocoding API |
| Distance from Port (km) | PM Gati Shakti / Google Maps |
| Port Name | Manual |
| Distance from Highway (km) | PM Gati Shakti / NHAI data |
| Highway Number / Name | PM Gati Shakti |
| Distance from Airport (km) | Google Maps API |
| Airport Name | Google Maps API |
| Distance from Railway Station (km) | Indian Railways / Google Maps |
| Industrial Zone Name | KIADB / data.gov.in |
| SEZ Status (Yes/No) | Ministry of Commerce SEZ API |
| KIADB Zone (Yes/No) | KIADB data |
| Flood Risk (Low/Medium/High) | NDMA / ISRO Bhuvan |
| Earthquake Zone (I-V) | BIS / NDMA |
| Air Quality Index (AQI) | CPCB API via data.gov.in |
| Road Quality Score (1–10) | Manual assessment |
| Power Supply Reliability | Manual / MESCOM data |
| Upcoming Infrastructure Projects | PM Gati Shakti + CMS manual entry |
| Google Maps Rating (for retail) | Google Places API |

### E. Rental & Market Data

| Field | Source |
|---|---|
| Asking Rent per Sq Ft / Month | Broker calls + listing scraping |
| Transacted Rent per Sq Ft / Month | Kaveri transactions + PropStack |
| Market Average Rent (micro-market) | Own database aggregate |
| Rental Trend (1/3/5 year) | Own historical database |
| Total Supply in Micro-Market (sq ft) | Manual + PropStack |
| Total Absorption (sq ft/quarter) | Manual + PropStack |
| Vacancy Rate (%) | Calculated: Vacant ÷ Total Supply |
| Vacancy Rate Trend | Own historical database |
| New Supply Pipeline (next 12 months) | RERA filings + manual |
| Number of Transactions (last 6 months) | Kaveri registration data |
| Security Deposit (months) | Manual / broker data |
| Lease Escalation Clause | Manual / broker data |
| WALB of Building | Manual calculation |

### F. Macroeconomic Indicators

| Field | Source | Update Frequency |
|---|---|---|
| RBI Repo Rate | RBI DBIE API | Per RBI MPC meeting |
| 10-Year G-Sec Yield | RBI / NSE Bond | Daily |
| CPI Inflation | MOSPI / data.gov.in | Monthly |
| WPI Inflation | MOSPI / data.gov.in | Monthly |
| State GDP Growth (Karnataka) | MOSPI / data.gov.in | Annual |
| FDI in Real Estate (India) | DPIIT / data.gov.in | Quarterly |
| NRI Remittances | RBI | Quarterly |
| Port Cargo Volume (NMPT) | NMPT / Ministry of Ports | Monthly |
| PE Fund Activity in Indian RE | Manual / press releases | Monthly |
| Commercial RE Investment Volume | JLL / Anarock (public reports) | Quarterly |

### G. Warehouse & Logistics Specific

| Field | Source |
|---|---|
| Available Area (sq ft) | CMS manual entry by team |
| Clear Height (metres) | Site survey / owner data |
| Floor Load Capacity (MT/sq mt) | Structural certificate |
| Number of Loading Docks | Site survey |
| Cold Storage (Yes/No) | CMS manual entry |
| Cold Storage Temperature Range | Owner / NCCD data |
| Cold Storage Capacity (MT) | Owner / NCCD data |
| Power Load Available (KVA) | Owner / MESCOM |
| Fire NOC Status + Expiry | State Fire Dept portals |
| FSSAI License Status | FSSAI Licensing Portal |
| 3PL Operators Available Nearby | Manual / 3PL directory |
| Connectivity Score | Calculated: weighted highway + port + rail distance |

---

## 7. REAL GOVERNMENT & PUBLIC APIS

### 7.1 Tier 1 — Free Government APIs

| # | API Name | URL | What It Provides | Auth |
|---|---|---|---|---|
| 1 | data.gov.in | https://data.gov.in/apis | 1,000+ datasets: property, infrastructure, air quality, GDP, port statistics | API key (free registration) |
| 2 | API Setu (MeitY) | https://www.apisetu.gov.in | GST verification, company data, DigiLocker, government document verification | API key (free) |
| 3 | PM GatiShakti Public | https://pmgatishakti.gov.in | 230+ geospatial datasets: roads, ports, railways, warehouses, industrial zones | Web portal + query API (free for private entities as of Oct 2024) |
| 4 | NSE India Public API | npm: stock-nse-india (GitHub) | Live REIT prices, historical data, shareholding, corporate actions | No key (unofficial) / ₹20L/year (official) |
| 5 | SEBI Filings | https://www.sebi.gov.in | All REIT quarterly/annual reports, NAV declarations, distribution announcements | Public (scrape/parse PDFs) |
| 6 | Karnataka RERA | https://rera.karnataka.gov.in | All RERA-registered projects in Karnataka | Public portal (scrape) |
| 7 | Bhoomi Karnataka | https://landrecords.karnataka.gov.in | Land records, RTC, ownership history, survey numbers | Public portal (scrape) |
| 8 | Kaveri Online Services | https://kaverionline.karnataka.gov.in | Encumbrance Certificate, stamp duty transactions, circle rates, sale deed details | Public portal (scrape) |
| 9 | RBI DBIE API | https://dbie.rbi.org.in | Repo rate, bank lending rates, CPI, WPI, housing price index, NRI remittances | Public API (registered access) |
| 10 | CPCB Air Quality | https://app.cpcbccr.com + data.gov.in | Real-time AQI for cities and industrial zones | data.gov.in API key |
| 11 | ISRO Bhuvan | https://bhuvan.nrsc.gov.in | Flood zone maps, earthquake zones, landslide maps (WMS/WFS) | Free registration |
| 12 | FSSAI Licensing | https://foscos.fssai.gov.in | FSSAI license status for food/cold storage warehouses | Public search |
| 13 | Ministry of Ports | https://data.gov.in + port trust sites | Cargo statistics, berth utilization, port traffic data | data.gov.in API key |
| 14 | eCourts India | https://api.ecourts.gov.in | Property-related court cases, encumbrance from litigation | API key (free) |
| 15 | Karnataka Open Data | https://karnataka.data.gov.in/apis | Karnataka-specific datasets: KIADB zones, industrial data | data.gov.in API key |

### 7.2 Tier 2 — Low-Cost Third-Party APIs

| # | API Name | URL | What It Provides | Cost |
|---|---|---|---|---|
| 1 | Google Maps Platform | https://developers.google.com/maps | Geocoding, distance, Places API, Street View, foot traffic | $200 free/month credit |
| 2 | Surepass RERA API | https://surepass.io/rera-verification-api | Aggregated RERA data from all 32 state portals via single API | ₹2–5 per query |
| 3 | PropStack API | https://www.propstack.com/api | Transaction data, comparable sales, rental data, developer profiles | Contact for pricing |
| 4 | Open Weather Map | https://openweathermap.org/api | Weather, climate data, flood risk indicators | Free (1M calls/month) |
| 5 | Mapbox | https://www.mapbox.com | Advanced map rendering, custom styling, GIS layers | Free tier (50K loads/month) |

### 7.3 API Registration Checklist

```
Before building, register for these (all free):

□ data.gov.in        → https://data.gov.in/user/register
□ API Setu           → https://www.apisetu.gov.in/login
□ Google Cloud       → https://console.cloud.google.com (enable Maps + Places)
□ RBI DBIE           → https://dbie.rbi.org.in (public access)
□ ISRO Bhuvan        → https://bhuvan.nrsc.gov.in/user/register
□ eCourts API        → https://api.ecourts.gov.in
□ OpenWeatherMap     → https://home.openweathermap.org/users/sign_up
□ Mapbox             → https://account.mapbox.com/auth/signup
□ Razorpay           → https://dashboard.razorpay.com/signup (payments)
```

---

## 8. DATA SCHEMA

### 8.1 Properties Table

```json
{
  "property_id": "MNG-IND-001",
  "name": "Baikampady Industrial Estate Unit 14",
  "slug": "baikampady-industrial-estate-unit-14",
  "address": "Plot 14, Baikampady IE, Mangalore, KA 575011",
  "city": "Mangalore",
  "micro_market": "Baikampady",
  "coordinates": { "lat": 12.8990, "lng": 74.8530 },
  "type": "Industrial/Warehouse",
  "sub_type": "KIADB Industrial",
  "grade": "B+",
  "total_area_sqft": 12000,
  "land_area_acres": 0.85,
  "built_up_area_sqft": 10800,
  "age_years": 22,
  "owner_name": "KIADB",
  "owner_type": "Government",
  "rera_number": "NA-Industrial",
  "oc_status": "Granted",
  "cc_status": "Granted",
  "title_clarity_score": 8.5,
  "flood_zone": "Low",
  "earthquake_zone": "Zone III",
  "fsi_allowed": 1.5,
  "fsi_used": 0.9,
  "zone_classification": "Industrial",
  "images": ["url1", "url2"],
  "documents": [{"type": "floor_plan", "url": "url"}],
  "status": "live",
  "created_by": "admin",
  "created_at": "2025-05-01T00:00:00Z",
  "last_updated": "2025-05-23T09:00:00Z"
}
```

### 8.2 Financial Metrics Table

```json
{
  "property_id": "MNG-IND-001",
  "market_value_cr": 4.8,
  "circle_rate_per_sqft": 1850,
  "last_sale_price_cr": 3.8,
  "last_sale_date": "2021-06-15",
  "monthly_rent_inr": 240000,
  "annual_rent_inr": 2880000,
  "annual_expenses_inr": 480000,
  "gross_yield_pct": 6.0,
  "net_yield_pct": 5.2,
  "cap_rate_pct": 5.8,
  "cash_on_cash_pct": 5.4,
  "irr_5yr_pct": 11.2,
  "irr_10yr_pct": 13.8,
  "payback_period_years": 14.8,
  "price_appreciation_3yr_pct": 12.6,
  "best_loan_bank": "Canara Bank",
  "best_loan_rate_pct": 9.5,
  "best_ltv_pct": 65,
  "after_tax_yield_individual_pct": 4.1,
  "after_tax_yield_pvt_ltd_pct": 4.8,
  "updated_at": "2025-05-23T09:00:00Z"
}
```

### 8.3 REIT Table

```json
{
  "reit_id": "EMBASSY",
  "name": "Embassy Office Parks REIT",
  "nse_ticker": "EMBASSY",
  "bse_code": "542602",
  "price_live": 368.50,
  "price_52w_high": 398.00,
  "price_52w_low": 298.50,
  "nav_per_unit": 355.20,
  "premium_discount_pct": 3.74,
  "distribution_yield_pct": 7.2,
  "dpu_q1": 6.50,
  "dpu_q2": 6.75,
  "dpu_q3": 6.80,
  "dpu_q4": 6.49,
  "dpu_trailing_12m": 26.54,
  "total_aum_cr": 42000,
  "total_gla_msf": 45.4,
  "number_of_properties": 13,
  "occupancy_pct": 89,
  "walb_years": 6.8,
  "debt_to_asset_pct": 28.4,
  "cost_of_debt_pct": 7.8,
  "dscr": 2.1,
  "top_tenant_1_name": "Google",
  "top_tenant_1_pct": 8.2,
  "promoter_holding_pct": 55.4,
  "fii_holding_pct": 28.1,
  "sector_office_pct": 92,
  "sector_retail_pct": 5,
  "sector_hospitality_pct": 3,
  "cities": ["Bengaluru", "Mumbai", "Pune", "Chennai"],
  "last_price_update": "2025-05-23T15:30:00Z",
  "last_fundamentals_update": "2025-03-31T00:00:00Z"
}
```

### 8.4 Newsletter Articles Table

```json
{
  "article_id": "NL-2025-W21-001",
  "title": "Mangalore Port Expansion: What It Means for Industrial RE Investors",
  "slug": "mangalore-port-expansion-industrial-re-2025",
  "subtitle": "NMPT Phase 4 approved — here is the investment opportunity breakdown",
  "hero_image_url": "https://cdn.reintelligence.in/newsletter/nmpt-phase4.jpg",
  "content_markdown": "Full article content here...",
  "category": "Infra Alert",
  "city_tags": ["Mangalore"],
  "reit_tags": [],
  "access_tier": "paid",
  "author": "team",
  "status": "published",
  "published_at": "2025-05-23T07:00:00Z",
  "email_sent": true,
  "email_sent_at": "2025-05-23T08:00:00Z",
  "email_open_rate": 42.5,
  "email_click_rate": 11.2,
  "seo_title": "Mangalore Port Expansion Real Estate Impact 2025",
  "seo_description": "NMPT Phase 4 approval creates industrial RE opportunity...",
  "created_at": "2025-05-22T10:00:00Z"
}
```

### 8.5 Users Table

```json
{
  "user_id": "USR-001234",
  "email": "user@example.com",
  "phone": "[encrypted]",
  "name": "Rohan Shetty",
  "city": "Mangalore",
  "is_nri": false,
  "nri_country": null,
  "plan": "investor_pro",
  "plan_start_date": "2025-03-01",
  "plan_end_date": "2026-03-01",
  "payment_status": "active",
  "razorpay_customer_id": "cust_XXXXX",
  "newsletter_subscribed": true,
  "newsletter_frequency": "weekly",
  "watched_properties": ["MNG-IND-001", "BLR-OFF-042"],
  "watched_cities": ["Mangalore", "Bengaluru"],
  "role": "investor_pro",
  "kyc_verified": false,
  "created_at": "2025-03-01T10:00:00Z",
  "last_login": "2025-05-23T09:15:00Z"
}
```

---

## 9. TECHNICAL ARCHITECTURE

### 9.1 Full System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      CLOUDFLARE                              │
│         (CDN + DDoS protection + Access rules for CMS)       │
└──────────┬─────────────────────────────────┬────────────────┘
           │                                 │
┌──────────▼──────────┐           ┌──────────▼──────────┐
│  PUBLIC WEBSITE     │           │   ADMIN CMS         │
│  app.domain.in      │           │   cms.domain.in     │
│  Next.js (Vercel)   │           │   Payload CMS       │
│                     │           │   (Railway)         │
│  - Server-Side Rendering        │                     │
│  - SEO optimized    │           │  - Team login only  │
│  - Subscription     │           │  - IP restricted    │
│    gating           │           │  - Content control  │
└──────────┬──────────┘           └──────────┬──────────┘
           │                                 │
           └──────────────┬──────────────────┘
                          │
               ┌──────────▼──────────┐
               │   BACKEND API       │
               │   api.domain.in     │
               │   FastAPI (Railway) │
               │                     │
               │  /api/v1/*          │ ← Public endpoints
               │  /admin/*           │ ← Admin only (403 to public)
               └──────────┬──────────┘
                          │
               ┌──────────▼──────────┐
               │   DATABASE          │
               │   PostgreSQL        │
               │   (Supabase)        │
               │   + PostGIS         │
               └──────────┬──────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
┌─────────▼────┐ ┌────────▼──────┐ ┌─────▼──────────┐
│  MEDIA       │ │  CACHE        │ │  DATA PIPELINE │
│  STORAGE     │ │  Redis        │ │  (Cron Jobs)   │
│  Cloudflare  │ │  (Upstash)    │ │                │
│  R2          │ │               │ │  - NSE fetcher │
│  (images,    │ │  - API        │ │  - RERA scraper│
│  PDFs)       │ │    responses  │ │  - Kaveri      │
└──────────────┘ │  - REIT       │ │  - RBI data    │
                 │    prices     │ │  - PM GatiS.   │
                 └───────────────┘ └────────────────┘
```

### 9.2 Tech Stack — Full Specification

| Layer | Technology | Why | Cost |
|---|---|---|---|
| **Frontend** | Next.js 14 (App Router) | SSR for SEO, React ecosystem | Free |
| **Styling** | Vanilla CSS + Tailwind CSS | Fast, consistent, custom HSL luxury dark theme | Free |
| **Charts** | Recharts + D3.js | Financial data visualization | Free |
| **Maps** | MapLibre GL | standalone WebGL premium Dataviz Dark styles, custom GeoJSON line/polygon overlays | Free |
| **CMS / Admin** | Next.js `/admin/editor` + Convex File Storage | Built-in media uploaders, drag-and-drop image integration | Free (Convex) |
| **Backend API** | Convex Cloud serverless functions | Real-time websocket streaming, type-safe schema compilation | Free |
| **Database** | Convex Serverless Database | Document store with nested financials, reactive sub-second caching | Free |
| **Search** | Convex Built-in Indexes | Optimized B-Tree and text indexing for instant faceting | Free |
| **Auth** | Clerk | Secure auth with Convex bridge (`ConvexProviderWithClerk`) | Free tier |
| **Payments** | Razorpay | India-first, waitlist validation landing pages | Free (Staging) |
| **Email** | Resend | Newsletter + transactional email | Free (3k/month) |
| **Media Storage** | Convex Serverless Storage | Drag-and-drop direct asset hosting | Free (1GB) |
| **Frontend Hosting** | Vercel / Netlify | Global edge CDN, fast reloads | Free tier |

| **Backend Hosting** | Railway | Easy Python hosting | ~₹500/month |
| **CDN + Security** | Cloudflare | DDoS, CMS access control | Free tier |
| **Monitoring** | Sentry (errors) + Vercel Analytics | Error tracking | Free tier |
| **CI/CD** | GitHub Actions | Automated test + deploy | Free |
| **AI Features** | Claude API (Anthropic) | Newsletter summaries, report generation | Pay per use |

### 9.3 Monorepo Folder Structure

```
re-intelligence-platform/           ← Root monorepo
│
├── apps/
│   ├── website/                    ← Next.js public website
│   │   ├── app/                    ← Next.js App Router
│   │   │   ├── (public)/           ← Public routes
│   │   │   │   ├── page.tsx        ← Homepage
│   │   │   │   ├── search/         ← Search page
│   │   │   │   ├── property/[id]/  ← Property page
│   │   │   │   ├── reit/[ticker]/  ← REIT page
│   │   │   │   ├── warehouse/      ← Warehouse finder
│   │   │   │   ├── cities/[city]/  ← City pages
│   │   │   │   ├── newsletter/     ← Newsletter archive
│   │   │   │   ├── tools/          ← Financial calculators
│   │   │   │   └── pricing/        ← Pricing page
│   │   │   ├── (auth)/             ← Auth routes
│   │   │   │   ├── login/
│   │   │   │   └── signup/
│   │   │   └── (dashboard)/        ← User dashboard (post-login)
│   │   │       ├── dashboard/
│   │   │       ├── portfolio/
│   │   │       └── alerts/
│   │   └── components/
│   │       ├── ui/                 ← Base UI (shadcn)
│   │       ├── reit/               ← REIT components
│   │       ├── property/           ← Property components
│   │       ├── maps/               ← Map components
│   │       ├── charts/             ← Chart components
│   │       └── newsletter/         ← Newsletter components
│   │
│   └── cms/                        ← Payload CMS (admin dashboard)
│       ├── collections/            ← Database collections
│       │   ├── Properties.ts
│       │   ├── REITs.ts
│       │   ├── Articles.ts
│       │   ├── InfraAlerts.ts
│       │   ├── Users.ts
│       │   └── Media.ts
│       ├── globals/                ← Site-wide settings
│       │   ├── Homepage.ts
│       │   └── SiteSettings.ts
│       └── payload.config.ts       ← Payload configuration
│
├── packages/
│   ├── api/                        ← FastAPI backend
│   │   ├── main.py
│   │   ├── routes/
│   │   │   ├── property.py         ← /api/v1/property/*
│   │   │   ├── reit.py             ← /api/v1/reit/*
│   │   │   ├── financial.py        ← /api/v1/financial/*
│   │   │   ├── warehouse.py        ← /api/v1/warehouse/*
│   │   │   ├── newsletter.py       ← /api/v1/newsletter/*
│   │   │   └── admin/              ← /admin/* (admin only)
│   │   ├── services/
│   │   │   ├── nse_fetcher.py      ← Fetch REIT data from NSE
│   │   │   ├── sebi_parser.py      ← Parse SEBI PDF filings
│   │   │   ├── rera_scraper.py     ← Scrape Karnataka RERA
│   │   │   ├── kaveri_scraper.py   ← Scrape Kaveri transactions
│   │   │   ├── rbi_fetcher.py      ← Fetch RBI macro data
│   │   │   ├── gati_shakti.py      ← PM Gati Shakti data
│   │   │   ├── aqi_fetcher.py      ← CPCB air quality
│   │   │   └── risk_scorer.py      ← Property risk calculation
│   │   ├── models/                 ← Pydantic data models
│   │   ├── utils/
│   │   │   ├── financial_calc.py   ← All financial formulas
│   │   │   ├── geo_utils.py        ← Distance calculations
│   │   │   └── security.py         ← Auth helpers
│   │   └── tests/
│   │
│   └── pipeline/                   ← Scheduled data jobs
│       ├── fetch_reit_daily.py     ← Runs every 15 min (market hours)
│       ├── fetch_macro_weekly.py   ← Runs weekly (RBI, CPI)
│       ├── scrape_rera_weekly.py   ← Runs weekly
│       ├── scrape_kaveri_weekly.py ← Runs weekly
│       └── generate_newsletter.py  ← AI newsletter draft generation
│
├── .github/
│   └── workflows/
│       ├── deploy-website.yml
│       ├── deploy-cms.yml
│       └── test.yml
│
├── .env.example                    ← Template (never commit actual .env)
└── README.md
```

---

## 10. SECURITY STANDARDS

### 10.1 Core Security Rules (Non-Negotiable)

```
1.  NEVER hardcode API keys or secrets in code — environment variables only
2.  ALWAYS use HTTPS — redirect all HTTP to HTTPS
3.  ALWAYS use parameterized queries — no SQL string concatenation
4.  NEVER store passwords in plain text — bcrypt (cost factor 12)
5.  ALWAYS validate and sanitize all user inputs on both client and server
6.  NEVER store card numbers or full PAN — use Razorpay tokenization
7.  ALWAYS authenticate AND authorize every API endpoint
8.  NEVER expose internal errors to users — log internally, show generic message
9.  ALWAYS enable Row Level Security (RLS) on all Supabase tables with user data
10. NEVER commit .env files to Git — ever
```

### 10.2 Authentication Architecture

```
Public Website Auth:
  Tool: Clerk (handles everything: JWT, sessions, social login, MFA)
  Storage: JWT in httpOnly cookie (never localStorage)
  Token expiry: 15 minutes (access) + 7 days (refresh)
  MFA: Required for Enterprise accounts

Admin CMS Auth:
  Tool: Payload CMS built-in auth
  Extra layer: Cloudflare Access (team Google account OR IP whitelist)
  Meaning: Two authentication barriers before reaching CMS
```

### 10.3 CMS Security — Critical

```
The admin CMS must be secured with TWO independent layers:

Layer 1 — Cloudflare Access (network level):
  - Configure at: dash.cloudflare.com → Zero Trust → Access → Applications
  - Rule: Only allow access from team Gmail accounts (Google OAuth)
  - OR: Whitelist specific IP addresses (your office/home IP)
  - Effect: Anyone without team Google account gets blocked BEFORE reaching the CMS
  - Even if someone finds the URL, they cannot reach the login page

Layer 2 — Payload CMS authentication (application level):
  - Email + password + MFA (TOTP via Google Authenticator)
  - Role-based access (super_admin / admin / editor / data_entry)
  - Session expires after 8 hours of inactivity

Public website: ZERO knowledge of CMS subdomain
  - cms.reintelligence.in is NOT referenced anywhere in website code
  - No robots.txt entry for CMS (it should not be discoverable)
  - CMS admin routes return 403 if accessed without Cloudflare Access token
```

### 10.4 API Security

```
Public API endpoints (/api/v1/*):
  - Rate limiting: 50 req/hour (free), 500 req/hour (paid), 10,000 (enterprise)
  - CORS: Only allow requests from app.reintelligence.in
  - Input validation on ALL parameters
  - Subscription tier check before returning paid data

Admin API endpoints (/admin/*):
  - 403 Forbidden to ALL requests without valid admin JWT
  - Admin JWT only issued to Payload CMS internal requests
  - All admin actions logged with timestamp, user, action, affected record
  - IP restriction: admin API only callable from CMS server IP
```

### 10.5 Financial Data Disclaimer Requirements

```
Mandatory on ALL pages showing financial data:

"Data is for informational purposes only and does not constitute 
investment advice. Past performance does not guarantee future returns. 
Consult a SEBI-registered Investment Adviser before making decisions. 
RE Intelligence Platform is not a SEBI-registered entity."

On REIT pages: Also add SEBI REIT risk disclosure
On tax pages: "Consult your Chartered Accountant for personalized advice"
On yield calculators: Show formula used for full transparency
```

---

## 11. REVENUE MODEL

### 11.1 Subscription Tiers

| Plan | Monthly Price | Annual Price | Key Features |
|---|---|---|---|
| **Free** | ₹0 | ₹0 | 3 searches/month, basic REIT ticker, 1 newsletter/month |
| **Investor Basic** | ₹299 | ₹2,990 (2 months free) | Full REIT data, yield calculator, 5 portfolio assets, weekly newsletter |
| **Investor Pro** | ₹999 | ₹9,990 | Everything + deal underwriter, tax optimizer, PDF reports, unlimited portfolio |
| **Broker** | ₹2,999 | ₹29,990 | Everything Pro + market comparables, client reports, bulk exports |
| **Developer Plan** | ₹9,999 | ₹99,990 | All Broker + demand analytics, land data, limited API access |
| **Enterprise** | Custom | ₹5L–2Cr/year | Full API, AVM, custom feeds, SLA, white-label |

### 11.2 Additional Revenue Streams

| Stream | Pricing | Margin |
|---|---|---|
| Individual Research Reports | ₹2,999–50,000/report | 75% |
| Data API Licensing | ₹10L–5Cr/year | 88% |
| Warehouse Lead Generation | ₹5,000–50,000/lead | 95% |
| Newsletter Sponsorship (local developers) | ₹5,000–25,000/edition | 90% |
| White-label Platform (NBFCs/banks) | ₹5L–1Cr/year | 82% |

### 11.3 Revenue Milestones

| Milestone | Timeline | How |
|---|---|---|
| First ₹10,000 | Month 1 | Newsletter paid subscriptions + 1 consulting call |
| ₹1 Lakh MRR | Month 6–9 | 50 paid newsletter subs + 10 broker accounts |
| ₹5 Lakh MRR | Month 12–18 | SaaS platform live, Karnataka expansion |
| ₹25 Lakh MRR | Month 24–36 | South India, first enterprise contracts |
| ₹1 Crore MRR | Year 4–5 | Pan-India, API licensing, institutional clients |

---

## 12. LEGAL & COMPLIANCE

### 12.1 Company & Registration

```
Step 1: Register Private Limited Company (MCA portal)
  Cost: ₹8,000–15,000 with CA
  Required before: Taking subscription payments

Step 2: DPIIT Startup Recognition (Startup India portal)
  Cost: Free
  Benefit: Tax exemption, fund of funds access, easier fundraising

Step 3: GST Registration
  Required when: Revenue > ₹20L/year (or immediate for B2B invoicing)
  GST rate on SaaS subscriptions: 18%

Step 4: Karnataka Startup Policy benefits
  Apply for: ₹20L seed grant, office space subsidy
  Portal: startup.karnataka.gov.in
```

### 12.2 What We Can and Cannot Do

```
WE ARE: An information and analytics platform
WE ARE NOT: A SEBI-registered Investment Adviser

ALLOWED:
✓ Show historical REIT prices and yield data
✓ Calculate and display financial metrics with transparent formulas
✓ Compare asset classes factually (REIT vs FD vs Gold)
✓ Display risk scores with methodology explanation
✓ Publish market research and analysis
✓ Show government and public data in readable format

NOT ALLOWED (without SEBI RIA registration):
✗ Say "Buy Embassy REIT" or "Sell this property"
✗ Give personalized investment recommendations
✗ Predict future returns with certainty
✗ Manage client funds or investments
✗ Charge for investment advice
```

### 12.3 Government Data Attribution

| Data Source | Required Attribution |
|---|---|
| data.gov.in | "Source: Open Government Data Platform, Government of India" |
| SEBI | "Source: Securities and Exchange Board of India (SEBI)" |
| NSE | "Source: National Stock Exchange of India (NSE). 15-min delay." |
| RBI | "Source: Reserve Bank of India (RBI)" |
| PM Gati Shakti | "Source: PM Gati Shakti National Master Plan, GoI" |

---

## 13. IMPLEMENTATION ROADMAP

### Phase 1 — MVP (Month 1–3)

**Goal:** Validate product-market fit, first paying customers

```
Week 1–2: Setup
  □ Register all government APIs (data.gov.in, Google Maps, RBI)
  □ Set up Supabase database with schema from Section 8
  □ Set up Payload CMS on Railway
  □ Configure Cloudflare Access for CMS subdomain

Week 3–4: Core Data
  □ Build NSE REIT price fetcher (Python script)
  □ Load all 4 REIT profiles manually via CMS
  □ Manually enter 30 Mangalore commercial properties via CMS
  □ Build basic FastAPI backend (property + REIT endpoints)

Month 2: Public Website
  □ Build Next.js public website (homepage, search, property page, REIT page)
  □ Connect to FastAPI backend
  □ Integrate Google Maps / Mapbox
  □ Build yield calculator tool (free)
  □ Add Clerk authentication
  □ Add Razorpay subscriptions

Month 3: Newsletter & Launch
  □ Configure newsletter module in Payload CMS
  □ Write and publish first 4 newsletter editions
  □ Set up email delivery via Resend
  □ Launch publicly
  □ Target: 500 subscribers, 30 paid, ₹10,000 MRR
```

### Phase 2 — Feature Expansion (Month 4–9)

```
  □ Risk scoring engine (Module 6)
  □ Infrastructure alerts system (Module 7)
  □ Warehouse finder (Module 5)
  □ Karnataka RERA scraper
  □ Kaveri transaction data integration
  □ Portfolio tracker (Module 10)
  □ PDF report export
  □ Tax intelligence module (Module 9)
  □ Expand to Bengaluru properties (500+ properties)
  □ Target: ₹1 Lakh MRR
```

### Phase 3 — Scale (Month 10–24)

```
  □ South India expansion (Chennai, Hyderabad, Kochi)
  □ Financing intelligence module (Module 8)
  □ API marketplace (Module 12)
  □ Enterprise sales (banks, NBFCs)
  □ AI-powered automated report generation
  □ Mobile app (React Native or PWA)
  □ Series A fundraising preparation
  □ Target: ₹25 Lakh MRR
```

---

## 14. AI AGENT BUILD INSTRUCTIONS

> This section is specifically for AI IDEs (Cursor, Bolt, Windsurf) and AI agents building this platform. Follow these instructions exactly.

### 14.1 Build Order

```
Build in this exact sequence:

1. Database schema (Supabase)
   → Create all tables from Section 8 schema
   → Enable RLS on users, user_portfolio, user_alerts tables
   → Add PostGIS extension for location queries

2. Payload CMS (Admin Dashboard)
   → Install Payload v3 with PostgreSQL adapter
   → Create collections: Properties, REITs, Articles, InfraAlerts, Media
   → Create globals: Homepage, SiteSettings
   → Configure roles: super_admin, admin, editor, data_entry
   → Connect to Supabase database
   → Deploy to cms.reintelligence.in on Railway

3. FastAPI Backend
   → Create /api/v1/property endpoints
   → Create /api/v1/reit endpoints
   → Create /api/v1/newsletter endpoints
   → Create /admin/* endpoints (admin JWT required)
   → Add rate limiting middleware
   → Add CORS (allow only app.reintelligence.in)
   → Add subscription tier checking middleware

4. Data Pipeline Scripts
   → NSE REIT fetcher (runs every 15 min during market hours)
   → RBI data fetcher (runs weekly)
   → Set up as cron jobs on Railway

5. Next.js Public Website
   → Homepage with REIT ticker and search
   → Property detail page
   → REIT detail page
   → Yield calculator tool
   → Pricing page
   → Auth pages (Clerk)

6. Connect everything
   → Frontend calls FastAPI
   → FastAPI reads from Supabase
   → Payload CMS writes to Supabase
   → Test full data flow
```

### 14.2 Security Checklist for Every File Generated

```
Every time you generate a file, verify:
□ No hardcoded secrets or API keys
□ All database queries use parameterized form
□ All API endpoints have authentication check
□ All paid features have subscription tier check
□ No SQL injection vulnerability
□ Error messages don't leak internal details
□ Environment variables used for all config
□ TypeScript types defined (no 'any')
□ Input validation on all user-facing parameters
```

### 14.3 Environment Variables Required

```bash
# Database
DATABASE_URL=                    # Supabase PostgreSQL connection string
SUPABASE_URL=                    # Supabase project URL
SUPABASE_ANON_KEY=               # Supabase public anon key (frontend)
SUPABASE_SERVICE_KEY=            # Supabase service key (backend only)

# Authentication
CLERK_PUBLISHABLE_KEY=           # Clerk public key (frontend)
CLERK_SECRET_KEY=                # Clerk secret key (backend)
PAYLOAD_SECRET=                  # Payload CMS JWT secret

# Payments
RAZORPAY_KEY_ID=                 # Razorpay public key
RAZORPAY_KEY_SECRET=             # Razorpay secret key
RAZORPAY_WEBHOOK_SECRET=         # Razorpay webhook signature verification

# APIs
GOOGLE_MAPS_API_KEY=             # Google Maps (restricted to your domain)
MAPBOX_ACCESS_TOKEN=             # Mapbox public token
DATA_GOV_IN_API_KEY=             # data.gov.in API key
OPENWEATHER_API_KEY=             # OpenWeatherMap API key
ANTHROPIC_API_KEY=               # Claude API for AI features

# Email
RESEND_API_KEY=                  # Resend email API key

# Media Storage
CLOUDFLARE_R2_ACCESS_KEY=        # Cloudflare R2 key
CLOUDFLARE_R2_SECRET_KEY=        # Cloudflare R2 secret
CLOUDFLARE_R2_BUCKET=            # R2 bucket name

# Cache
UPSTASH_REDIS_URL=               # Upstash Redis URL
UPSTASH_REDIS_TOKEN=             # Upstash Redis token

# Monitoring
SENTRY_DSN=                      # Sentry error tracking

# App Config
NEXT_PUBLIC_APP_URL=             # https://app.reintelligence.in
NEXT_PUBLIC_API_URL=             # https://api.reintelligence.in
CMS_URL=                         # https://cms.reintelligence.in
NODE_ENV=                        # development / staging / production
```

---

## 15. GLOSSARY

| Term | Definition |
|---|---|
| **AUM** | Assets Under Management — total value of properties a REIT owns |
| **AVM** | Automated Valuation Model — AI-estimated property value |
| **Cap Rate** | Capitalization Rate = NOI ÷ Property Value — core RE metric |
| **CMS** | Content Management System — backend tool to manage website content |
| **CORS** | Cross-Origin Resource Sharing — API security rule for allowed domains |
| **DSCR** | Debt Service Coverage Ratio — NOI ÷ Annual Debt Service |
| **DPU** | Distribution Per Unit — income paid by REIT to each unit holder |
| **GLA** | Gross Leasable Area — total rentable space in sq ft or msf |
| **IRR** | Internal Rate of Return — annualized investment return |
| **JWT** | JSON Web Token — signed token proving user identity |
| **KIADB** | Karnataka Industrial Areas Development Board |
| **LTV** | Loan-to-Value — loan amount as % of property value |
| **MFA** | Multi-Factor Authentication — login requires two proofs of identity |
| **NAV** | Net Asset Value — intrinsic value per REIT unit |
| **NMPT** | New Mangalore Port Trust |
| **NOI** | Net Operating Income = Revenue - Operating Expenses |
| **PDPB** | Personal Data Protection Bill — India's data privacy law |
| **PostGIS** | PostgreSQL extension for geographic/spatial data queries |
| **RLS** | Row Level Security — database rule: users see only their own data |
| **RERA** | Real Estate Regulatory Authority |
| **REST API** | Representational State Transfer API — standard web API design |
| **SM REIT** | Small & Medium REIT — SEBI's 2024 category for assets ₹50Cr+ |
| **SSR** | Server-Side Rendering — pages rendered on server for SEO |
| **WALB** | Weighted Average Lease Balance — average remaining lease tenure |
| **XSS** | Cross-Site Scripting — attack injecting malicious scripts |

---

*Document Version: 2.0 — Production Grade*
*Last Updated: May 2025*
*Owner: Founder*
*Classification: CONFIDENTIAL — Internal Use Only*
*Next Review: After Phase 1 launch*
