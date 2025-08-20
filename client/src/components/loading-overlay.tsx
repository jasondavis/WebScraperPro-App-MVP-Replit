import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

export function LoadingOverlay() {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center" data-testid="loading-overlay">
      <Card className="max-w-md w-full mx-4">
        <CardContent className="p-8">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Analyzing Website</h3>
            <p className="text-sm text-gray-600 mb-4" data-testid="text-current-step">
              Processing website content and generating insights...
            </p>
            <Progress value={65} className="w-full" data-testid="progress-analysis" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
