import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export default defineSchema({
  ...authTables,
  // ── USER MANAGEMENT & WATCHLISTS ──
  users: defineTable({
    // Standard auth fields required by @convex-dev/auth
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    email: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
    
    // Custom Mozaara fields
    clerkId: v.optional(v.string()), // Kept optional for legacy users
    city: v.optional(v.string()),
    isNri: v.optional(v.boolean()),
    nriCountry: v.optional(v.string()),
    plan: v.optional(v.string()), // "free" | "investor_pro" | "broker" | "enterprise"
    planStartDate: v.optional(v.string()),
    planEndDate: v.optional(v.string()),
    paymentStatus: v.optional(v.string()), // "active" | "inactive"
    razorpayCustomerId: v.optional(v.string()),
    newsletterSubscribed: v.optional(v.boolean()),
    watchedProperties: v.optional(v.array(v.string())), // Array of property slugs/ids
    watchedCities: v.optional(v.array(v.string())),
    role: v.optional(v.string()), // "user" | "admin" | "super_admin"
    kycVerified: v.optional(v.boolean()),
    createdAt: v.optional(v.string()),
    lastLogin: v.optional(v.string()),
  })
    .index("email", ["email"])
    .index("phone", ["phone"])
    .index("by_clerkId", ["clerkId"]),

  // ── COMMERCIAL PROPERTIES DATABASE (WITH NESTED FINANCIALS) ──
  properties: defineTable({
    propertyId: v.string(),
    name: v.string(),
    slug: v.string(),
    address: v.string(),
    city: v.string(),
    microMarket: v.string(),
    coordinates: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    type: v.string(), // "Office" | "Retail" | "Industrial/Warehouse" | "Land"
    subType: v.optional(v.string()),
    grade: v.string(), // "A" | "A+" | "B" | "B+" | "C"
    totalAreaSqft: v.number(),
    landAreaAcres: v.optional(v.number()),
    builtUpAreaSqft: v.optional(v.number()),
    ageYears: v.optional(v.number()),
    ownerName: v.optional(v.string()),
    ownerType: v.optional(v.string()),
    reraNumber: v.optional(v.string()),
    ocStatus: v.string(), // "Pending" | "Granted"
    ccStatus: v.string(), // "Pending" | "Granted"
    titleClarityScore: v.number(),
    floodZone: v.string(), // "Low" | "Medium" | "High"
    earthquakeZone: v.string(),
    fsiAllowed: v.optional(v.number()),
    fsiUsed: v.optional(v.number()),
    zoneClassification: v.optional(v.string()),
    images: v.array(v.string()),
    documents: v.array(v.object({
      name: v.string(),
      url: v.string(),
    })),
    status: v.string(), // "draft" | "live" | "archived"
    
    // Nested Financial Analytics for high-performance retrieval
    financials: v.object({
      marketValueCr: v.number(),
      circleRatePerSqft: v.optional(v.number()),
      lastSalePriceCr: v.optional(v.number()),
      lastSaleDate: v.optional(v.string()),
      monthlyRentInr: v.number(),
      annualRentInr: v.number(),
      annualExpensesInr: v.number(),
      grossYieldPct: v.number(),
      netYieldPct: v.number(),
      capRatePct: v.number(),
      cashOnCashPct: v.optional(v.number()),
      irr5yrPct: v.optional(v.number()),
      irr10yrPct: v.optional(v.number()),
      paybackPeriodYears: v.optional(v.number()),
      priceAppreciation3yrPct: v.optional(v.number()),
      bestLoanBank: v.optional(v.string()),
      bestLoanRatePct: v.optional(v.number()),
      bestLtvPct: v.optional(v.number()),
    }),

    // Nested Warehouse metrics (optional, if type === "Industrial/Warehouse")
    warehouse: v.optional(v.object({
      availableAreaSqft: v.number(),
      clearHeightM: v.number(),
      floorLoadCapacityMt: v.number(),
      loadingDocksCount: v.number(),
      hasColdStorage: v.boolean(),
      coldStorageTempRange: v.optional(v.string()),
      coldStorageCapacityMt: v.optional(v.number()),
      powerLoadKva: v.optional(v.number()),
      fireNocStatus: v.string(),
      fssaiLicenseNumber: v.optional(v.string()),
      connectivityScore: v.number(),
      ownerContact: v.optional(v.string()),
    })),
  })
    .index("by_slug", ["slug"])
    .index("by_city_market", ["city", "microMarket"])
    .index("by_grade", ["grade"])
    .index("by_type", ["type"]),

  // ── CONSOLIDATED NEWSLETTER ARTICLES & PULSE REPORTS ──
  newsletter_articles: defineTable({
    articleId: v.string(),
    title: v.string(),
    slug: v.string(),
    subtitle: v.optional(v.string()),
    heroImageUrl: v.optional(v.string()),
    contentMarkdown: v.string(),
    category: v.string(), // "REIT Update" | "Market Report" | "Infra Alert" | "City Focus"
    cityTags: v.array(v.string()),
    reitTags: v.array(v.string()),
    accessTier: v.string(), // "free" | "paid"
    author: v.string(),
    status: v.string(), // "draft" | "published"
    publishedAt: v.optional(v.string()),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),

  // ── INFRASTRUCTURE ALERTS (GATI SHAKTI PROXIMITY) ──
  infra_alerts: defineTable({
    title: v.string(),
    description: v.string(),
    city: v.string(),
    coordinates: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    radiusKm: v.number(),
    infraType: v.string(), // "highway" | "metro" | "port" | "industrial"
    impactLevel: v.string(), // "Low" | "Medium" | "High"
    sourceUrl: v.optional(v.string()),
    publishToWebsite: v.boolean(),
    createdAt: v.string(),
  })
    .index("by_city", ["city"]),

  // ── CITY GROWTH METRICS FOR GIS HEATMAPS ──
  city_growth_scores: defineTable({
    cityName: v.string(),
    infrastructureScore: v.number(),
    corporateFootprintScore: v.number(),
    overallDemandScore: v.number(),
    coordinates: v.object({
      lat: v.number(),
      lng: v.number(),
    }),
    lastUpdated: v.string(),
  })
    .index("by_cityName", ["cityName"]),
});
