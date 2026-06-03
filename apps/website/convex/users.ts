import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ── GET USER PROFILE BY CLERK ID ──
export const getUserByClerkId = query({
  args: { clerkId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .first();
  },
});

// ── SECURELY STORE/UPSERT USER ON CLERK SESSION START ──
export const storeUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .first();

    const timestamp = new Date().toISOString();

    if (existing) {
      // Update login timestamp
      await ctx.db.patch(existing._id, {
        lastLogin: timestamp,
        name: args.name || existing.name,
        phone: args.phone || existing.phone,
      });
      return existing._id;
    }

    // Create fresh serverless user profile (Default to Free Tuesday tier)
    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name || "Real Estate Investor",
      phone: args.phone,
      isNri: false,
      plan: "free",
      paymentStatus: "inactive",
      newsletterSubscribed: true,
      watchedProperties: [],
      watchedCities: [],
      role: "user",
      kycVerified: false,
      createdAt: timestamp,
      lastLogin: timestamp,
    });
  },
});

// ── TOGGLE PROPERTY WATCHLIST SUBSCRIPTION ──
export const toggleWatchlist = mutation({
  args: {
    clerkId: v.string(),
    propertySlug: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (!user) {
      throw new Error("User context not found inside serverless backend.");
    }

    const watched = [...user.watchedProperties];
    const index = watched.indexOf(args.propertySlug);

    if (index > -1) {
      watched.splice(index, 1); // Remove
    } else {
      watched.push(args.propertySlug); // Add
    }

    await ctx.db.patch(user._id, {
      watchedProperties: watched,
    });

    return { watchedProperties: watched };
  },
});
