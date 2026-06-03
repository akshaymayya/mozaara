import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// ── GET ALL PUBLISHED ARTICLES ──
export const getArticles = query({
  args: {
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let q = ctx.db.query("newsletter_articles")
      .withIndex("by_status", (q) => q.eq("status", "published"));

    if (args.category) {
      q = q.filter((q) => q.eq(q.field("category"), args.category));
    }

    return await q.collect();
  },
});

// ── SEED INITIAL NEWSLETTER ARTICLES ──
export const seedArticles = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("newsletter_articles").collect();
    if (existing.length > 0) return { status: "already_seeded" };

    const mockArticles = [
      {
        articleId: "art-mngl-001",
        title: "Karnataka Cabinet clears Mangalore 'Silicon Beach' IT corridor layout",
        slug: "karnataka-cabinet-clears-mangalore-silicon-beach",
        subtitle: "150-acre Surathkal IT Corridor set to transform coastal land values.",
        contentMarkdown: "The Government of Karnataka has formally approved the zoning blueprint for the Mangalore Silicon Beach IT corridor, allocating 150 acres for software export parks and startup incubators near Surathkal. The project offers special tax incentives for IT companies, expected to catalyze commercial land values near the coast and Hassan-Mangalore NH-66 highway corridors.",
        category: "Market Report",
        cityTags: ["Mangalore", "Surathkal"],
        reitTags: [],
        accessTier: "free",
        author: "RE Intelligence Team",
        status: "published",
        publishedAt: new Date().toISOString(),
      },
      {
        articleId: "art-mys-002",
        title: "Mysore Semiconductor Cluster secures 1200Cr electronics investment",
        slug: "mysore-semiconductor-cluster-secures-investment",
        subtitle: "Koorgalli industrial area poised for rapid commercial real estate appreciation.",
        contentMarkdown: "A national electronics manufacturer has finalized plans to set up a semi-conductor testing and packaging assembly unit in the Koorgalli Industrial Area, Mysore. Spanning 45 acres, the facility is projected to create 3,500 local manufacturing jobs, boosting warehouse demand and HNI land investments in Mysuru.",
        category: "City Focus",
        cityTags: ["Mysore", "Koorgalli"],
        reitTags: [],
        accessTier: "free",
        author: "RE Intelligence Team",
        status: "published",
        publishedAt: new Date().toISOString(),
      }
    ];

    for (const item of mockArticles) {
      await ctx.db.insert("newsletter_articles", item);
    }

    return { status: "seeded", count: mockArticles.length };
  },
});

// ── CREATE NEW ARTICLE FROM ADMIN PORTAL ──
export const createArticle = mutation({
  args: {
    title: v.string(),
    slug: v.string(),
    subtitle: v.optional(v.string()),
    heroImageUrl: v.optional(v.string()),
    contentMarkdown: v.string(),
    category: v.string(),
    accessTier: v.string(),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const timestamp = new Date().toISOString();
    return await ctx.db.insert("newsletter_articles", {
      articleId: "art-" + Math.random().toString(36).substring(2, 9),
      title: args.title,
      slug: args.slug,
      subtitle: args.subtitle,
      heroImageUrl: args.heroImageUrl,
      contentMarkdown: args.contentMarkdown,
      category: args.category,
      cityTags: [],
      reitTags: [],
      accessTier: args.accessTier,
      author: "RE Intelligence Team",
      status: args.published ? "published" : "draft",
      publishedAt: args.published ? timestamp : undefined,
    });
  },
});

// ── DELETE ARTICLE FROM DATABASE ──
export const deleteArticle = mutation({
  args: { id: v.id("newsletter_articles") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
    return { status: "deleted" };
  },
});


