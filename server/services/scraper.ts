import * as cheerio from 'cheerio';
import puppeteer from 'puppeteer';
import TurndownService from 'turndown';
import { URL } from 'url';

export interface ScrapedData {
  title?: string;
  description?: string;
  keywords?: string;
  favicon?: string;
  metaProperties: Record<string, string>;
  openGraphProperties: Record<string, string>;
  twitterProperties: Record<string, string>;
  links: Array<{
    url: string;
    text: string;
    type: 'internal' | 'external';
  }>;
  images: Array<{
    url: string;
    alt: string;
    width?: number;
    height?: number;
  }>;
  markdown?: string;
  screenshot?: string;
}

export async function scrapeWebsite(url: string): Promise<ScrapedData> {
  try {
    // Fetch HTML
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);
    const baseUrl = new URL(url);

    // Extract basic meta
    const title = $('title').text().trim() || $('meta[property="og:title"]').attr('content') || '';
    const description = $('meta[name="description"]').attr('content') || 
                      $('meta[property="og:description"]').attr('content') || '';
    const keywords = $('meta[name="keywords"]').attr('content') || '';

    // Extract favicon
    let favicon = $('link[rel="icon"]').attr('href') || 
                  $('link[rel="shortcut icon"]').attr('href') || 
                  '/favicon.ico';
    if (favicon && !favicon.startsWith('http')) {
      favicon = new URL(favicon, baseUrl).href;
    }

    // Extract meta properties
    const metaProperties: Record<string, string> = {};
    $('meta').each((_, el) => {
      const name = $(el).attr('name') || $(el).attr('property');
      const content = $(el).attr('content');
      if (name && content) {
        metaProperties[name] = content;
      }
    });

    // Extract Open Graph properties
    const openGraphProperties: Record<string, string> = {};
    $('meta[property^="og:"]').each((_, el) => {
      const property = $(el).attr('property');
      const content = $(el).attr('content');
      if (property && content) {
        openGraphProperties[property] = content;
      }
    });

    // Extract Twitter properties
    const twitterProperties: Record<string, string> = {};
    $('meta[name^="twitter:"]').each((_, el) => {
      const name = $(el).attr('name');
      const content = $(el).attr('content');
      if (name && content) {
        twitterProperties[name] = content;
      }
    });

    // Extract links
    const links: Array<{ url: string; text: string; type: 'internal' | 'external' }> = [];
    $('a[href]').each((_, el) => {
      const href = $(el).attr('href');
      const text = $(el).text().trim();
      
      if (href && text) {
        try {
          const linkUrl = new URL(href, baseUrl);
          const type = linkUrl.hostname === baseUrl.hostname ? 'internal' : 'external';
          links.push({
            url: linkUrl.href,
            text: text.substring(0, 100), // Limit text length
            type
          });
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Extract images
    const images: Array<{ url: string; alt: string; width?: number; height?: number }> = [];
    $('img[src]').each((_, el) => {
      const src = $(el).attr('src');
      const alt = $(el).attr('alt') || '';
      const width = parseInt($(el).attr('width') || '0') || undefined;
      const height = parseInt($(el).attr('height') || '0') || undefined;
      
      if (src) {
        try {
          const imageUrl = new URL(src, baseUrl);
          images.push({
            url: imageUrl.href,
            alt,
            width,
            height
          });
        } catch (e) {
          // Skip invalid URLs
        }
      }
    });

    // Convert to markdown
    const turndownService = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced'
    });
    
    // Remove script and style tags for cleaner markdown
    $('script, style, nav, header, footer').remove();
    const cleanHtml = $('body').html() || html;
    const markdown = turndownService.turndown(cleanHtml);

    // Take screenshot
    const screenshot = await takeScreenshot(url);

    return {
      title,
      description,
      keywords,
      favicon,
      metaProperties,
      openGraphProperties,
      twitterProperties,
      links,
      images,
      markdown,
      screenshot
    };
  } catch (error) {
    console.error('Scraping error:', error);
    throw new Error(`Failed to scrape website: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function takeScreenshot(url: string): Promise<string> {
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    
    const screenshot = await page.screenshot({
      fullPage: true,
      type: 'png'
    });
    
    // Convert to base64
    return `data:image/png;base64,${(screenshot as Buffer).toString('base64')}`;
  } catch (error) {
    console.error('Screenshot error:', error);
    return '';
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
