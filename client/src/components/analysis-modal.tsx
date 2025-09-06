import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, Target, BarChart3, ZoomIn, X, Shield, Brain, Clock, AlertTriangle, Lightbulb, TrendingUp as Analytics, DollarSign, Activity } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { useTradingTracking } from "@/hooks/useMetaPixel";
import { metaPixel } from "@/services/metaPixel";

interface AnalysisResult {
  signal: 'BUY' | 'SELL' | 'HOLD';
  signalConfidence: number;
  entryZone: string;
  currentPrice: string;
  timeframe: string;
  pattern: string;
  reasoning: string;
  entryDetails: string;
  marketTrend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
  keyLevels: {
    support: string;
    resistance: string;
    pivotPoint?: string;
  };
  riskManagement?: {
    stopLoss: string;
    takeProfit: string;
    riskReward: string;
    positionSize?: string;
  };
  technicalAnalysis?: {
    movingAverages?: string;
    momentum?: string;
    volume?: string;
    volatilidade?: string;
    priceAction?: string;
  };
  professionalInsights?: {
    marketStructure?: string;
    sessionAnalysis?: string;
    tips?: string[];
    risks?: string;
    alternativeScenario?: string;
  };
  executionPlan?: {
    entryConditions?: string;
    monitoringPoints?: string;
    exitStrategy?: string;
    timeHorizon?: string;
  };
}

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: AnalysisResult;
  chartImage?: string;
}

export function AnalysisModal({ isOpen, onClose, analysis, chartImage }: AnalysisModalProps) {
  const { t } = useLanguage();
  const [showImageModal, setShowImageModal] = useState(false);
  const { trackAnalysisCompleted } = useTradingTracking();

  // Track quando modal é aberto com análise
  useEffect(() => {
    if (isOpen && analysis) {
      // Rastrear visualização da análise como conteúdo valioso
      metaPixel.trackViewContent(
        `Chart Analysis - ${analysis.signal}`,
        'Trading Analysis',
        {
          signal: analysis.signal,
          confidence: analysis.signalConfidence,
          pattern: analysis.pattern,
          trend: analysis.marketTrend,
          action: 'analysis_opened'
        }
      );
      
      // Determinar trading type baseado no timeframe ou outros fatores
      const tradingType = analysis.timeframe === '1min' ? 'scalp' : 'swing';
      trackAnalysisCompleted(tradingType, analysis.signal, analysis.signalConfidence);
    }
  }, [isOpen, analysis, trackAnalysisCompleted]);

  const getSignalIcon = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return <TrendingUp className="w-5 h-5 text-green-500" />;
      case 'SELL':
        return <TrendingDown className="w-5 h-5 text-red-500" />;
      default:
        return <Minus className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'BUY':
        return 'bg-green-600';
      case 'SELL':
        return 'bg-red-600';
      default:
        return 'bg-yellow-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'BULLISH':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'BEARISH':
        return <TrendingDown className="w-4 h-4 text-red-400" />;
      default:
        return <Minus className="w-4 h-4 text-yellow-400" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-4xl lg:max-w-6xl max-h-[95vh] overflow-y-auto bg-gray-900 border-gray-700 p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            Análise de Trading - {analysis.timeframe}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 sm:space-y-8">
          {/* Chart Preview */}
          {chartImage && (
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-white">Gráfico com Linha de Entrada</h3>
              <div className="border border-gray-700 rounded-lg overflow-hidden relative group cursor-pointer" onClick={() => setShowImageModal(true)}>
                <img 
                  src={chartImage} 
                  alt="Chart with Entry Line" 
                  className="w-full h-auto max-h-[300px] sm:max-h-[400px] lg:max-h-[500px] object-contain bg-gray-800 transition-transform group-hover:scale-105"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                  Linha de Entrada Processada
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/70 text-white px-3 py-2 rounded-lg flex items-center gap-2">
                    <ZoomIn className="w-4 h-4" />
                    <span className="text-sm">Clique para ampliar</span>
                  </div>
                </div>
              </div>
              
              {/* Click instruction */}
              <div className="text-center">
                <p className="text-gray-400 text-sm flex items-center justify-center gap-2">
                  <ZoomIn className="w-4 h-4" />
                  Clique na imagem para ver em tamanho grande
                </p>
              </div>
            </div>
          )}

          {/* Analysis Results */}
          <div className="space-y-4 sm:space-y-6">
            {/* Signal Header */}
            <div className="text-center space-y-3 sm:space-y-4">
              <div className={`inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full ${getSignalColor(analysis.signal)}`}>
                {getSignalIcon(analysis.signal)}
                <span className="font-bold text-base sm:text-lg text-white">{analysis.signal}</span>
              </div>
              <div className="text-xs sm:text-sm text-gray-400">
                Confiança: {analysis.signalConfidence}%
              </div>
            </div>

            {/* Entry Details */}
            <div className="bg-gray-800 rounded-lg p-3 sm:p-4 space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-blue-400" />
                <h4 className="font-semibold text-sm sm:text-base text-white">Zona de Entrada</h4>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs sm:text-sm">
                <div>
                  <span className="text-gray-400">Zona de Entrada:</span>
                  <div className="font-mono text-green-400 font-bold">{analysis.entryZone}</div>
                </div>
                <div>
                  <span className="text-gray-400">Preço Atual:</span>
                  <div className="font-mono text-white font-bold">{analysis.currentPrice}</div>
                </div>
                <div>
                  <span className="text-gray-400">Timeframe:</span>
                  <div className="font-mono text-blue-400 font-bold">{analysis.timeframe}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-700">
                <span className="text-gray-400 text-sm">Detalhes da Entrada:</span>
                <p className="text-white text-sm mt-1">{analysis.entryDetails}</p>
              </div>
            </div>

            {/* Pattern & Trend */}
            <div className="bg-gray-800 rounded-lg p-3 sm:p-4 space-y-3">
              <h4 className="font-semibold text-sm sm:text-base text-white">Análise Técnica</h4>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Padrão:</span>
                  <Badge variant="secondary">{analysis.pattern}</Badge>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Tendência:</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(analysis.marketTrend)}
                    <span className="text-white">{analysis.marketTrend}</span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Suporte:</span>
                  <span className="font-mono text-blue-400">{analysis.keyLevels.support}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Resistência:</span>
                  <span className="font-mono text-red-400">{analysis.keyLevels.resistance}</span>
                </div>
              </div>
            </div>

            {/* Risk Management Section - Hidden */}
            {/* {analysis.riskManagement && (
              <div className="bg-gradient-to-br from-red-900/20 to-red-800/20 border border-red-700/30 rounded-lg p-4 space-y-3">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-5 h-5 text-red-400" />
                  <h4 className="font-semibold text-white">Gestão de Risco</h4>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-800/50 p-3 rounded">
                    <span className="text-gray-400">Stop Loss:</span>
                    <div className="font-mono text-red-400 font-bold">{analysis.riskManagement.stopLoss}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <span className="text-gray-400">Take Profit:</span>
                    <div className="font-mono text-green-400 font-bold">{analysis.riskManagement.takeProfit}</div>
                  </div>
                  <div className="bg-gray-800/50 p-3 rounded">
                    <span className="text-gray-400">Risk/Reward:</span>
                    <div className="font-mono text-blue-400 font-bold">{analysis.riskManagement.riskReward}</div>
                  </div>
                  {analysis.riskManagement.positionSize && (
                    <div className="bg-gray-800/50 p-3 rounded">
                      <span className="text-gray-400">Posição:</span>
                      <div className="font-mono text-yellow-400 font-bold">{analysis.riskManagement.positionSize}</div>
                    </div>
                  )}
                </div>
              </div>
            )} */}

            {/* Technical Analysis Section */}
            {analysis.technicalAnalysis && (
              <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-700/30 rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-5 h-5 text-blue-400" />
                  <h4 className="font-semibold text-sm sm:text-base text-white">Análise Técnica Avançada</h4>
                </div>
                
                <div className="space-y-3">
                  {analysis.technicalAnalysis.movingAverages && (
                    <div className="border-l-4 border-blue-500 pl-3">
                      <h5 className="text-blue-300 font-medium text-sm">Médias Móveis</h5>
                      <p className="text-gray-300 text-sm">{analysis.technicalAnalysis.movingAverages}</p>
                    </div>
                  )}
                  
                  {analysis.technicalAnalysis.momentum && (
                    <div className="border-l-4 border-purple-500 pl-3">
                      <h5 className="text-purple-300 font-medium text-sm">Momentum</h5>
                      <p className="text-gray-300 text-sm">{analysis.technicalAnalysis.momentum}</p>
                    </div>
                  )}
                  
                  {analysis.technicalAnalysis.volume && (
                    <div className="border-l-4 border-green-500 pl-3">
                      <h5 className="text-green-300 font-medium text-sm">Volume</h5>
                      <p className="text-gray-300 text-sm">{analysis.technicalAnalysis.volume}</p>
                    </div>
                  )}
                  
                  {analysis.technicalAnalysis.priceAction && (
                    <div className="border-l-4 border-orange-500 pl-3">
                      <h5 className="text-orange-300 font-medium text-sm">Price Action</h5>
                      <p className="text-gray-300 text-sm">{analysis.technicalAnalysis.priceAction}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Professional Insights Section */}
            {analysis.professionalInsights && (
              <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 border border-purple-700/30 rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Brain className="w-5 h-5 text-purple-400" />
                  <h4 className="font-semibold text-sm sm:text-base text-white">Insights Profissionais</h4>
                </div>
                
                <div className="space-y-4">
                  {analysis.professionalInsights.marketStructure && (
                    <div>
                      <h5 className="text-purple-300 font-medium text-sm mb-2">Estrutura de Mercado</h5>
                      <p className="text-gray-300 text-sm leading-relaxed">{analysis.professionalInsights.marketStructure}</p>
                    </div>
                  )}
                  
                  {analysis.professionalInsights.tips && analysis.professionalInsights.tips.length > 0 && (
                    <div>
                      <h5 className="text-purple-300 font-medium text-sm mb-2 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" />
                        Dicas Profissionais
                      </h5>
                      <ul className="space-y-2">
                        {analysis.professionalInsights.tips.map((tip, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <span className="text-purple-400 mt-1">•</span>
                            <span className="text-gray-300">{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  
                  {analysis.professionalInsights.risks && (
                    <div>
                      <h5 className="text-red-300 font-medium text-sm mb-2 flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4" />
                        Principais Riscos
                      </h5>
                      <p className="text-gray-300 text-sm leading-relaxed">{analysis.professionalInsights.risks}</p>
                    </div>
                  )}
                  
                  {analysis.professionalInsights.alternativeScenario && (
                    <div>
                      <h5 className="text-yellow-300 font-medium text-sm mb-2">Cenário Alternativo</h5>
                      <p className="text-gray-300 text-sm leading-relaxed">{analysis.professionalInsights.alternativeScenario}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Execution Plan Section */}
            {analysis.executionPlan && (
              <div className="bg-gradient-to-br from-green-900/20 to-green-800/20 border border-green-700/30 rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="w-5 h-5 text-green-400" />
                  <h4 className="font-semibold text-sm sm:text-base text-white">Plano de Execução</h4>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                  {analysis.executionPlan.entryConditions && (
                    <div className="space-y-2">
                      <h5 className="text-green-300 font-medium text-sm">Condições de Entrada</h5>
                      <p className="text-gray-300 text-sm leading-relaxed bg-gray-800/30 p-3 rounded">{analysis.executionPlan.entryConditions}</p>
                    </div>
                  )}
                  
                  {analysis.executionPlan.exitStrategy && (
                    <div className="space-y-2">
                      <h5 className="text-green-300 font-medium text-sm">Estratégia de Saída</h5>
                      <p className="text-gray-300 text-sm leading-relaxed bg-gray-800/30 p-3 rounded">{analysis.executionPlan.exitStrategy}</p>
                    </div>
                  )}
                  
                  {analysis.executionPlan.monitoringPoints && (
                    <div className="space-y-2">
                      <h5 className="text-green-300 font-medium text-sm">Pontos de Monitoramento</h5>
                      <p className="text-gray-300 text-sm leading-relaxed bg-gray-800/30 p-3 rounded">{analysis.executionPlan.monitoringPoints}</p>
                    </div>
                  )}
                  
                  {analysis.executionPlan.timeHorizon && (
                    <div className="space-y-2">
                      <h5 className="text-green-300 font-medium text-sm">Horizonte Temporal</h5>
                      <p className="text-gray-300 text-sm leading-relaxed bg-gray-800/30 p-3 rounded">{analysis.executionPlan.timeHorizon}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Reasoning - Enhanced */}
            <div className="bg-gray-800 rounded-lg p-3 sm:p-4">
              <h4 className="font-semibold text-sm sm:text-base text-white mb-2">Análise Detalhada</h4>
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">{analysis.reasoning}</p>
              </div>
            </div>

            {/* Action Button */}
            <Button 
              onClick={() => {
                // Rastrear conclusão da visualização da análise
                metaPixel.trackViewContent(
                  `Analysis Complete - ${analysis.signal}`,
                  'Trading Analysis',
                  {
                    signal: analysis.signal,
                    confidence: analysis.signalConfidence,
                    pattern: analysis.pattern,
                    trend: analysis.marketTrend,
                    action: 'analysis_closed'
                  }
                );
                onClose();
              }} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base py-2 sm:py-2.5"
              data-testid="button-close-analysis"
            >
              Fechar Análise
            </Button>
          </div>
        </div>
      </DialogContent>
      
      {/* Image Zoom Modal */}
      <Dialog open={showImageModal} onOpenChange={setShowImageModal}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 bg-black/95 border-gray-700">
          <div className="relative w-full h-full">
            <Button
              onClick={() => setShowImageModal(false)}
              className="absolute top-4 right-4 z-10 bg-black/70 hover:bg-black/90 text-white border-gray-600"
              size="sm"
            >
              <X className="w-4 h-4" />
            </Button>
            
            {chartImage && (
              <div className="w-full h-full flex items-center justify-center p-4">
                <img 
                  src={chartImage} 
                  alt="Chart with Entry Line - Full Size" 
                  className="max-w-full max-h-full object-contain"
                />
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </Dialog>
  );
}