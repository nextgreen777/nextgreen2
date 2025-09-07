import { Dialog, DialogContent } from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { Search, TrendingUp, BarChart, Target } from "lucide-react";
import { useEffect, useState } from "react";

interface AnalysisLoadingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AnalysisLoadingModal({ isOpen, onClose }: AnalysisLoadingModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps = [
    {
      icon: Search,
      title: "Analisando Gráfico",
      description: "Processando padrões e tendências...",
      color: "text-blue-500"
    },
    {
      icon: TrendingUp,
      title: "Identificando Sinais",
      description: "Avaliando pontos de entrada e saída...",
      color: "text-green-500"
    },
    {
      icon: BarChart,
      title: "Calculando Métricas",
      description: "Analisando risco e probabilidades...",
      color: "text-purple-500"
    },
    {
      icon: Target,
      title: "Finalizando Análise",
      description: "Preparando feedback personalizado...",
      color: "text-orange-500"
    }
  ];

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return 0; // Loop back to start
      });
    }, 2000); // Change step every 2 seconds

    return () => clearInterval(interval);
  }, [isOpen, steps.length]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-background border border-border">
        <div className="flex flex-col items-center justify-center p-6 text-center">
          <div className="mb-6">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 rounded-full border-4 border-primary/30 border-t-primary mb-4 mx-auto"
            />
            
            <h3 className="text-xl font-semibold text-white mb-2">
              Análise em Progresso
            </h3>
            <p className="text-gray-400 text-sm">
              Nossa IA está analisando seu trade...
            </p>
          </div>

          <div className="w-full max-w-sm">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === index;
              const isCompleted = currentStep > index;

              return (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0.3 }}
                  animate={{ opacity: isActive ? 1 : isCompleted ? 0.7 : 0.3 }}
                  className="flex items-center space-x-3 py-2"
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                    isActive ? 'bg-primary/20' : 'bg-gray-700/50'
                  }`}>
                    <Icon className={`w-4 h-4 ${isActive ? step.color : 'text-gray-500'}`} />
                  </div>
                  <div className="text-left flex-1">
                    <p className={`text-sm font-medium ${isActive ? 'text-white' : 'text-gray-400'}`}>
                      {step.title}
                    </p>
                    {isActive && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-xs text-gray-500"
                      >
                        {step.description}
                      </motion.p>
                    )}
                  </div>
                  {isCompleted && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center"
                    >
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="mt-6 w-full">
            <div className="bg-gray-700/30 rounded-full h-2 overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-green-500"
                initial={{ width: "0%" }}
                animate={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2">
              Etapa {currentStep + 1} de {steps.length}
            </p>
          </div>

          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mt-4 text-xs text-gray-400"
          >
            Aguarde alguns segundos...
          </motion.div>
        </div>
      </DialogContent>
    </Dialog>
  );
}