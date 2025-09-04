import { useState, useEffect } from "react";
import { Calculator } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";

interface RiskCalculatorProps {
  tradingType: "swing" | "scalp";
}

export function RiskCalculator({ tradingType }: RiskCalculatorProps) {
  const [accountBalance, setAccountBalance] = useState("10000");
  const [riskPerTrade, setRiskPerTrade] = useState(tradingType === "swing" ? "1.25" : "0.25");
  const [stopLoss, setStopLoss] = useState(tradingType === "swing" ? "15" : "5");
  const [takeProfit, setTakeProfit] = useState(tradingType === "swing" ? "30" : "10");

  // Auto-calculate take profit based on 2:1 risk-reward
  useEffect(() => {
    const sl = parseFloat(stopLoss) || 0;
    setTakeProfit((sl * 2).toString());
  }, [stopLoss]);

  const calculatePositionSize = () => {
    const balance = parseFloat(accountBalance) || 0;
    const risk = parseFloat(riskPerTrade) || 0;
    const slPoints = parseFloat(stopLoss) || 1;
    
    const riskAmount = (balance * risk) / 100;
    const positionSize = riskAmount / slPoints;
    
    return {
      positionSize: positionSize.toFixed(2),
      riskAmount: riskAmount.toFixed(2)
    };
  };

  const { positionSize, riskAmount } = calculatePositionSize();

  return (
    <Card className="border border-border">
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Calculator className="w-5 h-5 mr-2 text-primary" />
          Pre-Trade Setup Calculator
        </h3>
        <p className="text-sm text-gray-400 mb-6">Set your risk parameters for trade analysis</p>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="balance">Account Balance ($)</Label>
            <Input
              id="balance"
              type="number"
              value={accountBalance}
              onChange={(e) => setAccountBalance(e.target.value)}
              data-testid="input-account-balance"
            />
          </div>
          
          <div>
            <Label htmlFor="risk">Risk Per Trade (%)</Label>
            <Input
              id="risk"
              type="number"
              step="0.25"
              value={riskPerTrade}
              onChange={(e) => setRiskPerTrade(e.target.value)}
              data-testid="input-risk-percent"
            />
            <p className="text-xs text-gray-400 mt-1">
              Recommended: {tradingType === "swing" ? "1.5% for 4-hour" : "0.25% for 1-min scalping"}
            </p>
          </div>
          
          <div>
            <Label htmlFor="stopLoss">Stop Loss (Points)</Label>
            <Input
              id="stopLoss"
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              data-testid="input-stop-loss"
            />
            <p className="text-xs text-gray-400 mt-1">
              Recommended: {tradingType === "swing" ? "15 points (1.5×ATR for 4-hour)" : "5 points (0.5×ATR for 1-min)"}
            </p>
          </div>
          
          <div>
            <Label htmlFor="takeProfit">Take Profit (Points)</Label>
            <Input
              id="takeProfit"
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              data-testid="input-take-profit"
            />
            <p className="text-xs text-gray-400 mt-1">Auto-calculated at 2:1 risk-reward</p>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-secondary/50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">Position Size:</span>
            <span className="font-medium" data-testid="text-position-size">
              {positionSize} shares
            </span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-400">Risk Amount:</span>
            <span className="font-medium" data-testid="text-risk-amount">
              ${riskAmount}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
