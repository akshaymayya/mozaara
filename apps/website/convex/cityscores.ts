import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ── GET HEATMAP SCORE DATA ──
export const getCityGrowthScores = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("city_growth_scores")
      .collect();
  },
});

// ── SEED INITIAL CITY SCORES ──
export const seedCityScores = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("city_growth_scores").collect();
    if (existing.length > 0) return { status: "already_seeded" };

    const mockScores = [
      {
        cityName: "Bengaluru",
        infrastructureScore: 9.5,
        corporateFootprintScore: 9.7,
        overallDemandScore: 9.6,
        coordinates: { lat: 12.9716, lng: 77.5946 },
        lastUpdated: new Date().toISOString(),
      },
      {
        cityName: "Mangalore",
        infrastructureScore: 8.4,
        corporateFootprintScore: 7.8,
        overallDemandScore: 8.1,
        coordinates: { lat: 12.9141, lng: 74.8560 },
        lastUpdated: new Date().toISOString(),
      },
      {
        cityName: "Mysore",
        infrastructureScore: 7.9,
        corporateFootprintScore: 7.2,
        overallDemandScore: 7.5,
        coordinates: { lat: 12.2958, lng: 76.6394 },
        lastUpdated: new Date().toISOString(),
      },
      {
        cityName: "Hubli",
        infrastructureScore: 7.5,
        corporateFootprintScore: 6.8,
        overallDemandScore: 7.1,
        coordinates: { lat: 15.3647, lng: 75.1240 },
        lastUpdated: new Date().toISOString(),
      },
      {
        cityName: "Belgaum",
        infrastructureScore: 7.2,
        corporateFootprintScore: 6.3,
        overallDemandScore: 6.7,
        coordinates: { lat: 15.8497, lng: 74.4977 },
        lastUpdated: new Date().toISOString(),
      }
    ];

    for (const item of mockScores) {
      await ctx.db.insert("city_growth_scores", item);
    }

    return { status: "seeded", count: mockScores.length };
  },
});
