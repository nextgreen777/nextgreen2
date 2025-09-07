import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, UserCheck, TrendingUp, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { FinancialDisclaimer } from "@/components/financial-disclaimer";
import { ChartUpload } from "@/components/chart-upload";
import { AnalysisModal } from "@/components/analysis-modal";
import { AnalysisLoadingModal } from "@/components/analysis-loading-modal";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { UpgradeModal } from "@/components/upgrade-modal";

export default function TradeReviews() {
  const [, setLocation] = useLocation();
  const { user, canAnalyze } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [tradeDescription, setTradeDescription] = useState("");
  const [tradeType, setTradeType] = useState("swing");
  const [outcome, setOutcome] = useState("win");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showLoadingModal, setShowLoadingModal] = useState(false);
  const [chartPreview, setChartPreview] = useState<string | null>(null);
  const queryClient = useQueryClient();

  if (!user) {
    setLocation("/");
    return null;
  }

  const analysisMutation = useMutation({
    mutationFn: async (file: File) => {
      // Show loading modal immediately
      setShowLoadingModal(true);
      
      const formData = new FormData();
      formData.append("chart", file);
      formData.append("type", "trade-review");
      formData.append("tradeDescription", tradeDescription);
      formData.append("tradeType", tradeType);
      formData.append("outcome", outcome);
      
      // Get auth token from localStorage
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      const response = await fetch("/api/trade-review", {
        method: "POST",
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || errorData.reason || "Failed to analyze trade");
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      setShowLoadingModal(false);
      setAnalysisResult(data.analysis || data.analysisDetails);
      setChartPreview(data.processedImage || chartPreview);
      setShowAnalysisModal(true);
      toast({
        title: "Análise de Trade Concluída",
        description: "Sua análise educativa está pronta!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/trade-reviews", user?.id] });
    },
    onError: (error: any) => {
      setShowLoadingModal(false);
      
      let title = "Erro na Análise";
      let description = error.message || "Erro ao analisar o trade. Tente novamente.";
      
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

  const handleAnalyzeTrade = async () => {
    if (!selectedFile || !tradeDescription) {
      toast({
        title: t("tradeReview.missingInfo"),
        description: t("tradeReview.uploadAndDescribe"),
        variant: "destructive",
      });
      return;
    }

    // Check if user can analyze before processing
    if (!canAnalyze()) {
      setShowUpgradeModal(true);
      return;
    }

    analysisMutation.mutate(selectedFile);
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

  const analysisFeatures = [
    {
      icon: Search,
      title: t("tradeReview.patternRecognition"),
      description: t("tradeReview.identifyPatterns")
    },
    {
      icon: UserCheck,
      title: t("tradeReview.personalizedAdvice"),
      description: t("tradeReview.tailoredRecommendations")
    },
    {
      icon: TrendingUp,
      title: t("tradeReview.riskAnalysis"),
      description: t("tradeReview.optimizeRisk")
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.tradeReviews")}</h1>
            <div className="flex lg:hidden items-center space-x-2">
              <LanguageSwitcher />
            </div>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6 lg:pl-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-2xl lg:text-3xl font-bold mb-2">{t("nav.tradeReviews")}</h2>
              <p className="text-gray-400">
                {t("tradeReview.uploadDesc")}
              </p>
            </div>
            
            <FinancialDisclaimer />
            
            {/* Trade Analysis Section */}
            <Card className="border border-border p-4 lg:p-6 mb-6">
              <CardContent className="p-0">
                <h3 className="text-lg lg:text-xl font-semibold mb-4 flex items-center">
                  <Search className="w-5 h-5 mr-2 text-primary" />
                  {t("tradeReview.tradeAnalysis")}
                </h3>
                <p className="text-gray-400 mb-4 lg:mb-6 text-sm lg:text-base">
                  {t("tradeReview.submitDesc")}
                </p>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                  <div>
                    <h4 className="font-medium mb-3 lg:mb-4 text-sm lg:text-base">{t("tradeReview.uploadImage")}</h4>
                    <ChartUpload 
                      onFileSelect={handleFileSelect} 
                      canAnalyze={canAnalyze()}
                      onLimitExceeded={() => setShowUpgradeModal(true)}
                    />
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3 lg:mb-4 text-sm lg:text-base">{t("tradeReview.describeTrade")}</h4>
                    <Textarea
                      rows={4}
                      placeholder={t("tradeReview.placeholderDesc")}
                      value={tradeDescription}
                      onChange={(e) => setTradeDescription(e.target.value)}
                      className="resize-none mb-4 text-sm lg:text-base"
                      data-testid="textarea-trade-description"
                    />
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="trade-type">{t("journal.type")}</Label>
                        <Select value={tradeType} onValueChange={setTradeType}>
                          <SelectTrigger data-testid="select-trade-type">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="swing">{t("nav.swingTrading")}</SelectItem>
                            <SelectItem value="scalp">{t("nav.scalpTrading")}</SelectItem>
                            <SelectItem value="day">{t("settings.dayTrading")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="outcome">{t("tradeReview.outcome")}</Label>
                        <Select value={outcome} onValueChange={setOutcome}>
                          <SelectTrigger data-testid="select-outcome">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="win">{t("tradeReview.win")}</SelectItem>
                            <SelectItem value="loss">{t("tradeReview.loss")}</SelectItem>
                            <SelectItem value="breakeven">{t("tradeReview.breakeven")}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:justify-end mt-4 lg:mt-6">
                  <Button
                    onClick={() => {
                      if (!canAnalyze()) {
                        setShowUpgradeModal(true);
                        return;
                      }
                      handleAnalyzeTrade();
                    }}
                    disabled={analysisMutation.isPending}
                    className="w-full sm:w-auto text-sm lg:text-base px-4 lg:px-6 py-2 lg:py-3"
                    data-testid="button-analyze-trade"
                  >
                    {!canAnalyze() ? "Limite Atingido - Upgrade Necessário" :
                     analysisMutation.isPending ? t("tradeReview.analyzing") : t("tradeReview.analyzeMyTrade")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Analysis Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6">
              {analysisFeatures.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-4 lg:p-6 border border-border text-center">
                    <CardContent className="p-0">
                      <div className="bg-primary/20 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <feature.icon className="w-6 h-6 text-primary" />
                      </div>
                      <h4 className="font-semibold mb-2 text-sm lg:text-base" data-testid={`text-feature-title-${index}`}>
                        {feature.title}
                      </h4>
                      <p className="text-gray-400 text-xs lg:text-sm" data-testid={`text-feature-desc-${index}`}>
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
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

      {/* Analysis Loading Modal */}
      <AnalysisLoadingModal
        isOpen={showLoadingModal}
        onClose={() => setShowLoadingModal(false)}
      />

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
      />
    </div>
  );
}
