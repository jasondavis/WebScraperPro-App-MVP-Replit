import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const analyses = pgTable("analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  url: text("url").notNull(),
  title: text("title"),
  description: text("description"),
  keywords: text("keywords"),
  favicon: text("favicon"),
  metaProperties: jsonb("meta_properties").$type<Record<string, string>>().notNull().default({}),
  openGraphProperties: jsonb("open_graph_properties").$type<Record<string, string>>().notNull().default({}),
  twitterProperties: jsonb("twitter_properties").$type<Record<string, string>>().notNull().default({}),
  links: jsonb("links").$type<Array<{
    url: string;
    text: string;
    type: 'internal' | 'external';
  }>>().notNull().default([]),
  images: jsonb("images").$type<Array<{
    url: string;
    alt: string;
    width?: number;
    height?: number;
    size?: number;
  }>>().notNull().default([]),
  aiSummary: text("ai_summary"),
  suggestedTags: jsonb("suggested_tags").$type<string[]>().notNull().default([]),
  markdown: text("markdown"),
  screenshot: text("screenshot"), // base64 or URL
  analysisStatus: text("analysis_status").notNull().default("pending"), // pending, processing, completed, failed
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  createdAt: true,
});

export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analyses.$inferSelect;

// Request/Response schemas
export const urlAnalysisRequestSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
});

export type UrlAnalysisRequest = z.infer<typeof urlAnalysisRequestSchema>;
