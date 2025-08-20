import { useState } from "react";
import { UrlInput } from "@/components/url-input";
import { AnalysisResults } from "@/components/analysis-results";
import { LoadingOverlay } from "@/components/loading-overlay";
import { Button } from "@/components/ui/button";
import { Globe, Download, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const handleAnalysisStart = (id: string) => {
    setAnalysisId(id);
    setIsAnalyzing(true);
  };

  const handleAnalysisComplete = () => {
    setIsAnalyzing(false);
  };

  const handleExport = async () => {
    if (!analysisId) return;
    
    try {
      const response = await fetch(`/api/analysis/${analysisId}/export`);
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `website-analysis-${analysisId}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Export Complete",
        description: "Analysis data has been downloaded successfully.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export analysis data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setAnalysisId(null);
    setIsAnalyzing(false);
    toast({
      title: "Cleared",
      description: "Analysis results have been cleared.",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Globe className="text-primary text-2xl" />
              <h1 className="text-xl font-semibold text-gray-900">WebScraper Pro</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={handleExport}
                disabled={!analysisId}
                data-testid="button-export"
              >
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
              <Button
                variant="outline"
                onClick={handleClear}
                disabled={!analysisId}
                data-testid="button-clear"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UrlInput onAnalysisStart={handleAnalysisStart} />
        
        {analysisId && (
          <AnalysisResults 
            analysisId={analysisId} 
            onAnalysisComplete={handleAnalysisComplete}
          />
        )}
      </div>

      {isAnalyzing && <LoadingOverlay />}
    </div>
  );
}
