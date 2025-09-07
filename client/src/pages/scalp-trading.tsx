import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ChartUpload } from "@/components/chart-upload";
import { RiskCalculator } from "@/components/risk-calculator";
import { FinancialDisclaimer } from "@/components/financial-disclaimer";
import { AnalysisModal } from "@/components/analysis-modal";
import { UpgradeModal } from "@/components/upgrade-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Info, Zap, Calendar, BarChart, Target, Activity } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function ScalpTrading() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("setup");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [chartPreview, setChartPreview] = useState<string | null>(null);
  const { user, incrementRequestCount, canAnalyze } = useAuth();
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
      
      // Get auth token from localStorage
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      const response = await fetch("/api/binary-options/analyze", {
        method: "POST",
        headers: {
          ...(token && { "Authorization": `Bearer ${token}` }),
        },
        body: formData,
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.message || errorData.error || errorData.reason || "Failed to analyze chart";
        console.log("API Error:", { status: response.status, errorData, errorMessage });
        throw new Error(errorMessage);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      // Increment request count immediately for UI feedback
      incrementRequestCount();
      
      // Convert binary options response to analysis format
      if (data.success && data.pair) {
        const binaryOptionsResult = {
          signal: data.signal === 'Compra' ? 'BUY' : 'SELL',
          signalConfidence: 85,
          entryZone: `${data.pair} - ${data.entryTime}`,
          currentPrice: data.pair,
          timeframe: "1min",
          pattern: `Opções Binárias - ${data.signal}`,
          reasoning: `Par: ${data.pair}\nSinal: ${data.signal}\nHorário de entrada: ${data.entryTime} (Horário de Brasília)\nExplicação: ${data.explanation}`,
          entryDetails: `SINAL PARA OPÇÕES BINÁRIAS\n\nPar: ${data.pair}\nSinal: ${data.signal}\nHorário: ${data.entryTime}\n\n${data.explanation}`,
          marketTrend: data.signal === 'Compra' ? 'UPTREND' : 'DOWNTREND',
          keyLevels: {
            support: data.pair,
            resistance: data.entryTime
          }
        };
        setAnalysisResult(binaryOptionsResult);
      } else {
        setAnalysisResult(data.analysis || data.analysisDetails);
      }
      setChartPreview(data.processedImage || chartPreview); // Use processed image if available
      setShowAnalysisModal(true);
      
      // Switch to history tab and invalidate cache
      setTimeout(() => {
        setActiveTab("history");
      }, 2000); // Show history after modal is closed
      
      toast({
        title: "Análise Concluída",
        description: "Sua análise foi salva no histórico!",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/analyses/${user.id}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/statistics/${user.id}`] });
    },
    onError: (error: any) => {
      // Check if it's a limit exceeded error (status 403 or 429 or specific messages)
      const isLimitError = error.message?.includes("Analysis limit reached") || 
                          error.message?.includes("Request limit reached") ||
                          error.message?.includes("limite de") ||
                          error.message?.includes("plano Gratuito") ||
                          error.message?.includes("429") || 
                          error.message?.includes("403");
      
      if (isLimitError) {
        setShowUpgradeModal(true);
        return;
      }
      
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
      // Check if user can analyze before processing
      if (!canAnalyze()) {
        setShowUpgradeModal(true);
        return;
      }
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

  const scalpTips = [
    {
      number: "1",
      text: t("trading.scalpTip1")
    },
    {
      number: "2", 
      text: t("trading.scalpTip2")
    },
    {
      number: "3",
      text: t("trading.scalpTip3")
    }
  ];

  // History Tab Component
  function HistoryTab({ userId, tradingType }: { userId: string; tradingType: string }) {
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 5;
    
    const { data: analyses, isLoading } = useQuery({
      queryKey: [`/api/analyses/${userId}`],
      enabled: !!userId
    });

    const filteredAnalyses = (analyses as any[])?.filter((analysis: any) => analysis.type === tradingType) || [];

    if (isLoading) {
      return (
        <div className="text-center py-8">
          <p className="text-gray-400">{t("common.loading")}...</p>
        </div>
      );
    }

    if (filteredAnalyses.length === 0) {
      return (
        <div className="text-center py-8">
          <Activity className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-sm sm:text-base mb-2">{t("trading.noHistoryYet")}</p>
          <p className="text-gray-500 text-xs sm:text-sm">{t("trading.startAnalyzing")}</p>
        </div>
      );
    }

    // Paginação
    const totalPages = Math.ceil(filteredAnalyses.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentAnalyses = filteredAnalyses.slice(startIndex, endIndex);

    const goToPage = (page: number) => {
      setCurrentPage(page);
    };

    const goToPrevious = () => {
      if (currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    };

    const goToNext = () => {
      if (currentPage < totalPages) {
        setCurrentPage(currentPage + 1);
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm sm:text-base">
            {t("trading.analysisHistory")} ({filteredAnalyses.length})
          </h3>
          <div className="text-xs text-gray-400">
            Página {currentPage} de {totalPages}
          </div>
        </div>
        
        <div className="grid gap-4">
          {currentAnalyses.map((analysis: any) => (
            <Card key={analysis.id} className="border border-border">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Data e Tipo */}
                  <div className="space-y-2">
                    <div className="flex items-center text-xs text-gray-400">
                      <Calendar className="w-3 h-3 mr-1" />
                      {format(new Date(analysis.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                    </div>
                    <div className="flex items-center">
                      <BarChart className="w-4 h-4 mr-2 text-primary" />
                      <span className="font-medium text-sm">{analysis.pattern || "Padrão não identificado"}</span>
                    </div>
                  </div>
                  
                  {/* Confiança e Recomendação */}
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Target className="w-4 h-4 mr-2 text-green-500" />
                      <span className="text-sm">
                        Confiança: <span className="font-bold">{analysis.confidence || 0}%</span>
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {analysis.recommendation || "Sem recomendação"}
                    </div>
                  </div>
                  
                  {/* Preços */}
                  <div className="space-y-1 text-xs">
                    {analysis.entryPrice && (
                      <div>Entrada: <span className="font-mono">${analysis.entryPrice}</span></div>
                    )}
                    {analysis.stopLoss && (
                      <div>Stop: <span className="font-mono text-red-400">${analysis.stopLoss}</span></div>
                    )}
                    {analysis.takeProfit && (
                      <div>Target: <span className="font-mono text-green-400">${analysis.takeProfit}</span></div>
                    )}
                    {analysis.riskReward && (
                      <div>R/R: <span className="font-bold">{analysis.riskReward}</span></div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Barra de navegação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-2 mt-6">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrevious}
              disabled={currentPage === 1}
              className="text-xs"
              data-testid="button-previous-page"
            >
              Anterior
            </Button>
            
            <div className="flex space-x-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant={currentPage === page ? "default" : "outline"}
                  size="sm"
                  onClick={() => goToPage(page)}
                  className="w-8 h-8 p-0 text-xs"
                  data-testid={`button-page-${page}`}
                >
                  {page}
                </Button>
              ))}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={goToNext}
              disabled={currentPage === totalPages}
              className="text-xs"
              data-testid="button-next-page"
            >
              Próximo
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold ml-10 sm:ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.scalpTrading")}</h1>
            <div className="flex lg:hidden items-center space-x-2">
              <LanguageSwitcher />
            </div>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-3 sm:p-4 lg:p-6 lg:pl-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-4 lg:mb-6">
              <FinancialDisclaimer />
            </div>
            
            {/* Layout otimizado - sidebar removida pois não é necessária */}
            <div className="w-full max-w-6xl mx-auto">
              {/* Chart Analysis */}
              <Card className="border border-border">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex flex-col space-y-4 mb-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold">{t("nav.scalpTrading")}</h2>
                      <div className="flex flex-col xs:flex-row space-y-2 xs:space-y-0 xs:space-x-2">
                        <Button
                          variant={activeTab === "setup" ? "default" : "secondary"}
                          onClick={() => setActiveTab("setup")}
                          className="w-full xs:w-auto text-sm"
                          data-testid="button-trade-setup"
                        >
                          {t("trading.tradeSetup")}
                        </Button>
                        <Button
                          variant={activeTab === "history" ? "default" : "secondary"}
                          onClick={() => setActiveTab("history")}
                          className="w-full xs:w-auto text-sm"
                          data-testid="button-history"
                        >
                          {t("trading.history")}
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-gray-400 text-sm sm:text-base">
                      {t("trading.scalpDescription")}
                    </p>
                  </div>
                  
                  {/* Chart Information */}
                  <div className="bg-secondary/50 rounded-lg p-3 sm:p-4 mb-6">
                    <h3 className="font-semibold mb-2 flex items-center text-sm sm:text-base">
                      <Info className="w-4 h-4 mr-2 text-primary flex-shrink-0" />
                      {t("trading.chartAnalysisInfo")}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-400">
                      Faça upload dos seus gráficos para análise técnica com IA, reconhecimento de padrões e recomendações de trade baseadas em estratégias comprovadas de scalp trading
                    </p>
                  </div>
                  
                  {/* Chart Upload */}
                  <div className="w-full">
                    {activeTab === "setup" && (
                      <ChartUpload
                        onFileSelect={handleFileSelect}
                        onAnalyze={handleAnalyze}
                        isAnalyzing={analysisMutation.isPending}
                        canAnalyze={canAnalyze()}
                        onLimitExceeded={() => setShowUpgradeModal(true)}
                      />
                    )}
                    
                    {activeTab === "history" && (
                      <HistoryTab userId={user.id} tradingType="scalp" />
                    )}
                  </div>
                </CardContent>
              </Card>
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

      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
      />
    </div>
  );
}
