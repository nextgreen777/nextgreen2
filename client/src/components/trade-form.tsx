import { useState } from "react";
import { motion } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { TRADING_TYPES, TRADE_OUTCOMES } from "@/lib/constants";
import { ImageUploader } from "@/components/ImageUploader";
import { getLocalDateString } from "@/lib/dateUtils";
import { UpgradeModal } from "@/components/upgrade-modal";

interface TradeFormProps {
  onClose: () => void;
  onSubmit: () => void;
  selectedDate?: Date; // Optional prop for pre-selecting date
}

export function TradeForm({ onClose, onSubmit, selectedDate }: TradeFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const [formData, setFormData] = useState({
    date: selectedDate ? getLocalDateString(selectedDate) : getLocalDateString(),
    asset: "",
    investmentAmount: "",
    payout: "",
    outcome: "win",
    imageUrl: "",
    notes: ""
  });

  const createTradeMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        ...data,
        userId: user?.id,
        date: data.date, // Schema will coerce string to Date
        investmentAmount: parseFloat(data.investmentAmount) || 0, // Send as number
        payout: data.outcome === 'win' && data.payout ? parseFloat(data.payout) / 100 : undefined, // Convert percentage to decimal
      };
      console.log("Sending journal data:", payload);
      const response = await apiRequest("POST", "/api/journal", payload);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Trade Added",
        description: "Your trade has been added to the journal successfully.",
      });
      onSubmit();
    },
    onError: (error: any) => {
      console.error("Journal creation error:", error);
      
      // Check if it's a plan restriction error (403)
      const isPlanError = error?.message?.includes("Plano gratuito") || 
                         error?.message?.includes("upgrade") ||
                         error?.message?.includes("403") ||
                         error?.response?.status === 403 ||
                         error?.message?.includes("Upgrade necessário");
      
      if (isPlanError) {
        // Show clear message about free plan limitation
        toast({
          title: "🚫 Plano Gratuito - Recurso Bloqueado",
          description: "O Diário de Trading é EXCLUSIVO para planos pagos. Você está no plano gratuito.",
          variant: "destructive",
        });
        
        // Open upgrade modal immediately
        setShowUpgradeModal(true);
      } else {
        toast({
          title: "Erro ao salvar",
          description: "Falha ao adicionar trade no diário. Tente novamente.",
          variant: "destructive",
        });
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.asset || !formData.investmentAmount) {
      toast({
        title: "Missing Information", 
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    
    if (formData.outcome === 'win' && !formData.payout) {
      toast({
        title: "Missing Payout",
        description: "Please enter the payout percentage for winning trades.",
        variant: "destructive",
      });
      return;
    }

    createTradeMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="max-w-4xl w-full max-h-[95vh] overflow-y-auto"
      >
        <Card className="relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-400 hover:text-white z-10 p-2 hover:bg-gray-700 rounded-full transition-colors"
            data-testid="button-close-form"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          
          <CardContent className="p-4 sm:p-6 lg:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 pr-8">Nova Operação - Opções Binárias</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      data-testid="input-trade-date"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="asset">Par de Moedas</Label>
                    <Input
                      id="asset"
                      placeholder="EUR/USD, GBP/JPY, etc."
                      value={formData.asset}
                      onChange={(e) => setFormData({ ...formData, asset: e.target.value })}
                      required
                      data-testid="input-asset"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="investmentAmount">Valor Investido (R$)</Label>
                    <Input
                      id="investmentAmount"
                      type="number"
                      step="0.01"
                      placeholder="100.00"
                      value={formData.investmentAmount}
                      onChange={(e) => setFormData({ ...formData, investmentAmount: e.target.value })}
                      required
                      data-testid="input-investment-amount"
                    />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="outcome">Resultado da Operação</Label>
                    <Select 
                      value={formData.outcome} 
                      onValueChange={(value) => setFormData({ ...formData, outcome: value })}
                    >
                      <SelectTrigger data-testid="select-outcome">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="win">✅ Win (Ganhou)</SelectItem>
                        <SelectItem value="loss">❌ Loss (Perdeu)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  {formData.outcome === 'win' && (
                    <div>
                      <Label htmlFor="payout">Payout da Corretora (%)</Label>
                      <Input
                        id="payout"
                        type="number"
                        step="0.01"
                        placeholder="85.50"
                        value={formData.payout}
                        onChange={(e) => setFormData({ ...formData, payout: e.target.value })}
                        required={formData.outcome === 'win'}
                        data-testid="input-payout"
                      />
                      <p className="text-xs text-gray-400 mt-1">
                        Ex: 85% = digite 85
                      </p>
                    </div>
                  )}
                  
                  <div>
                    <Label>Imagem do Trade (Opcional)</Label>
                    <ImageUploader
                      currentImageUrl={formData.imageUrl}
                      onImageUpload={(imageUrl) => setFormData({ ...formData, imageUrl })}
                      className="mt-2"
                    />
                  </div>
                </div>
              </div>
              
              
              <div>
                <Label htmlFor="notes">Comentários</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="Observações sobre a operação, estratégia utilizada, etc..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="resize-none"
                  data-testid="textarea-notes"
                />
              </div>
              
              <div className="flex flex-col sm:flex-row sm:justify-end gap-3 sm:gap-4 pt-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                  className="w-full sm:w-auto order-2 sm:order-1"
                  data-testid="button-cancel"
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit"
                  disabled={createTradeMutation.isPending}
                  className="w-full sm:w-auto order-1 sm:order-2"
                  data-testid="button-save-trade"
                >
                  {createTradeMutation.isPending ? "Salvando..." : "Salvar Operação"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
      
      {/* Upgrade Modal */}
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
      />
    </div>
  );
}
