import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, Target, BarChart3 } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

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
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto bg-gray-900 border-gray-700">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-400" />
            Análise de Trading - {analysis.timeframe}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Chart Preview */}
          {chartImage && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">Gráfico com Linha de Entrada</h3>
              <div className="border border-gray-700 rounded-lg overflow-hidden relative">
                <img 
                  src={chartImage} 
                  alt="Chart with Entry Line" 
                  className="w-full h-auto max-h-[500px] object-contain bg-gray-800"
                />
                <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs">
                  Linha de Entrada Processada
                </div>
              </div>
            </div>
          )}

          {/* Analysis Results */}
          <div className="space-y-6">
            {/* Signal Header */}
            <div className="text-center space-y-4">
              <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-full ${getSignalColor(analysis.signal)}`}>
                {getSignalIcon(analysis.signal)}
                <span className="font-bold text-lg text-white">{analysis.signal}</span>
              </div>
              <div className="text-sm text-gray-400">
                Confiança: {analysis.signalConfidence}%
              </div>
            </div>

            {/* Entry Details */}
            <div className="bg-gray-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-5 h-5 text-blue-400" />
                <h4 className="font-semibold text-white">Zona de Entrada</h4>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-400">Zona de Entrada:</span>
                  <div className="font-mono text-green-400 font-bold">{analysis.entryZone}</div>
                </div>
                <div>
                  <span className="text-gray-400">Preço Atual:</span>
                  <div className="font-mono text-white font-bold">{analysis.currentPrice}</div>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-700">
                <span className="text-gray-400 text-sm">Detalhes da Entrada:</span>
                <p className="text-white text-sm mt-1">{analysis.entryDetails}</p>
              </div>
            </div>

            {/* Pattern & Trend */}
            <div className="bg-gray-800 rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-white">Análise Técnica</h4>
              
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

            {/* Reasoning */}
            <div className="bg-gray-800 rounded-lg p-4">
              <h4 className="font-semibold text-white mb-2">Análise Detalhada</h4>
              <p className="text-gray-300 text-sm leading-relaxed">{analysis.reasoning}</p>
            </div>

            {/* Action Button */}
            <Button 
              onClick={onClose} 
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              data-testid="button-close-analysis"
            >
              Fechar Análise
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}