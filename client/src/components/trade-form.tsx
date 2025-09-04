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

interface TradeFormProps {
  onClose: () => void;
  onSubmit: () => void;
}

export function TradeForm({ onClose, onSubmit }: TradeFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    asset: "",
    type: "swing",
    setup: "",
    risk: "",
    result: "",
    outcome: "win",
    notes: ""
  });

  const createTradeMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const payload = {
        ...data,
        userId: user?.id,
        date: data.date, // Schema will coerce string to Date
        risk: parseFloat(data.risk) || 0, // Send as number
        result: data.result ? parseFloat(data.result) : null, // Send as number or null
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
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add trade. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.asset || !formData.setup || !formData.risk) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createTradeMutation.mutate(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="max-w-2xl w-full mx-4"
      >
        <Card className="relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white z-10"
            data-testid="button-close-form"
          >
            <X className="w-6 h-6" />
          </button>
          
          <CardContent className="p-8">
            <h2 className="text-2xl font-bold mb-6">Add New Trade</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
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
                    <Label htmlFor="asset">Asset</Label>
                    <Input
                      id="asset"
                      placeholder="BTC/USD"
                      value={formData.asset}
                      onChange={(e) => setFormData({ ...formData, asset: e.target.value })}
                      required
                      data-testid="input-asset"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select 
                      value={formData.type} 
                      onValueChange={(value) => setFormData({ ...formData, type: value })}
                    >
                      <SelectTrigger data-testid="select-trade-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRADING_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="setup">Setup/Strategy</Label>
                    <Input
                      id="setup"
                      placeholder="Cup & Handle breakout"
                      value={formData.setup}
                      onChange={(e) => setFormData({ ...formData, setup: e.target.value })}
                      required
                      data-testid="input-setup"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="risk">Risk ($)</Label>
                    <Input
                      id="risk"
                      type="number"
                      placeholder="125.00"
                      value={formData.risk}
                      onChange={(e) => setFormData({ ...formData, risk: e.target.value })}
                      required
                      data-testid="input-risk"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="result">Result ($)</Label>
                    <Input
                      id="result"
                      type="number"
                      placeholder="250.00"
                      value={formData.result}
                      onChange={(e) => setFormData({ ...formData, result: e.target.value })}
                      data-testid="input-result"
                    />
                  </div>
                </div>
              </div>
              
              <div>
                <Label htmlFor="outcome">Outcome</Label>
                <Select 
                  value={formData.outcome} 
                  onValueChange={(value) => setFormData({ ...formData, outcome: value })}
                >
                  <SelectTrigger data-testid="select-outcome">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TRADE_OUTCOMES.map((outcome) => (
                      <SelectItem key={outcome.value} value={outcome.value}>
                        {outcome.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  rows={3}
                  placeholder="What went well? What could be improved?"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="resize-none"
                  data-testid="textarea-notes"
                />
              </div>
              
              <div className="flex justify-end space-x-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onClose}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createTradeMutation.isPending}
                  data-testid="button-save-trade"
                >
                  {createTradeMutation.isPending ? "Saving..." : "Save Trade"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
