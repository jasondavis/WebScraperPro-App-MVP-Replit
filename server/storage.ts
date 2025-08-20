import { type Analysis, type InsertAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAnalysis(id: string): Promise<Analysis | undefined>;
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  updateAnalysis(id: string, updates: Partial<Analysis>): Promise<Analysis | undefined>;
  getAnalysesByUrl(url: string): Promise<Analysis[]>;
}

export class MemStorage implements IStorage {
  private analyses: Map<string, Analysis>;

  constructor() {
    this.analyses = new Map();
  }

  async getAnalysis(id: string): Promise<Analysis | undefined> {
    return this.analyses.get(id);
  }

  async createAnalysis(insertAnalysis: InsertAnalysis): Promise<Analysis> {
    const id = randomUUID();
    const analysis: Analysis = {
      id,
      url: insertAnalysis.url,
      title: insertAnalysis.title ?? null,
      description: insertAnalysis.description ?? null,
      keywords: insertAnalysis.keywords ?? null,
      favicon: insertAnalysis.favicon ?? null,
      metaProperties: insertAnalysis.metaProperties ?? {},
      openGraphProperties: insertAnalysis.openGraphProperties ?? {},
      twitterProperties: insertAnalysis.twitterProperties ?? {},
      links: (insertAnalysis.links ?? []) as Array<{ url: string; text: string; type: 'internal' | 'external' }>,
      images: (insertAnalysis.images ?? []) as Array<{ url: string; alt: string; width?: number; height?: number; size?: number }>,
      aiSummary: insertAnalysis.aiSummary ?? null,
      suggestedTags: (insertAnalysis.suggestedTags ?? []) as string[],
      markdown: insertAnalysis.markdown ?? null,
      screenshot: insertAnalysis.screenshot ?? null,
      analysisStatus: insertAnalysis.analysisStatus ?? "pending",
      createdAt: new Date(),
    };
    this.analyses.set(id, analysis);
    return analysis;
  }

  async updateAnalysis(id: string, updates: Partial<Analysis>): Promise<Analysis | undefined> {
    const existing = this.analyses.get(id);
    if (!existing) return undefined;
    
    const updated = { ...existing, ...updates };
    this.analyses.set(id, updated);
    return updated;
  }

  async getAnalysesByUrl(url: string): Promise<Analysis[]> {
    return Array.from(this.analyses.values()).filter(
      (analysis) => analysis.url === url
    );
  }
}

export const storage = new MemStorage();
