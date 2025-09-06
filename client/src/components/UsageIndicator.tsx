import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle, Clock } from "lucide-react";

interface UsageStatus {
  totalRequests: number;
  requestsUsed: number;
  requestLimit: number;
  planName: string;
  daysRemaining?: number;
  planStatus?: string;
  planExpiresAt?: string;
  cycleType?: string;
  percentageUsed: number;
}

export function UsageIndicator() {
  const [usage, setUsage] = useState<UsageStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsageStatus();
  }, []);

  const fetchUsageStatus = async () => {
    try {
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      if (!token) {
        console.log("No auth token found");
        return;
      }
      
      const response = await fetch("/api/usage/status", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUsage(data.usage);
      }
    } catch (error) {
      console.error("Error fetching usage status:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="w-full max-w-md">
        <CardContent className="p-4">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
            <div className="h-2 bg-gray-300 rounded w-full"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!usage) {
    return null;
  }

  const usagePercentage = (usage.requestsUsed / usage.requestLimit) * 100;
  const remainingRequests = usage.requestLimit - usage.requestsUsed;

  const getStatusColor = () => {
    if (usagePercentage >= 90) return "text-red-500";
    if (usagePercentage >= 70) return "text-yellow-500";
    return "text-green-500";
  };

  const getStatusIcon = () => {
    if (usagePercentage >= 90) return <AlertCircle className="w-4 h-4" />;
    if (usagePercentage >= 70) return <Clock className="w-4 h-4" />;
    return <CheckCircle className="w-4 h-4" />;
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <span>Uso do Plano</span>
          <Badge variant="outline">{usage.planName}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Requisições</span>
          <span className={`flex items-center gap-1 ${getStatusColor()}`}>
            {getStatusIcon()}
            {usage.requestsUsed} / {usage.requestLimit}
          </span>
        </div>
        
        <Progress value={usagePercentage} className="h-2" />
        
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {remainingRequests > 0 
              ? `${remainingRequests} restantes`
              : "Limite atingido"
            }
          </span>
          {usage.cycleType && (
            <span>Ciclo: {usage.cycleType}</span>
          )}
        </div>

        {/* Plan expiration info */}
        {usage.planExpiresAt && usage.daysRemaining !== undefined && (
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Plano expira em:</span>
            <span className={`font-medium ${
              usage.planStatus === 'expired' ? 'text-red-500' :
              usage.planStatus === 'warning' ? 'text-yellow-500' :
              'text-green-500'
            }`}>
              {usage.daysRemaining === 0 ? 'Hoje' :
               usage.daysRemaining === 1 ? 'Amanhã' :
               `${usage.daysRemaining} dias`}
            </span>
          </div>
        )}

        {usage.planStatus === 'expired' && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
            <p className="text-red-800 font-medium">Plano Expirado!</p>
            <p className="text-red-700">
              Seu plano expirou. Renove agora para continuar usando todos os recursos.
            </p>
          </div>
        )}

        {usage.planStatus === 'warning' && usage.daysRemaining && usage.daysRemaining <= 3 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm">
            <p className="text-yellow-800 font-medium">Plano expirando!</p>
            <p className="text-yellow-700">
              Seu plano expira em {usage.daysRemaining} dias. Considere renovar.
            </p>
          </div>
        )}

        {usagePercentage >= 90 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
            <p className="text-red-800 font-medium">Limite quase atingido!</p>
            <p className="text-red-700">
              Considere atualizar seu plano para continuar usando todos os recursos.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}