import { buildConfig } from "payload/config";
import path from "path";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";

export default buildConfig({
  serverURL: process.env.CMS_URL || "https://cms.reintelligence.in",
  admin: {
    user: "users",
    meta: {
      titleSuffix: "- RE Intelligence Admin",
    },
  },
  editor: lexicalEditor({}),
  db: postgresAdapter({
    client: {
      connectionString: process.env.DATABASE_URL || "",
    },
  }),
  typescript: {
    outputFile: path.resolve(__dirname, "payload-types.ts"),
  },
  
  // ── CMS DATABASE COLLECTIONS ──
  collections: [
    {
      slug: "tenants",
      admin: { useAsTitle: "name" },
      fields: [
        { name: "tenant_id", type: "string", required: true, unique: true },
        { name: "name", type: "string", required: true },
        { name: "subdomain", type: "string", required: true, unique: true },
        { name: "branding_config", type: "json" },
        { name: "is_active", type: "boolean", defaultValue: true },
      ],
    },
    {
      slug: "properties",
      admin: { useAsTitle: "name" },
      fields: [
        { name: "property_id", type: "string", required: true, unique: true },
        { name: "tenant", type: "relationship", relationTo: "tenants", required: true },
        { name: "is_global", type: "boolean", defaultValue: true },
        { name: "name", type: "string", required: true },
        { name: "slug", type: "string", required: true, unique: true },
        { name: "address", type: "textarea", required: true },
        { name: "city", type: "string", required: true },
        { name: "micro_market", type: "string", required: true },
        { name: "type", type: "select", options: ["Office", "Retail", "Industrial/Warehouse", "Land"], required: true },
        { name: "grade", type: "select", options: ["A", "A+", "B", "B+", "C"], required: true },
        { name: "total_area_sqft", type: "number", required: true },
        { name: "rera_number", type: "string" },
        { name: "oc_status", type: "select", options: ["Pending", "Granted"], defaultValue: "Pending" },
        { name: "title_clarity_score", type: "number" },
        { name: "flood_zone", type: "select", options: ["Low", "Medium", "High"], defaultValue: "Low" },
        { name: "zone_classification", type: "string" },
        { name: "images", type: "json" },
      ],
    },
    {
      slug: "reits",
      admin: { useAsTitle: "name" },
      fields: [
        { name: "reit_id", type: "string", required: true, unique: true },
        { name: "name", type: "string", required: true },
        { name: "nse_ticker", type: "string", required: true, unique: true },
        { name: "price_live", type: "number", required: true },
        { name: "nav_per_unit", type: "number", required: true },
        { name: "premium_discount_pct", type: "number", required: true },
        { name: "distribution_yield_pct", type: "number", required: true },
        { name: "total_aum_cr", type: "number" },
        { name: "occupancy_pct", type: "number" },
        { name: "walb_years", type: "number" },
      ],
    },
    {
      slug: "newsletter_articles",
      admin: { useAsTitle: "title" },
      fields: [
        { name: "title", type: "string", required: true },
        { name: "slug", type: "string", required: true, unique: true },
        { name: "subtitle", type: "string" },
        { name: "content_markdown", type: "textarea", required: true },
        { name: "category", type: "select", options: ["REIT Update", "Market Report", "Infra Alert", "City Focus"], required: true },
        { name: "access_tier", type: "select", options: ["free", "paid"], defaultValue: "free" },
        { name: "status", type: "select", options: ["draft", "scheduled", "published"], defaultValue: "draft" },
      ],
    },
    {
      slug: "media",
      upload: {
        staticDir: path.resolve(__dirname, "media"),
        staticURL: "/media",
        disableLocalStorage: true, // Configured for Cloudflare R2 buckets
      },
      fields: [
        { name: "alt_text", type: "string" },
      ],
    },
    {
      slug: "users",
      auth: true,
      fields: [
        { name: "role", type: "select", options: ["super_admin", "admin", "editor", "data_entry"], defaultValue: "data_entry" },
      ],
    },
  ],
});
