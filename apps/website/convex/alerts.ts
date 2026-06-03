import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ── GET DYNAMIC INFRA ALERTS ──
export const getInfraAlerts = query({
  args: {
    city: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const q = args.city
      ? ctx.db.query("infra_alerts").withIndex("by_city", (q) => q.eq("city", args.city))
      : ctx.db.query("infra_alerts");
    
    return await q.collect();
  },
});

// ── SEED INITIAL INFRASTRUCTURE ALERTS ──
export const seedInfraAlerts = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("infra_alerts").collect();
    if (existing.length > 0) return { status: "already_seeded" };

    const mockAlerts = [
      {
        title: "NH-66 Bypass Elevated Port Corridor Approved",
        description: "Ministry clears 450Cr elevated corridor connecting NMPT to Surathkal for heavy logistics.",
        city: "Mangalore",
        coordinates: { lat: 12.9197, lng: 74.8197 },
        radiusKm: 5.0,
        infraType: "port",
        impactLevel: "High",
        sourceUrl: "https://nhai.gov.in",
        publishToWebsite: true,
        createdAt: new Date().toISOString(),
      },
      {
        title: "Mysore KIADB Koorgalli Semiconductor Grid Upgrade",
        description: "KPTCL approves dedicated 220kV power substation for industrial semiconductor grid.",
        city: "Mysore",
        coordinates: { lat: 12.3382, lng: 76.5930 },
        radiusKm: 2.0,
        infraType: "industrial",
        impactLevel: "Medium",
        sourceUrl: "https://kptcl.karnataka.gov.in",
        publishToWebsite: true,
        createdAt: new Date().toISOString(),
      }
    ];

    for (const item of mockAlerts) {
      await ctx.db.insert("infra_alerts", item);
    }

    return { status: "seeded", count: mockAlerts.length };
  },
});
