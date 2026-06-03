import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`articles_tags\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`tag\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`articles_tags_order_idx\` ON \`articles_tags\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`articles_tags_parent_id_idx\` ON \`articles_tags\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`articles\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`slug\` text,
  	\`subtitle\` text,
  	\`category\` text,
  	\`author_id\` integer,
  	\`published_date\` text,
  	\`read_time\` text,
  	\`sentiment_score\` numeric,
  	\`cover_image_id\` integer,
  	\`content\` text,
  	\`excerpt\` text,
  	\`is_featured\` integer DEFAULT false,
  	\`is_premium\` integer DEFAULT false,
  	\`is_breaking\` integer DEFAULT false,
  	\`target_city_id\` integer,
  	\`seo_meta_title\` text,
  	\`seo_meta_description\` text,
  	\`seo_og_image_id\` integer,
  	\`seo_keywords\` text,
  	\`seo_canonical_url\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`target_city_id\`) REFERENCES \`city_intelligence\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`articles_slug_idx\` ON \`articles\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`articles_author_idx\` ON \`articles\` (\`author_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_cover_image_idx\` ON \`articles\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_target_city_idx\` ON \`articles\` (\`target_city_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_seo_seo_og_image_idx\` ON \`articles\` (\`seo_og_image_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_updated_at_idx\` ON \`articles\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`articles_created_at_idx\` ON \`articles\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`articles__status_idx\` ON \`articles\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`articles_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`reit_insights_id\` integer,
  	\`infra_alerts_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`reit_insights_id\`) REFERENCES \`reit_insights\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`infra_alerts_id\`) REFERENCES \`infra_alerts\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`articles_rels_order_idx\` ON \`articles_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_parent_idx\` ON \`articles_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_path_idx\` ON \`articles_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_reit_insights_id_idx\` ON \`articles_rels\` (\`reit_insights_id\`);`)
  await db.run(sql`CREATE INDEX \`articles_rels_infra_alerts_id_idx\` ON \`articles_rels\` (\`infra_alerts_id\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v_version_tags\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`tag\` text,
  	\`_uuid\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`_articles_v\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_version_tags_order_idx\` ON \`_articles_v_version_tags\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_tags_parent_id_idx\` ON \`_articles_v_version_tags\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_subtitle\` text,
  	\`version_category\` text,
  	\`version_author_id\` integer,
  	\`version_published_date\` text,
  	\`version_read_time\` text,
  	\`version_sentiment_score\` numeric,
  	\`version_cover_image_id\` integer,
  	\`version_content\` text,
  	\`version_excerpt\` text,
  	\`version_is_featured\` integer DEFAULT false,
  	\`version_is_premium\` integer DEFAULT false,
  	\`version_is_breaking\` integer DEFAULT false,
  	\`version_target_city_id\` integer,
  	\`version_seo_meta_title\` text,
  	\`version_seo_meta_description\` text,
  	\`version_seo_og_image_id\` integer,
  	\`version_seo_keywords\` text,
  	\`version_seo_canonical_url\` text,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_target_city_id\`) REFERENCES \`city_intelligence\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_parent_idx\` ON \`_articles_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_slug_idx\` ON \`_articles_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_author_idx\` ON \`_articles_v\` (\`version_author_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_cover_image_idx\` ON \`_articles_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_target_city_idx\` ON \`_articles_v\` (\`version_target_city_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_seo_version_seo_og_image_idx\` ON \`_articles_v\` (\`version_seo_og_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_updated_at_idx\` ON \`_articles_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version_created_at_idx\` ON \`_articles_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_version_version__status_idx\` ON \`_articles_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_created_at_idx\` ON \`_articles_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_updated_at_idx\` ON \`_articles_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_latest_idx\` ON \`_articles_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_autosave_idx\` ON \`_articles_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_articles_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`reit_insights_id\` integer,
  	\`infra_alerts_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_articles_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`reit_insights_id\`) REFERENCES \`reit_insights\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`infra_alerts_id\`) REFERENCES \`infra_alerts\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_order_idx\` ON \`_articles_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_parent_idx\` ON \`_articles_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_path_idx\` ON \`_articles_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_reit_insights_id_idx\` ON \`_articles_v_rels\` (\`reit_insights_id\`);`)
  await db.run(sql`CREATE INDEX \`_articles_v_rels_infra_alerts_id_idx\` ON \`_articles_v_rels\` (\`infra_alerts_id\`);`)
  await db.run(sql`CREATE TABLE \`newsletter_editions\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`edition_number\` numeric,
  	\`status\` text DEFAULT 'draft',
  	\`title\` text,
  	\`subject_line\` text,
  	\`preview_text\` text,
  	\`sent_date\` text,
  	\`subscriber_count\` numeric,
  	\`hero_article_id\` integer,
  	\`content\` text,
  	\`open_rate\` numeric,
  	\`click_rate\` numeric,
  	\`unsubscribe_count\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`hero_article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`newsletter_editions_edition_number_idx\` ON \`newsletter_editions\` (\`edition_number\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_hero_article_idx\` ON \`newsletter_editions\` (\`hero_article_id\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_updated_at_idx\` ON \`newsletter_editions\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_created_at_idx\` ON \`newsletter_editions\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions__status_idx\` ON \`newsletter_editions\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`newsletter_editions_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`newsletter_editions\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`newsletter_editions_rels_order_idx\` ON \`newsletter_editions_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_rels_parent_idx\` ON \`newsletter_editions_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_rels_path_idx\` ON \`newsletter_editions_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`newsletter_editions_rels_articles_id_idx\` ON \`newsletter_editions_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE TABLE \`_newsletter_editions_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_edition_number\` numeric,
  	\`version_status\` text DEFAULT 'draft',
  	\`version_title\` text,
  	\`version_subject_line\` text,
  	\`version_preview_text\` text,
  	\`version_sent_date\` text,
  	\`version_subscriber_count\` numeric,
  	\`version_hero_article_id\` integer,
  	\`version_content\` text,
  	\`version_open_rate\` numeric,
  	\`version_click_rate\` numeric,
  	\`version_unsubscribe_count\` numeric,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`newsletter_editions\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_hero_article_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_parent_idx\` ON \`_newsletter_editions_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_version_version_edition_number_idx\` ON \`_newsletter_editions_v\` (\`version_edition_number\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_version_version_hero_article_idx\` ON \`_newsletter_editions_v\` (\`version_hero_article_id\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_version_version_updated_at_idx\` ON \`_newsletter_editions_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_version_version_created_at_idx\` ON \`_newsletter_editions_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_version_version__status_idx\` ON \`_newsletter_editions_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_created_at_idx\` ON \`_newsletter_editions_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_updated_at_idx\` ON \`_newsletter_editions_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_latest_idx\` ON \`_newsletter_editions_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_autosave_idx\` ON \`_newsletter_editions_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`_newsletter_editions_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_newsletter_editions_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_rels_order_idx\` ON \`_newsletter_editions_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_rels_parent_idx\` ON \`_newsletter_editions_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_rels_path_idx\` ON \`_newsletter_editions_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_newsletter_editions_v_rels_articles_id_idx\` ON \`_newsletter_editions_v_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE TABLE \`reports\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`slug\` text,
  	\`description\` text,
  	\`published_date\` text,
  	\`tier\` text DEFAULT 'Free',
  	\`report_type\` text,
  	\`cover_image_id\` integer,
  	\`file_id\` integer,
  	\`author_id\` integer,
  	\`size\` text,
  	\`page_count\` numeric,
  	\`seo_meta_title\` text,
  	\`seo_meta_description\` text,
  	\`seo_og_image_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`file_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`reports_slug_idx\` ON \`reports\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`reports_cover_image_idx\` ON \`reports\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`reports_file_idx\` ON \`reports\` (\`file_id\`);`)
  await db.run(sql`CREATE INDEX \`reports_author_idx\` ON \`reports\` (\`author_id\`);`)
  await db.run(sql`CREATE INDEX \`reports_seo_seo_og_image_idx\` ON \`reports\` (\`seo_og_image_id\`);`)
  await db.run(sql`CREATE INDEX \`reports_updated_at_idx\` ON \`reports\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`reports_created_at_idx\` ON \`reports\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`reports__status_idx\` ON \`reports\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`_reports_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_slug\` text,
  	\`version_description\` text,
  	\`version_published_date\` text,
  	\`version_tier\` text DEFAULT 'Free',
  	\`version_report_type\` text,
  	\`version_cover_image_id\` integer,
  	\`version_file_id\` integer,
  	\`version_author_id\` integer,
  	\`version_size\` text,
  	\`version_page_count\` numeric,
  	\`version_seo_meta_title\` text,
  	\`version_seo_meta_description\` text,
  	\`version_seo_og_image_id\` integer,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	\`autosave\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`reports\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_file_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_author_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_reports_v_parent_idx\` ON \`_reports_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_slug_idx\` ON \`_reports_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_cover_image_idx\` ON \`_reports_v\` (\`version_cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_file_idx\` ON \`_reports_v\` (\`version_file_id\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_author_idx\` ON \`_reports_v\` (\`version_author_id\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_seo_version_seo_og_image_idx\` ON \`_reports_v\` (\`version_seo_og_image_id\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_updated_at_idx\` ON \`_reports_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version_created_at_idx\` ON \`_reports_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_version_version__status_idx\` ON \`_reports_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_created_at_idx\` ON \`_reports_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_updated_at_idx\` ON \`_reports_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_latest_idx\` ON \`_reports_v\` (\`latest\`);`)
  await db.run(sql`CREATE INDEX \`_reports_v_autosave_idx\` ON \`_reports_v\` (\`autosave\`);`)
  await db.run(sql`CREATE TABLE \`homepage_sections\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`section_name\` text NOT NULL,
  	\`hero_story_id\` integer,
  	\`infra_alert_banner_id\` integer,
  	\`latest_newsletter_id\` integer,
  	\`editor_note\` text,
  	\`last_curated_by_id\` integer,
  	\`last_curated_at\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`hero_story_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`infra_alert_banner_id\`) REFERENCES \`infra_alerts\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`latest_newsletter_id\`) REFERENCES \`newsletter_editions\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`last_curated_by_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`homepage_sections_section_name_idx\` ON \`homepage_sections\` (\`section_name\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_hero_story_idx\` ON \`homepage_sections\` (\`hero_story_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_infra_alert_banner_idx\` ON \`homepage_sections\` (\`infra_alert_banner_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_latest_newsletter_idx\` ON \`homepage_sections\` (\`latest_newsletter_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_last_curated_by_idx\` ON \`homepage_sections\` (\`last_curated_by_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_updated_at_idx\` ON \`homepage_sections\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_created_at_idx\` ON \`homepage_sections\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`homepage_sections_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	\`market_research_id\` integer,
  	\`reit_insights_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`homepage_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`market_research_id\`) REFERENCES \`market_research\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`reit_insights_id\`) REFERENCES \`reit_insights\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_order_idx\` ON \`homepage_sections_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_parent_idx\` ON \`homepage_sections_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_path_idx\` ON \`homepage_sections_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_articles_id_idx\` ON \`homepage_sections_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_market_research_id_idx\` ON \`homepage_sections_rels\` (\`market_research_id\`);`)
  await db.run(sql`CREATE INDEX \`homepage_sections_rels_reit_insights_id_idx\` ON \`homepage_sections_rels\` (\`reit_insights_id\`);`)
  await db.run(sql`CREATE TABLE \`authors_specializations\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`specialization\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`authors_specializations_order_idx\` ON \`authors_specializations\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`authors_specializations_parent_id_idx\` ON \`authors_specializations\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`authors\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`title\` text NOT NULL,
  	\`avatar_id\` integer,
  	\`bio\` text,
  	\`email\` text,
  	\`linkedin_url\` text,
  	\`twitter_handle\` text,
  	\`is_active\` integer DEFAULT true,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`avatar_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`authors_avatar_idx\` ON \`authors\` (\`avatar_id\`);`)
  await db.run(sql`CREATE INDEX \`authors_updated_at_idx\` ON \`authors\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`authors_created_at_idx\` ON \`authors\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`reit_insights\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`ticker\` text NOT NULL,
  	\`reit_id\` text NOT NULL,
  	\`name\` text NOT NULL,
  	\`asset_class\` text,
  	\`price_live\` numeric NOT NULL,
  	\`nav_per_unit\` numeric NOT NULL,
  	\`premium_discount_pct\` numeric NOT NULL,
  	\`distribution_yield_pct\` numeric NOT NULL,
  	\`total_aum_cr\` numeric,
  	\`52w_high\` numeric,
  	\`52w_low\` numeric,
  	\`occupancy_pct\` numeric,
  	\`walb_years\` numeric,
  	\`leasable_area_msft\` numeric,
  	\`analyst_note\` text,
  	\`last_updated\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`reit_insights_ticker_idx\` ON \`reit_insights\` (\`ticker\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`reit_insights_reit_id_idx\` ON \`reit_insights\` (\`reit_id\`);`)
  await db.run(sql`CREATE INDEX \`reit_insights_updated_at_idx\` ON \`reit_insights\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`reit_insights_created_at_idx\` ON \`reit_insights\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`infra_alerts_states_covered\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`state\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`infra_alerts\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`infra_alerts_states_covered_order_idx\` ON \`infra_alerts_states_covered\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`infra_alerts_states_covered_parent_id_idx\` ON \`infra_alerts_states_covered\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`infra_alerts\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`description\` text NOT NULL,
  	\`alert_type\` text,
  	\`cabinet_status\` text DEFAULT 'Proposed' NOT NULL,
  	\`corridor_name\` text,
  	\`total_length_km\` numeric,
  	\`investment_crore\` numeric,
  	\`expected_completion\` text,
  	\`coordinates\` text,
  	\`real_estate_impact\` text,
  	\`source_url\` text,
  	\`cover_image_id\` integer,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	FOREIGN KEY (\`cover_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`infra_alerts_slug_idx\` ON \`infra_alerts\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`infra_alerts_cover_image_idx\` ON \`infra_alerts\` (\`cover_image_id\`);`)
  await db.run(sql`CREATE INDEX \`infra_alerts_updated_at_idx\` ON \`infra_alerts\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`infra_alerts_created_at_idx\` ON \`infra_alerts\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`city_intelligence\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`tier\` text NOT NULL,
  	\`state\` text NOT NULL,
  	\`status\` text NOT NULL,
  	\`average_rent\` text NOT NULL,
  	\`yield_index\` text NOT NULL,
  	\`circle_rate_gap_pct\` numeric NOT NULL,
  	\`avg_price_sqft\` numeric,
  	\`supply_msft\` numeric,
  	\`vacancy_rate_pct\` numeric,
  	\`notes\` text NOT NULL,
  	\`last_updated\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`city_intelligence_slug_idx\` ON \`city_intelligence\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`city_intelligence_updated_at_idx\` ON \`city_intelligence\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`city_intelligence_created_at_idx\` ON \`city_intelligence\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`market_research\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`indicator_name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`category\` text,
  	\`value\` text NOT NULL,
  	\`change_6m\` text NOT NULL,
  	\`assessment_grade\` text,
  	\`sparkline_path\` text,
  	\`source\` text,
  	\`last_updated\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`market_research_slug_idx\` ON \`market_research\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`market_research_updated_at_idx\` ON \`market_research\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`market_research_created_at_idx\` ON \`market_research\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`media_tags\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`tag\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`media_tags_order_idx\` ON \`media_tags\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`media_tags_parent_id_idx\` ON \`media_tags\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`media\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`alt_text\` text,
  	\`caption\` text,
  	\`credit\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric,
  	\`focal_x\` numeric,
  	\`focal_y\` numeric,
  	\`sizes_thumbnail_url\` text,
  	\`sizes_thumbnail_width\` numeric,
  	\`sizes_thumbnail_height\` numeric,
  	\`sizes_thumbnail_mime_type\` text,
  	\`sizes_thumbnail_filesize\` numeric,
  	\`sizes_thumbnail_filename\` text,
  	\`sizes_card_url\` text,
  	\`sizes_card_width\` numeric,
  	\`sizes_card_height\` numeric,
  	\`sizes_card_mime_type\` text,
  	\`sizes_card_filesize\` numeric,
  	\`sizes_card_filename\` text,
  	\`sizes_hero_url\` text,
  	\`sizes_hero_width\` numeric,
  	\`sizes_hero_height\` numeric,
  	\`sizes_hero_mime_type\` text,
  	\`sizes_hero_filesize\` numeric,
  	\`sizes_hero_filename\` text,
  	\`sizes_og_url\` text,
  	\`sizes_og_width\` numeric,
  	\`sizes_og_height\` numeric,
  	\`sizes_og_mime_type\` text,
  	\`sizes_og_filesize\` numeric,
  	\`sizes_og_filename\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`media_updated_at_idx\` ON \`media\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`media_created_at_idx\` ON \`media\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`media_filename_idx\` ON \`media\` (\`filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_thumbnail_sizes_thumbnail_filename_idx\` ON \`media\` (\`sizes_thumbnail_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_card_sizes_card_filename_idx\` ON \`media\` (\`sizes_card_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_hero_sizes_hero_filename_idx\` ON \`media\` (\`sizes_hero_filename\`);`)
  await db.run(sql`CREATE INDEX \`media_sizes_og_sizes_og_filename_idx\` ON \`media\` (\`sizes_og_filename\`);`)
  await db.run(sql`CREATE TABLE \`users_sessions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`created_at\` text,
  	\`expires_at\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`users_sessions_order_idx\` ON \`users_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`users_sessions_parent_id_idx\` ON \`users_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`users\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`full_name\` text,
  	\`role\` text DEFAULT 'data_entry' NOT NULL,
  	\`department\` text,
  	\`is_active\` integer DEFAULT true,
  	\`last_login\` text,
  	\`notes\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`users_updated_at_idx\` ON \`users\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`users_created_at_idx\` ON \`users\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`users_email_idx\` ON \`users\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`global_slug\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`articles_id\` integer,
  	\`newsletter_editions_id\` integer,
  	\`reports_id\` integer,
  	\`homepage_sections_id\` integer,
  	\`authors_id\` integer,
  	\`reit_insights_id\` integer,
  	\`infra_alerts_id\` integer,
  	\`city_intelligence_id\` integer,
  	\`market_research_id\` integer,
  	\`media_id\` integer,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`articles_id\`) REFERENCES \`articles\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`newsletter_editions_id\`) REFERENCES \`newsletter_editions\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`reports_id\`) REFERENCES \`reports\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`homepage_sections_id\`) REFERENCES \`homepage_sections\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`authors_id\`) REFERENCES \`authors\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`reit_insights_id\`) REFERENCES \`reit_insights\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`infra_alerts_id\`) REFERENCES \`infra_alerts\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`city_intelligence_id\`) REFERENCES \`city_intelligence\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`market_research_id\`) REFERENCES \`market_research\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_articles_id_idx\` ON \`payload_locked_documents_rels\` (\`articles_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_newsletter_editions_id_idx\` ON \`payload_locked_documents_rels\` (\`newsletter_editions_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_reports_id_idx\` ON \`payload_locked_documents_rels\` (\`reports_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_homepage_sections_id_idx\` ON \`payload_locked_documents_rels\` (\`homepage_sections_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_authors_id_idx\` ON \`payload_locked_documents_rels\` (\`authors_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_reit_insights_id_idx\` ON \`payload_locked_documents_rels\` (\`reit_insights_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_infra_alerts_id_idx\` ON \`payload_locked_documents_rels\` (\`infra_alerts_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_city_intelligence_id_idx\` ON \`payload_locked_documents_rels\` (\`city_intelligence_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_market_research_id_idx\` ON \`payload_locked_documents_rels\` (\`market_research_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_media_id_idx\` ON \`payload_locked_documents_rels\` (\`media_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_users_id_idx\` ON \`payload_locked_documents_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`value\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`users_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`users_id\`) REFERENCES \`users\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_users_id_idx\` ON \`payload_preferences_rels\` (\`users_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`batch\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`articles_tags\`;`)
  await db.run(sql`DROP TABLE \`articles\`;`)
  await db.run(sql`DROP TABLE \`articles_rels\`;`)
  await db.run(sql`DROP TABLE \`_articles_v_version_tags\`;`)
  await db.run(sql`DROP TABLE \`_articles_v\`;`)
  await db.run(sql`DROP TABLE \`_articles_v_rels\`;`)
  await db.run(sql`DROP TABLE \`newsletter_editions\`;`)
  await db.run(sql`DROP TABLE \`newsletter_editions_rels\`;`)
  await db.run(sql`DROP TABLE \`_newsletter_editions_v\`;`)
  await db.run(sql`DROP TABLE \`_newsletter_editions_v_rels\`;`)
  await db.run(sql`DROP TABLE \`reports\`;`)
  await db.run(sql`DROP TABLE \`_reports_v\`;`)
  await db.run(sql`DROP TABLE \`homepage_sections\`;`)
  await db.run(sql`DROP TABLE \`homepage_sections_rels\`;`)
  await db.run(sql`DROP TABLE \`authors_specializations\`;`)
  await db.run(sql`DROP TABLE \`authors\`;`)
  await db.run(sql`DROP TABLE \`reit_insights\`;`)
  await db.run(sql`DROP TABLE \`infra_alerts_states_covered\`;`)
  await db.run(sql`DROP TABLE \`infra_alerts\`;`)
  await db.run(sql`DROP TABLE \`city_intelligence\`;`)
  await db.run(sql`DROP TABLE \`market_research\`;`)
  await db.run(sql`DROP TABLE \`media_tags\`;`)
  await db.run(sql`DROP TABLE \`media\`;`)
  await db.run(sql`DROP TABLE \`users_sessions\`;`)
  await db.run(sql`DROP TABLE \`users\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
}
