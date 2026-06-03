import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ── GET ALL ACTIVE PROPERTIES ──
export const getProperties = query({
  args: {
    city: v.optional(v.string()),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("properties");
    
    if (args.city) {
      q = q.filter((q) => q.eq(q.field("city"), args.city));
    }
    
    if (args.type) {
      q = q.filter((q) => q.eq(q.field("type"), args.type));
    }
    
    return await q.collect();
  },
});

// ── GET SINGLE PROPERTY BY SLUG ──
export const getPropertyBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("properties")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

// ── SEED INITIAL DEMO PROPERTIES FOR INDUSTRIAL CLUSTERS ──
export const seedProperties = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("properties").collect();
    if (existing.length > 0) return { status: "already_seeded" };

    const mockData = [
      {
        propertyId: "prop-baikampady-001",
        name: "Baikampady Premium Warehouse Terminal",
        slug: "baikampady-premium-warehouse-terminal",
        address: "KIADB Industrial Area, Baikampady, Mangalore, Karnataka 575011",
        city: "Mangalore",
        microMarket: "Baikampady KIADB",
        coordinates: { lat: 12.9602, lng: 74.8016 },
        type: "Industrial/Warehouse",
        subType: "Grade-A Terminal logistics",
        grade: "A+",
        totalAreaSqft: 120000,
        ocStatus: "Granted",
        ccStatus: "Granted",
        titleClarityScore: 9.2,
        floodZone: "Low",
        earthquakeZone: "Zone III",
        financials: {
          marketValueCr: 14.50,
          monthlyRentInr: 324000.0,
          annualRentInr: 3888000.0,
          annualExpensesInr: 250000.0,
          grossYieldPct: 2.68,
          netYieldPct: 2.51,
          capRatePct: 2.51,
          irr5yrPct: 14.8,
          paybackPeriodYears: 12.2,
        },
        warehouse: {
          availableAreaSqft: 45000,
          clearHeightM: 12.5,
          floorLoadCapacityMt: 8.0,
          loadingDocksCount: 6,
          hasColdStorage: true,
          coldStorageTempRange: "-18C to 4C",
          coldStorageCapacityMt: 2500,
          powerLoadKva: 250,
          fireNocStatus: "Granted",
          connectivityScore: 9.4,
        },
        images: ["/media/warehouse1.jpg"],
        documents: [
          { name: "RERA Certificate.pdf", url: "/documents/rera.pdf" },
          { name: "Title Deed.pdf", url: "/documents/title.pdf" },
        ],
        status: "live",
      },
      {
        propertyId: "prop-surathkal-002",
        name: "Surathkal IT Beach Center",
        slug: "surathkal-it-beach-center",
        address: "NH-66 Corridor, Surathkal, Coastal Karnataka 575014",
        city: "Mangalore",
        microMarket: "Surathkal IT Beach",
        coordinates: { lat: 13.0118, lng: 74.7943 },
        type: "Office",
        grade: "A",
        totalAreaSqft: 85000,
        ocStatus: "Granted",
        ccStatus: "Granted",
        titleClarityScore: 8.9,
        floodZone: "Low",
        earthquakeZone: "Zone III",
        financials: {
          marketValueCr: 28.00,
          monthlyRentInr: 680000.0,
          annualRentInr: 8160000.0,
          annualExpensesInr: 450000.0,
          grossYieldPct: 2.91,
          netYieldPct: 2.75,
          capRatePct: 2.75,
          irr5yrPct: 15.2,
          paybackPeriodYears: 10.5,
        },
        images: ["/media/office1.jpg"],
        documents: [],
        status: "live",
      },
      {
        propertyId: "prop-koorgalli-003",
        name: "Koorgalli Electronics Logistics Center",
        slug: "koorgalli-electronics-logistics-center",
        address: "Koorgalli Industrial Layout, Mysore, Karnataka 570018",
        city: "Mysore",
        microMarket: "Koorgalli Cluster",
        coordinates: { lat: 12.3382, lng: 76.5930 },
        type: "Industrial/Warehouse",
        subType: "Electronics Assembly Depot",
        grade: "A",
        totalAreaSqft: 180000,
        ocStatus: "Pending",
        ccStatus: "Granted",
        titleClarityScore: 8.5,
        floodZone: "Low",
        earthquakeZone: "Zone II",
        financials: {
          marketValueCr: 12.00,
          monthlyRentInr: 270000.0,
          annualRentInr: 3240000.0,
          annualExpensesInr: 180000.0,
          grossYieldPct: 2.70,
          netYieldPct: 2.55,
          capRatePct: 2.55,
          irr5yrPct: 13.6,
          paybackPeriodYears: 13.8,
        },
        warehouse: {
          availableAreaSqft: 180000,
          clearHeightM: 10.0,
          floorLoadCapacityMt: 6.0,
          loadingDocksCount: 12,
          hasColdStorage: false,
          powerLoadKva: 500,
          fireNocStatus: "Granted",
          connectivityScore: 8.8,
        },
        images: ["/media/warehouse2.jpg"],
        documents: [],
        status: "live",
      }
    ];

    for (const item of mockData) {
      await ctx.db.insert("properties", item);
    }
    
    return { status: "seeded", count: mockData.length };
  },
});
