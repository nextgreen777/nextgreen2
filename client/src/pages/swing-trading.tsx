import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ChartUpload } from "@/components/chart-upload";
import { RiskCalculator } from "@/components/risk-calculator";
import { FinancialDisclaimer } from "@/components/financial-disclaimer";
import { AnalysisModal } from "@/components/analysis-modal";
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
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [chartPreview, setChartPreview] = useState<string | null>(null);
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
      formData.append("chart", file);
      formData.append("type", "swing");
      
      // Get auth token from localStorage
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      const response = await fetch("/api/analyses", {
        method: "POST",
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.reason || "Failed to analyze chart");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setAnalysisResult(data.analysis || data.analysisDetails);
      setChartPreview(data.processedImage || chartPreview); // Use processed image if available
      setShowAnalysisModal(true);
      toast({
        title: "Análise Concluída",
        description: "Sua análise de gráfico está pronta!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/analyses", user.id] });
    },
    onError: (error: any) => {
      let title = "Erro na Análise";
      let description = error.message || "Erro ao analisar o gráfico. Tente novamente.";
      
      // Check if it's an image validation error and show specific reason
      if (error.message?.includes("Imagem inválida") || error.message?.includes("não parece ser")) {
        title = "⚠️ Imagem Rejeitada";
        // Use the specific error message from the API
        description = error.message;
      }
      
      toast({
        title,
        description,
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = () => {
    if (selectedFile) {
      analysisMutation.mutate(selectedFile);
    }
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    // Create preview for the modal
    const reader = new FileReader();
    reader.onload = (e) => {
      setChartPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const swingTips = [
    {
      number: "1",
      text: t("trading.swingTip1")
    },
    {
      number: "2", 
      text: t("trading.swingTip2")
    },
    {
      number: "3",
      text: t("trading.swingTip3")
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 lg:ml-64">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-0" data-testid="text-page-title">{t("nav.swingTrading")}</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <FinancialDisclaimer />
            
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                {/* Chart Analysis */}
                <Card className="border border-border p-4 lg:p-6 mb-6">
                  <CardContent className="p-0">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                      <h2 className="text-lg lg:text-xl font-semibold">{t("nav.swingTrading")}</h2>
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        <Button
                          variant={activeTab === "setup" ? "default" : "secondary"}
                          onClick={() => setActiveTab("setup")}
                          className="w-full sm:w-auto"
                          data-testid="button-trade-setup"
                        >
                          {t("trading.tradeSetup")}
                        </Button>
                        <Button
                          variant={activeTab === "history" ? "default" : "secondary"}
                          onClick={() => setActiveTab("history")}
                          className="w-full sm:w-auto"
                          data-testid="button-history"
                        >
                          {t("trading.history")}
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-gray-400 mb-6">
                      {t("trading.swingDescription")}
                    </p>
                    
                    {/* Chart Information */}
                    <div className="bg-secondary/50 rounded-lg p-4 mb-6">
                      <h3 className="font-semibold mb-2 flex items-center">
                        <Info className="w-4 h-4 mr-2 text-primary" />
                        {t("trading.chartAnalysisInfo")}
                      </h3>
                      <p className="text-sm text-gray-400">
                        {t("trading.chartAnalysisDesc")}
                      </p>
                    </div>
                    
                    {/* Chart Upload */}
                    {activeTab === "setup" && (
                      <ChartUpload
                        onFileSelect={handleFileSelect}
                        onAnalyze={handleAnalyze}
                        isAnalyzing={analysisMutation.isPending}
                      />
                    )}
                    
                    {activeTab === "history" && (
                      <div className="text-center py-12">
                        <p className="text-gray-400">{t("trading.noHistoryYet")}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                {/* <RiskCalculator tradingType="swing" /> */}
                
                {/* Swing Trading Tips */}
                <Card className="border border-border p-6">
                  <CardContent className="p-0">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Map className="w-5 h-5 mr-2 text-primary" />
                      {t("trading.swingTips")}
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

      {/* Analysis Modal */}
      {analysisResult && (
        <AnalysisModal
          isOpen={showAnalysisModal}
          onClose={() => setShowAnalysisModal(false)}
          analysis={analysisResult}
          chartImage={chartPreview || undefined}
        />
      )}
    </div>
  );
}
