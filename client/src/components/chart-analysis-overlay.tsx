import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, Target, TrendingUp, Zap, Activity, Brain, Search, Calculator } from "lucide-react";

interface AnalysisPhase {
  message: string;
  submessage: string;
  icon: React.ReactNode;
  duration: number; // in seconds
  dataPoints: string[];
}

interface ChartAnalysisOverlayProps {
  isVisible: boolean;
  onComplete?: () => void;
}

export function ChartAnalysisOverlay({ isVisible, onComplete }: ChartAnalysisOverlayProps) {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(6); // Reduced from 30
  const [phaseProgress, setPhaseProgress] = useState(0);
  const [currentDataPoint, setCurrentDataPoint] = useState(0);
  const [processingData, setProcessingData] = useState("");

  const analysisPhases: AnalysisPhase[] = [
    {
      message: "Detectando padrões de candlesticks...",
      submessage: "Processando 847 velas identificadas",
      icon: <Search className="w-5 h-5" />,
      duration: 1.2, // Reduced from 3
      dataPoints: ["Iniciando análise...", "Doji encontrado", "Hammer detectado", "Engulfing pattern", "Support/Resistance"]
    },
    {
      message: "Calculando médias móveis...",
      submessage: "Analisando MA20, MA50, MA200",
      icon: <Calculator className="w-5 h-5" />,
      duration: 1.2, // Reduced from 3
      dataPoints: ["MA20: 1.3345", "MA50: 1.3298", "MA200: 1.3201", "Golden Cross", "Death Cross check"]
    },
    {
      message: "Identificando zonas de entrada...",
      submessage: "Processando níveis de Fibonacci",
      icon: <Target className="w-5 h-5" />,
      duration: 1.2, // Reduced from 3
      dataPoints: ["Fib 23.6%: 1.3340", "Fib 38.2%: 1.3325", "Fib 50%: 1.3310", "Fib 61.8%: 1.3295", "Confluência detectada"]
    },
    {
      message: "Analisando momentum do mercado...",
      submessage: "RSI, MACD, Estocástico em análise",
      icon: <Activity className="w-5 h-5" />,
      duration: 1.2, // Reduced from 3
      dataPoints: ["RSI: 67.3", "MACD: Bullish", "Stoch: 72.1", "ADX: 34.5", "Momentum confirmado"]
    },
    {
      message: "Processamento final da IA...",
      submessage: "Consolidando todos os indicadores",
      icon: <Brain className="w-5 h-5" />,
      duration: 1.2, // Reduced from 3
      dataPoints: ["Confluência: 85%", "Risk/Reward: 1:3", "Probabilidade: 78%", "Sinal: SELL", "Análise concluída"]
    }
  ];

  useEffect(() => {
    if (!isVisible) {
      setCurrentPhase(0);
      setTimeRemaining(6); // Reduced from 30
      setPhaseProgress(0);
      setCurrentDataPoint(0);
      setProcessingData("");
      return;
    }

    // Initialize first phase immediately
    setCurrentPhase(0);
    setProcessingData(analysisPhases[0].dataPoints[0]);
    setPhaseProgress(0);

    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      
      // Update overall time remaining
      const totalDuration = analysisPhases.reduce((sum, phase) => sum + phase.duration, 0);
      const remaining = Math.max(0, totalDuration - elapsed);
      setTimeRemaining(Math.ceil(remaining));

      // Find current phase based on elapsed time
      let accumulatedTime = 0;
      let newPhase = 0;
      let phaseTimeElapsed = 0;
      
      // Calculate which phase we should be in
      for (let i = 0; i < analysisPhases.length; i++) {
        const phaseEndTime = accumulatedTime + analysisPhases[i].duration;
        
        if (elapsed < phaseEndTime) {
          newPhase = i;
          phaseTimeElapsed = elapsed - accumulatedTime;
          break;
        }
        accumulatedTime += analysisPhases[i].duration;
      }

      // If we've gone past all phases, stay on the last one
      if (newPhase >= analysisPhases.length) {
        newPhase = analysisPhases.length - 1;
        phaseTimeElapsed = analysisPhases[newPhase].duration;
      }

      // Ensure we don't go beyond the array bounds
      newPhase = Math.min(newPhase, analysisPhases.length - 1);
      phaseTimeElapsed = Math.max(0, phaseTimeElapsed);

      setCurrentPhase(newPhase);
      
      // Calculate progress within current phase
      const currentPhaseDuration = analysisPhases[newPhase].duration;
      
      // Debug logs
      console.log(`Análise - Fase: ${newPhase + 1}/5, Elapsed: ${elapsed.toFixed(1)}s, PhaseTime: ${phaseTimeElapsed.toFixed(1)}s, Progress: ${Math.round((phaseTimeElapsed / currentPhaseDuration) * 100)}%`);
      const progress = Math.min(100, (phaseTimeElapsed / currentPhaseDuration) * 100);
      setPhaseProgress(progress);

      // Update data points within current phase
      const currentPhaseData = analysisPhases[newPhase];
      const dataPointProgress = phaseTimeElapsed / currentPhaseDuration;
      const dataPointIndex = Math.floor(dataPointProgress * currentPhaseData.dataPoints.length);
      const validIndex = Math.min(Math.max(0, dataPointIndex), currentPhaseData.dataPoints.length - 1);
      
      if (currentPhaseData.dataPoints[validIndex]) {
        setCurrentDataPoint(validIndex);
        setProcessingData(currentPhaseData.dataPoints[validIndex]);
        console.log(`Data point: ${currentPhaseData.dataPoints[validIndex]}`);
      }

      // Complete after all phases
      if (elapsed >= totalDuration) {
        console.log("Análise completa!");
        clearInterval(interval);
        onComplete?.();
      }
    }, 200); // Faster updates for better responsiveness

    return () => clearInterval(interval);
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  const currentPhaseData = analysisPhases[currentPhase];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 bg-black/85 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg"
    >
      <div className="bg-gray-900/95 border border-gray-700 rounded-lg p-6 max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <motion.div 
              className="text-blue-400"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              {currentPhaseData.icon}
            </motion.div>
            <h3 className="text-lg font-semibold text-white">IA de Trading</h3>
          </div>
          <div className="text-xs text-green-400 font-mono">
            {timeRemaining}s
          </div>
        </div>

        {/* Current Phase Message */}
        <motion.div
          key={currentPhase}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-4"
        >
          <p className="text-white font-medium text-sm mb-1">
            {currentPhaseData.message}
          </p>
          <p className="text-gray-400 text-xs">
            {currentPhaseData.submessage}
          </p>
        </motion.div>

        {/* Processing Data */}
        <div className="mb-4 bg-gray-800 rounded p-3 border border-gray-600">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-gray-400 font-mono">Processando:</span>
            <div className="flex space-x-1">
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="w-1 h-1 bg-green-400 rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                className="w-1 h-1 bg-green-400 rounded-full"
              />
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                className="w-1 h-1 bg-green-400 rounded-full"
              />
            </div>
          </div>
          <motion.p
            key={`${currentPhase}-${processingData}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="text-green-400 text-xs font-mono"
          >
            {processingData || "Iniciando análise..."}
          </motion.p>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Progresso da Fase {currentPhase + 1}</span>
            <span>{Math.round(phaseProgress)}%</span>
          </div>
          <div className="bg-gray-700 rounded-full h-2 overflow-hidden">
            <motion.div
              className="bg-gradient-to-r from-blue-500 via-blue-400 to-cyan-400 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${phaseProgress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>

        {/* Phase Indicators */}
        <div className="flex justify-center space-x-2 mb-4">
          {analysisPhases.map((phase, index) => (
            <div
              key={index}
              className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs transition-all duration-300 ${
                index < currentPhase
                  ? "bg-green-600/20 text-green-400 border border-green-500/30"
                  : index === currentPhase
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : "bg-gray-700/20 text-gray-500 border border-gray-600/30"
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${
                index < currentPhase
                  ? "bg-green-400"
                  : index === currentPhase
                  ? "bg-blue-400"
                  : "bg-gray-600"
              }`} />
              <span>{index + 1}</span>
            </div>
          ))}
        </div>

        {/* Neural Network Simulation */}
        <div className="text-center">
          <p className="text-xs text-gray-400 mb-2">Neural Network Processing</p>
          <div className="flex justify-center space-x-1">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                animate={{
                  scale: [0.8, 1.2, 0.8],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: "easeInOut",
                }}
                className="w-1 h-1 bg-cyan-400 rounded-full"
              />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}