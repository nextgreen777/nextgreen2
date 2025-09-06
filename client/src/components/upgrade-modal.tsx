import { motion } from "framer-motion";
import { Check, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  const handleUpgrade = () => {
    window.open("https://pay.kirvano.com/3ffdf6fe-d142-432c-9740-feb573a352b1", "_blank");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            🚀 Limite Atingido - Faça Upgrade!
          </DialogTitle>
          <DialogDescription className="text-gray-400 text-center">
            Escolha um plano para continuar analisando seus gráficos
          </DialogDescription>
        </DialogHeader>
        
        <div className="p-6">
          <div className="text-center mb-8">
            <div className="text-lg text-gray-300 mb-4">
              Você utilizou todas as suas <span className="font-bold text-primary">2 análises gratuitas</span>!
            </div>
            <div className="text-gray-400">
              Faça upgrade para continuar analisando seus gráficos com nossa IA avançada e desbloquear recursos exclusivos.
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {/* Monthly Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="border border-border p-6 h-full">
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Mensal</h3>
                    <div className="text-3xl font-bold text-white mb-2">
                      R$ 97,80<span className="text-sm font-normal">/mês</span>
                    </div>
                    <p className="text-gray-400 text-sm">Flexibilidade total para testar</p>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">3.000 requisições por mês</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte básico</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Semester Plan - Recommended */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              <Card className="border-2 border-primary p-6 h-full relative">
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                    Mais Popular
                  </span>
                </div>
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Semestral</h3>
                    <div className="text-3xl font-bold text-primary mb-2">
                      R$ 497,00<span className="text-sm font-normal">/6 meses</span>
                    </div>
                    <p className="text-gray-400 text-sm">Melhor custo-benefício</p>
                    <div className="bg-green-600/20 text-green-400 px-2 py-1 rounded text-xs font-medium mt-2 inline-block">
                      Economia de 33%
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">15.000 requisições por semestre</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte prioritário</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Relatórios avançados</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Annual Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Card className="border border-border p-6 h-full">
                <CardContent className="p-0">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-bold mb-2">Anual</h3>
                    <div className="text-3xl font-bold text-yellow-500 mb-2">
                      R$ 897,00<span className="text-sm font-normal">/ano</span>
                    </div>
                    <p className="text-gray-400 text-sm">Máximo valor para profissionais</p>
                    <div className="bg-yellow-600/20 text-yellow-400 px-2 py-1 rounded text-xs font-medium mt-2 inline-block">
                      Economia de 42%
                    </div>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">40.000 requisições por ano</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Análise IA de gráficos</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Chat integrado com GPT</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Suporte VIP</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Relatórios avançados</span>
                    </div>
                    <div className="flex items-center">
                      <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                      <span className="text-sm">Acesso a recursos beta</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleUpgrade}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-white px-8 py-3 text-lg font-semibold"
            >
              <Zap className="w-5 h-5 mr-2" />
              Fazer Upgrade Agora
            </Button>
            
            <Button
              onClick={onClose}
              variant="outline"
              size="lg"
              className="px-8 py-3 text-lg"
            >
              Continuar no Plano Gratuito
            </Button>
          </div>

          <div className="text-center mt-6 space-y-2">
            <div className="text-sm text-gray-500">
              💳 Pagamento 100% seguro • 🔄 Cancele a qualquer momento
            </div>
            <div className="text-xs text-gray-600 border-t border-gray-700 pt-4 mt-4">
              © 2025 NEXTGREEN - Plataforma de Trading com IA.<br/>
              Todos os direitos reservados. Desenvolvido para traders profissionais.<br/>
              CNPJ: 00.000.000/0001-00 | Suporte: suporte@nextgreen.com.br
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}