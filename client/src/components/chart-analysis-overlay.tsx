import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, Target, TrendingUp, Zap } from "lucide-react";

interface AnalysisPhase {
  message: string;
  icon: React.ReactNode;
  duration: number; // in seconds
}

interface ChartAnalysisOverlayProps {
  isVisible: boolean;
  onComplete?: () => void;
}

export function ChartAnalysisOverlay({ isVisible, onComplete }: ChartAnalysisOverlayProps) {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(30);
  const [phaseProgress, setPhaseProgress] = useState(0);

  const analysisPhases: AnalysisPhase[] = [
    {
      message: "Encontrando padrões do gráfico...",
      icon: <BarChart3 className="w-5 h-5" />,
      duration: 8
    },
    {
      message: "Identificando sinais de compra/venda...",
      icon: <TrendingUp className="w-5 h-5" />,
      duration: 10
    },
    {
      message: "Determinando alvos de take profit...",
      icon: <Target className="w-5 h-5" />,
      duration: 7
    },
    {
      message: "Finalizando análise técnica...",
      icon: <Zap className="w-5 h-5" />,
      duration: 5
    }
  ];

  useEffect(() => {
    if (!isVisible) {
      setCurrentPhase(0);
      setTimeRemaining(30);
      setPhaseProgress(0);
      return;
    }

    let totalTimeElapsed = 0;
    let phaseTimeElapsed = 0;
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      totalTimeElapsed = elapsed;
      
      // Update overall time remaining
      const remaining = Math.max(0, 30 - elapsed);
      setTimeRemaining(Math.ceil(remaining));

      // Find current phase based on elapsed time
      let accumulatedTime = 0;
      let newPhase = 0;
      
      for (let i = 0; i < analysisPhases.length; i++) {
        if (elapsed >= accumulatedTime && elapsed < accumulatedTime + analysisPhases[i].duration) {
          newPhase = i;
          phaseTimeElapsed = elapsed - accumulatedTime;
          break;
        }
        accumulatedTime += analysisPhases[i].duration;
      }

      // If we've gone past all phases, stay on the last one
      if (elapsed >= accumulatedTime) {
        newPhase = analysisPhases.length - 1;
        phaseTimeElapsed = analysisPhases[newPhase].duration;
      }

      setCurrentPhase(newPhase);
      
      // Calculate progress within current phase
      const currentPhaseDuration = analysisPhases[newPhase].duration;
      const progress = Math.min(100, (phaseTimeElapsed / currentPhaseDuration) * 100);
      setPhaseProgress(progress);

      // Complete after all phases
      if (elapsed >= 30) {
        clearInterval(interval);
        onComplete?.();
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  const currentPhaseData = analysisPhases[currentPhase];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg"
    >
      <div className="bg-gray-900/95 border border-gray-700 rounded-lg p-6 max-w-sm w-full mx-4 text-center">
        {/* Header */}
        <div className="flex items-center justify-center space-x-2 mb-4">
          <div className="text-blue-400">
            {currentPhaseData.icon}
          </div>
          <h3 className="text-lg font-semibold text-white">Analisando Gráfico</h3>
        </div>

        {/* Current Phase Message */}
        <motion.p
          key={currentPhase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-gray-300 mb-4 text-sm"
        >
          {currentPhaseData.message}
        </motion.p>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${phaseProgress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {/* Phase Indicators */}
        <div className="flex justify-center space-x-2 mb-4">
          {analysisPhases.map((_, index) => (
            <div
              key={index}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                index < currentPhase
                  ? "bg-blue-400"
                  : index === currentPhase
                  ? "bg-blue-500"
                  : "bg-gray-600"
              }`}
            />
          ))}
        </div>

        {/* Time Remaining */}
        <p className="text-xs text-gray-400">
          Análise leva 10-30 segundos
        </p>

        {/* Pulse Animation */}
        <div className="mt-4 flex justify-center">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-3 h-3 bg-blue-500 rounded-full"
          />
        </div>
      </div>
    </motion.div>
  );
}