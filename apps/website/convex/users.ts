import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";

// ── GET CURRENT USER PROFILE ──
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    return await ctx.db.get(userId);
  },
});

// ── UPDATE USER PROFILE ──
export const storeUser = mutation({
  args: {
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existing = await ctx.db.get(userId);
    const timestamp = new Date().toISOString();

    if (existing) {
      // Update login timestamp and basic info
      await ctx.db.patch(userId, {
        lastLogin: timestamp,
        name: args.name || existing.name,
        phone: args.phone || existing.phone,
      });
      return userId;
    }
    
    return null;
  },
});

// ── TOGGLE PROPERTY WATCHLIST SUBSCRIPTION ──
export const toggleWatchlist = mutation({
  args: {
    propertySlug: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    const watched = user.watchedProperties ? [...user.watchedProperties] : [];
    const index = watched.indexOf(args.propertySlug);

    if (index > -1) {
      watched.splice(index, 1); // Remove
    } else {
      watched.push(args.propertySlug); // Add
    }

    await ctx.db.patch(userId, {
      watchedProperties: watched,
    });

    return { watchedProperties: watched };
  },
});
