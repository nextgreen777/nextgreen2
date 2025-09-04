import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ChartUpload } from "@/components/chart-upload";
import { RiskCalculator } from "@/components/risk-calculator";
import { FinancialDisclaimer } from "@/components/financial-disclaimer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Info, Map } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function SwingTrading() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("setup");
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  if (!user) {
    setLocation("/");
    return null;
  }

  const analysisMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      
      // In a real app, you'd upload the file and get a URL
      const mockImageUrl = URL.createObjectURL(file);
      
      const response = await apiRequest("POST", "/api/analyses", {
        userId: user.id,
        type: "swing",
        imageUrl: mockImageUrl,
      });
      
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Analysis Complete!",
        description: `Found ${data.pattern} pattern with ${data.confidence}% confidence.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/analyses", user.id] });
    },
    onError: () => {
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze the chart. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (selectedFile) {
      analysisMutation.mutate(selectedFile);
    }
  };

  const swingTips = [
    {
      number: "1",
      text: "Upload a chart to analyze setups for ultra-short term trades."
    },
    {
      number: "2", 
      text: "Scalp trades are typically held for seconds to minutes and focus on small, quick movements."
    },
    {
      number: "3",
      text: "Use 1-minute timeframes and focus on price movements."
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        {/* Topbar */}
        <div className="surface-1 px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold" data-testid="text-page-title">{t("nav.swingTrading")}</h1>
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <FinancialDisclaimer />
            
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {/* Chart Analysis */}
                <Card className="border border-border p-6 mb-6">
                  <CardContent className="p-0">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-xl font-semibold">Swing Trading</h2>
                      <div className="flex space-x-2">
                        <Button
                          variant={activeTab === "setup" ? "default" : "secondary"}
                          onClick={() => setActiveTab("setup")}
                          data-testid="button-trade-setup"
                        >
                          Trade Setup
                        </Button>
                        <Button
                          variant={activeTab === "history" ? "default" : "secondary"}
                          onClick={() => setActiveTab("history")}
                          data-testid="button-history"
                        >
                          History
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-gray-400 mb-6">
                      Analyze charts for multi-day to multi-week trade opportunities
                    </p>
                    
                    {/* Chart Information */}
                    <div className="bg-secondary/50 rounded-lg p-4 mb-6">
                      <h3 className="font-semibold mb-2 flex items-center">
                        <Info className="w-4 h-4 mr-2 text-primary" />
                        Chart Analysis Information
                      </h3>
                      <p className="text-sm text-gray-400">
                        Our proprietary pattern recognition technology analyzes your trading charts to identify 
                        key patterns and trading opportunities. For best results, upload clear images with 
                        visible price action and indicators.
                      </p>
                    </div>
                    
                    {/* Chart Upload */}
                    {activeTab === "setup" && (
                      <ChartUpload
                        onFileSelect={setSelectedFile}
                        onAnalyze={handleAnalyze}
                        isAnalyzing={analysisMutation.isPending}
                      />
                    )}
                    
                    {activeTab === "history" && (
                      <div className="text-center py-12">
                        <p className="text-gray-400">No analysis history yet. Upload a chart to get started!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                <RiskCalculator tradingType="swing" />
                
                {/* Swing Trading Tips */}
                <Card className="border border-border p-6">
                  <CardContent className="p-0">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Map className="w-5 h-5 mr-2 text-primary" />
                      Swing Trading Tips
                    </h3>
                    
                    <div className="space-y-4">
                      {swingTips.map((tip, index) => (
                        <div key={tip.number} className="flex items-start">
                          <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center mr-3 mt-0.5">
                            <span className="text-xs font-bold text-primary">{tip.number}</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium" data-testid={`text-tip-${index}`}>
                              {tip.text}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
