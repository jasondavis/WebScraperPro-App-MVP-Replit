import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { 
  Gauge, 
  Tags, 
  Link, 
  Image as ImageIcon, 
  Bot, 
  Camera, 
  Code,
  Copy,
  ExternalLink,
  Check,
  Clock,
  Brain
} from "lucide-react";
import { type Analysis } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface AnalysisResultsProps {
  analysisId: string;
  onAnalysisComplete: () => void;
}

export function AnalysisResults({ analysisId, onAnalysisComplete }: AnalysisResultsProps) {
  const { toast } = useToast();
  const [linkFilter, setLinkFilter] = useState("");
  const [imageFilter, setImageFilter] = useState("");

  const { data: analysis, isLoading } = useQuery<Analysis>({
    queryKey: ["/api/analysis", analysisId],
    refetchInterval: (query) => {
      if (query.state.status === 'success' && query.state.data) {
        const data = query.state.data;
        if (data.analysisStatus === "completed" || data.analysisStatus === "failed") {
          return false;
        }
      }
      return 2000; // Poll every 2 seconds while processing
    },
  });

  useEffect(() => {
    if (analysis?.analysisStatus === "completed") {
      onAnalysisComplete();
    }
  }, [analysis?.analysisStatus, onAnalysisComplete]);

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      });
    }
  };

  if (isLoading || !analysis) {
    return <div data-testid="loading-results">Loading analysis results...</div>;
  }

  if (analysis.analysisStatus === "failed") {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center text-red-600">
            Analysis failed. Please try again with a different URL.
          </div>
        </CardContent>
      </Card>
    );
  }

  const filteredLinks = (analysis.links || []).filter(link =>
    link.text.toLowerCase().includes(linkFilter.toLowerCase()) ||
    link.url.toLowerCase().includes(linkFilter.toLowerCase())
  );

  const filteredImages = (analysis.images || []).filter(image =>
    image.alt.toLowerCase().includes(imageFilter.toLowerCase()) ||
    image.url.toLowerCase().includes(imageFilter.toLowerCase())
  );

  const internalLinks = (analysis.links || []).filter(link => link.type === "internal");
  const externalLinks = (analysis.links || []).filter(link => link.type === "external");

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Quick Overview */}
      <Card data-testid="quick-overview">
        <CardHeader className="bg-gray-50 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center">
              <Gauge className="mr-3 text-primary" />
              Quick Overview
            </h2>
            <Badge variant="secondary" className="bg-success text-white">
              <Check className="mr-1 h-3 w-3" />
              Complete
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center space-x-4">
              {analysis.favicon ? (
                <img 
                  src={analysis.favicon} 
                  alt="Favicon" 
                  className="w-12 h-12 rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-gray-200 flex items-center justify-center">
                  <ImageIcon className="h-6 w-6 text-gray-400" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-900" data-testid="text-site-title">
                  {analysis.title || "No title"}
                </p>
                <p className="text-xs text-gray-500" data-testid="text-site-domain">
                  {new URL(analysis.url).hostname}
                </p>
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900" data-testid="text-total-links">
                {analysis.links?.length || 0}
              </div>
              <div className="text-sm text-gray-500">Total Links</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900" data-testid="text-total-images">
                {analysis.images?.length || 0}
              </div>
              <div className="text-sm text-gray-500">Images Found</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Results */}
      <Card data-testid="tabbed-results">
        <Tabs defaultValue="meta" className="w-full">
          <TabsList className="border-b w-full h-auto p-0 bg-transparent justify-start rounded-none">
            <TabsTrigger 
              value="meta" 
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-meta"
            >
              <Tags className="mr-2 h-4 w-4" />
              Meta Data
            </TabsTrigger>
            <TabsTrigger 
              value="links"
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-links"
            >
              <Link className="mr-2 h-4 w-4" />
              Links ({analysis.links?.length || 0})
            </TabsTrigger>
            <TabsTrigger 
              value="images"
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-images"
            >
              <ImageIcon className="mr-2 h-4 w-4" />
              Images ({analysis.images?.length || 0})
            </TabsTrigger>
            <TabsTrigger 
              value="summary"
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-summary"
            >
              <Bot className="mr-2 h-4 w-4" />
              AI Summary
            </TabsTrigger>
            <TabsTrigger 
              value="screenshot"
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-screenshot"
            >
              <Camera className="mr-2 h-4 w-4" />
              Screenshot
            </TabsTrigger>
            <TabsTrigger 
              value="markdown"
              className="data-[state=active]:bg-blue-50 data-[state=active]:text-primary data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
              data-testid="tab-markdown"
            >
              <Code className="mr-2 h-4 w-4" />
              Markdown
            </TabsTrigger>
          </TabsList>

          <div className="p-6">
            <TabsContent value="meta" className="space-y-6" data-testid="content-meta">
              {/* Basic Meta Properties */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-semibold text-gray-900">Basic Meta Properties</h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(
                      `Title: ${analysis.title}\nDescription: ${analysis.description}\nKeywords: ${analysis.keywords}`,
                      "Meta properties"
                    )}
                    data-testid="button-copy-meta"
                  >
                    <Copy className="mr-1 h-3 w-3" />
                    Copy
                  </Button>
                </div>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-1 text-sm font-medium text-gray-700">Title:</div>
                    <div className="lg:col-span-2 text-sm text-gray-900 font-mono" data-testid="text-title">
                      {analysis.title || "Not found"}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-1 text-sm font-medium text-gray-700">Description:</div>
                    <div className="lg:col-span-2 text-sm text-gray-900" data-testid="text-description">
                      {analysis.description || "Not found"}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-1 text-sm font-medium text-gray-700">Keywords:</div>
                    <div className="lg:col-span-2 text-sm text-gray-900 font-mono" data-testid="text-keywords">
                      {analysis.keywords || "Not found"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Open Graph Properties */}
              {Object.keys(analysis.openGraphProperties || {}).length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-semibold text-gray-900">Open Graph Properties</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(
                        JSON.stringify(analysis.openGraphProperties, null, 2),
                        "Open Graph properties"
                      )}
                      data-testid="button-copy-og"
                    >
                      <Copy className="mr-1 h-3 w-3" />
                      Copy
                    </Button>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    {Object.entries(analysis.openGraphProperties || {}).map(([key, value]) => (
                      <div key={key} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-1 text-sm font-medium text-gray-700">{key}:</div>
                        <div className="lg:col-span-2 text-sm text-gray-900 font-mono break-all">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggested Tags */}
              {(analysis.suggestedTags || []).length > 0 && (
                <div>
                  <h3 className="text-base font-semibold text-gray-900 mb-4">AI-Generated Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {(analysis.suggestedTags || []).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="links" className="space-y-6" data-testid="content-links">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Input
                    placeholder="Filter links..."
                    value={linkFilter}
                    onChange={(e) => setLinkFilter(e.target.value)}
                    className="w-64"
                    data-testid="input-filter-links"
                  />
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Internal: {internalLinks.length}
                  </Badge>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                    External: {externalLinks.length}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                {filteredLinks.slice(0, 20).map((link, index) => (
                  <Card key={index} className="hover:bg-gray-50">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-3 mb-2">
                            <Badge 
                              variant="secondary" 
                              className={link.type === "internal" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}
                            >
                              {link.type === "internal" ? "Internal" : "External"}
                            </Badge>
                            <a
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:text-blue-700 text-sm font-medium font-mono truncate flex items-center"
                              data-testid={`link-${index}`}
                            >
                              {link.url}
                              <ExternalLink className="ml-1 h-3 w-3" />
                            </a>
                          </div>
                          <p className="text-sm text-gray-600">{link.text}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(link.url, "Link")}
                          data-testid={`button-copy-link-${index}`}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {filteredLinks.length > 20 && (
                  <div className="text-center pt-4">
                    <p className="text-sm text-gray-500">
                      Showing 20 of {filteredLinks.length} links
                    </p>
                  </div>
                )}

                {filteredLinks.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No links found matching your filter.
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="images" className="space-y-6" data-testid="content-images">
              <div className="flex items-center justify-between">
                <Input
                  placeholder="Filter images..."
                  value={imageFilter}
                  onChange={(e) => setImageFilter(e.target.value)}
                  className="w-64"
                  data-testid="input-filter-images"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredImages.slice(0, 12).map((image, index) => (
                  <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow">
                    <div className="aspect-video bg-gray-100 flex items-center justify-center">
                      <img
                        src={image.url}
                        alt={image.alt}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtc2l6ZT0iMTgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIiBmaWxsPSIjOTk5Ij5JbWFnZSBub3QgZm91bmQ8L3RleHQ+PC9zdmc+';
                        }}
                        data-testid={`img-${index}`}
                      />
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-gray-500 truncate">
                          {image.url.split('/').pop() || 'image'}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(image.url, "Image URL")}
                          data-testid={`button-copy-image-${index}`}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        {image.width && image.height 
                          ? `${image.width} × ${image.height}px`
                          : "Dimensions unknown"}
                      </p>
                      <p className="text-xs text-gray-500 font-mono truncate">
                        Alt: "{image.alt || "No alt text"}"
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredImages.length > 12 && (
                <div className="text-center pt-4">
                  <p className="text-sm text-gray-500">
                    Showing 12 of {filteredImages.length} images
                  </p>
                </div>
              )}

              {filteredImages.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No images found matching your filter.
                </div>
              )}
            </TabsContent>

            <TabsContent value="summary" className="space-y-6" data-testid="content-summary">
              {analysis.aiSummary ? (
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center mb-4">
                    <Bot className="text-2xl text-primary mr-3" />
                    <h3 className="text-lg font-semibold text-gray-900">AI-Generated Summary</h3>
                    <Badge className="ml-auto bg-primary text-white">GPT-4 Analysis</Badge>
                  </div>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 leading-relaxed whitespace-pre-wrap" data-testid="text-ai-summary">
                      {analysis.aiSummary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span><Clock className="mr-1 h-3 w-3 inline" />Analysis complete</span>
                      <span><Brain className="mr-1 h-3 w-3 inline" />AI-powered</span>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => copyToClipboard(analysis.aiSummary!, "AI Summary")}
                      data-testid="button-copy-summary"
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Summary
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  AI summary is not available for this analysis.
                </div>
              )}
            </TabsContent>

            <TabsContent value="screenshot" className="space-y-6" data-testid="content-screenshot">
              {analysis.screenshot ? (
                <div className="text-center">
                  <div className="bg-gray-100 rounded-xl border-2 border-dashed border-gray-300 p-8">
                    <div className="mx-auto max-w-4xl bg-white rounded-lg shadow-xl overflow-hidden">
                      <div className="h-6 bg-gray-200 flex items-center px-4 space-x-2">
                        <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                        <div className="ml-4 flex-1 h-2 bg-gray-300 rounded text-xs text-gray-600 text-left px-2 font-mono">
                          {new URL(analysis.url).hostname}
                        </div>
                      </div>
                      <img
                        src={analysis.screenshot}
                        alt="Website screenshot"
                        className="w-full h-auto"
                        data-testid="img-screenshot"
                      />
                    </div>
                    <div className="mt-6 flex items-center justify-center space-x-4">
                      <Button
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = analysis.screenshot!;
                          link.download = `screenshot-${analysisId}.png`;
                          link.click();
                        }}
                        data-testid="button-download-screenshot"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Download Screenshot
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Screenshot is not available for this analysis.
                </div>
              )}
            </TabsContent>

            <TabsContent value="markdown" className="space-y-6" data-testid="content-markdown">
              {analysis.markdown ? (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Markdown Conversion</h3>
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={() => copyToClipboard(analysis.markdown!, "Markdown content")}
                        data-testid="button-copy-markdown"
                      >
                        <Copy className="mr-2 h-4 w-4" />
                        Copy All
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          const blob = new Blob([analysis.markdown!], { type: 'text/markdown' });
                          const url = URL.createObjectURL(blob);
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = `website-content-${analysisId}.md`;
                          link.click();
                          URL.revokeObjectURL(url);
                        }}
                        data-testid="button-download-markdown"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                  <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto">
                    <pre className="text-sm text-gray-300 font-mono leading-relaxed whitespace-pre-wrap" data-testid="text-markdown">
                      {analysis.markdown}
                    </pre>
                  </div>
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <div className="text-blue-500 mr-2">ℹ️</div>
                        <p className="text-sm text-blue-800">
                          This markdown conversion preserves the webpage structure while making it readable and portable.
                          Images are converted to reference links, and navigation elements are simplified.
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  Markdown conversion is not available for this analysis.
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </Card>
    </div>
  );
}
