import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { urlAnalysisRequestSchema } from "@shared/schema";
import { scrapeWebsite } from "./services/scraper";
import { generateAISummary, generateTags } from "./services/openai.js";

export async function registerRoutes(app: Express): Promise<Server> {
  // Start website analysis
  app.post("/api/analysis", async (req, res) => {
    try {
      const { url } = urlAnalysisRequestSchema.parse(req.body);
      
      // Create initial analysis record
      const analysis = await storage.createAnalysis({
        url,
        analysisStatus: "processing",
      });

      // Start background analysis (don't await)
      analyzeWebsiteBackground(analysis.id, url);

      res.json({ analysisId: analysis.id, status: "processing" });
    } catch (error) {
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid request" 
      });
    }
  });

  // Get analysis results
  app.get("/api/analysis/:id", async (req, res) => {
    try {
      const analysis = await storage.getAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ message: "Analysis not found" });
      }
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to get analysis" 
      });
    }
  });

  // Export analysis data
  app.get("/api/analysis/:id/export", async (req, res) => {
    try {
      const analysis = await storage.getAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ message: "Analysis not found" });
      }

      const exportData = {
        url: analysis.url,
        title: analysis.title,
        description: analysis.description,
        metaProperties: analysis.metaProperties,
        openGraphProperties: analysis.openGraphProperties,
        links: analysis.links,
        images: analysis.images,
        aiSummary: analysis.aiSummary,
        suggestedTags: analysis.suggestedTags,
        analysisDate: analysis.createdAt,
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="analysis-${analysis.id}.json"`);
      res.json(exportData);
    } catch (error) {
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to export analysis" 
      });
    }
  });

  async function analyzeWebsiteBackground(analysisId: string, url: string) {
    try {
      // Scrape website data
      const scrapedData = await scrapeWebsite(url);
      
      // Update with scraped data
      await storage.updateAnalysis(analysisId, {
        ...scrapedData,
        analysisStatus: "processing",
      });

      // Generate AI summary and tags
      const content = `${scrapedData.title || ''} ${scrapedData.description || ''} ${scrapedData.markdown || ''}`;
      
      const [aiSummary, suggestedTags] = await Promise.all([
        generateAISummary(content).catch(() => "AI summary unavailable"),
        generateTags(content).catch(() => []),
      ]);

      // Final update
      await storage.updateAnalysis(analysisId, {
        aiSummary,
        suggestedTags,
        analysisStatus: "completed",
      });
    } catch (error) {
      console.error("Analysis failed:", error);
      await storage.updateAnalysis(analysisId, {
        analysisStatus: "failed",
      });
    }
  }

  const httpServer = createServer(app);
  return httpServer;
}
