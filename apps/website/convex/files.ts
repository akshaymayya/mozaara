import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// ── GENERATE A SECURE ONE-TIME UPLOAD URL ──
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

// ── GET PUBLIC ABSOLUTE URL FROM STORAGE ID ──
export const getUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
