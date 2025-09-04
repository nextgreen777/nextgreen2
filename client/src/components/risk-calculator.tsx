import { useState, useEffect } from "react";
import { Calculator } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";

interface RiskCalculatorProps {
  tradingType: "swing" | "scalp";
}

export function RiskCalculator({ tradingType }: RiskCalculatorProps) {
  const { t } = useLanguage();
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
          {t("riskCalc.title")}
        </h3>
        <p className="text-sm text-gray-400 mb-6">{t("riskCalc.description")}</p>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="balance">{t("riskCalc.accountBalance")}</Label>
            <Input
              id="balance"
              type="number"
              value={accountBalance}
              onChange={(e) => setAccountBalance(e.target.value)}
              data-testid="input-account-balance"
            />
          </div>
          
          <div>
            <Label htmlFor="risk">{t("riskCalc.riskPerTrade")}</Label>
            <Input
              id="risk"
              type="number"
              step="0.25"
              value={riskPerTrade}
              onChange={(e) => setRiskPerTrade(e.target.value)}
              data-testid="input-risk-percent"
            />
            <p className="text-xs text-gray-400 mt-1">
              {t("riskCalc.recommended")}: {tradingType === "swing" ? t("riskCalc.swingRecommended") : t("riskCalc.scalpRecommended")}
            </p>
          </div>
          
          <div>
            <Label htmlFor="stopLoss">{t("riskCalc.stopLoss")}</Label>
            <Input
              id="stopLoss"
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(e.target.value)}
              data-testid="input-stop-loss"
            />
            <p className="text-xs text-gray-400 mt-1">
              {t("riskCalc.recommended")}: {tradingType === "swing" ? t("riskCalc.swingStopLoss") : t("riskCalc.scalpStopLoss")}
            </p>
          </div>
          
          <div>
            <Label htmlFor="takeProfit">{t("riskCalc.takeProfit")}</Label>
            <Input
              id="takeProfit"
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(e.target.value)}
              data-testid="input-take-profit"
            />
            <p className="text-xs text-gray-400 mt-1">{t("riskCalc.autoCalculated")}</p>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-secondary/50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-400">{t("riskCalc.positionSize")}:</span>
            <span className="font-medium" data-testid="text-position-size">
              {positionSize} {t("riskCalc.shares")}
            </span>
          </div>
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-gray-400">{t("riskCalc.riskAmount")}:</span>
            <span className="font-medium" data-testid="text-risk-amount">
              ${riskAmount}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
