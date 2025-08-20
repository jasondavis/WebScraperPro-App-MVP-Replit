import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Link } from "lucide-react";
import { urlAnalysisRequestSchema, type UrlAnalysisRequest } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface UrlInputProps {
  onAnalysisStart: (analysisId: string) => void;
}

export function UrlInput({ onAnalysisStart }: UrlInputProps) {
  const { toast } = useToast();
  
  const form = useForm<UrlAnalysisRequest>({
    resolver: zodResolver(urlAnalysisRequestSchema),
    defaultValues: {
      url: "",
    },
  });

  const startAnalysisMutation = useMutation({
    mutationFn: async (data: UrlAnalysisRequest) => {
      const response = await apiRequest("POST", "/api/analysis", data);
      return response.json();
    },
    onSuccess: (data) => {
      onAnalysisStart(data.analysisId);
      toast({
        title: "Analysis Started",
        description: "Website analysis is in progress. This may take a few moments.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Failed to start analysis",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UrlAnalysisRequest) => {
    startAnalysisMutation.mutate(data);
  };

  return (
    <Card className="mb-8">
      <CardContent className="pt-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-end space-x-4">
          <div className="flex-1">
            <Label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
              Website URL to analyze
            </Label>
            <div className="relative">
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                className="pl-4 pr-12 py-3 font-mono"
                data-testid="input-url"
                {...form.register("url")}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                <Link className="h-4 w-4 text-gray-400" />
              </div>
            </div>
            {form.formState.errors.url && (
              <p className="mt-1 text-sm text-red-600">{form.formState.errors.url.message}</p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Enter a valid URL to start comprehensive website analysis
            </p>
          </div>
          <Button
            type="submit"
            disabled={startAnalysisMutation.isPending}
            className="px-8 py-3 h-12"
            data-testid="button-analyze"
          >
            <Search className="mr-2 h-4 w-4" />
            {startAnalysisMutation.isPending ? "Analyzing..." : "Analyze"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
