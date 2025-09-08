import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { UsageIndicator } from "@/components/UsageIndicator";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format, addDays, differenceInDays, differenceInHours } from "date-fns";
import { ptBR } from "date-fns/locale";
import { calculateDaysRemaining, formatDaysRemaining, getPlanStatus } from "@/utils/plan-utils";
import { useEffect } from "react";

export default function Plans() {
  const [, setLocation] = useLocation();
  const { user, loading, refreshUser } = useAuth();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  // Refresh user data and invalidate plan cache when component mounts
  useEffect(() => {
    const refreshData = async () => {
      try {
        // Refresh user data to get latest planId from backend
        await refreshUser();
        
        // Invalidate plan-related queries to force refetch
        queryClient.invalidateQueries({ queryKey: ["/api/plans"] });
        queryClient.invalidateQueries({ queryKey: ["/api/usage/status"] });
      } catch (error) {
        console.log("Failed to refresh plan data:", error);
      }
    };

    // Only refresh if user is loaded and we have a user
    if (!loading && user) {
      refreshData();
    }
  }, [refreshUser, queryClient, loading, user]);

  // Helper function to get correct cycle days based on plan data
  const getCycleDays = (plan: any): number => {
    // First try to use the actual cycleDays from the plan
    if (plan?.cycleDays && plan.cycleDays > 0) {
      return plan.cycleDays;
    }
    
    // Fallback: calculate based on cycleType
    const cycleType = plan?.cycleType || "mensal";
    switch (cycleType) {
      case "mensal":
        return 30;
      case "semestral":
        return 180;
      case "anual":
        return 365;
      default:
        return 30;
    }
  };

  // Fetch user's current plan data - moved before early returns
  const { data: currentPlan, isLoading: planLoading, refetch: refetchPlan } = useQuery({
    queryKey: ["/api/plans", user?.planId],
    enabled: !!user?.planId && !loading,
    staleTime: 0, // Always consider data stale to force checks
    gcTime: 1000 * 60, // Keep cache for 1 minute (renamed from cacheTime in v5)
  });

  if (loading) {
    return null; // Show loading state while auth is being determined
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  // Calculate next billing date based on plan cycle
  const getNextBillingDate = () => {
    if (!currentPlan) return "";
    
    // If no start date, show billing cycle info
    if (!user?.planStartDate) {
      const cycleType = (currentPlan as any)?.cycleType || "mensal";
      if (cycleType === "mensal") return "Renovação mensal";
      if (cycleType === "semestral") return "Renovação semestral";
      if (cycleType === "anual") return "Renovação anual";
      return "Conforme ciclo do plano";
    }
    
    const startDate = new Date(user.planStartDate);
    const nextDate = addDays(startDate, getCycleDays(currentPlan));
    
    return format(nextDate, "dd 'de' MMMM, yyyy", { locale: ptBR });
  };

  // Calculate remaining time for current plan - using same logic as admin panel
  const getRemainingTime = () => {
    // For free plan users, show "Ilimitado"
    if (!currentPlan) return "Ilimitado";
    
    
    // Check if user has plan expiration date (like admin panel does)
    if (user?.planExpiresAt) {
      const planStatus = getPlanStatus(user.planExpiresAt);
      return formatDaysRemaining(calculateDaysRemaining(user.planExpiresAt));
    }
    
    // For active plans without expiration date, calculate from plan creation date + cycle
    if (currentPlan && (currentPlan as any)?.createdAt) {
      const cycleDays = getCycleDays(currentPlan);
      const planCreatedDate = new Date((currentPlan as any).createdAt);
      const endDate = addDays(planCreatedDate, cycleDays);
      const now = new Date();
      
      
      if (!isNaN(planCreatedDate.getTime()) && !isNaN(endDate.getTime())) {
        const daysRemaining = differenceInDays(endDate, now);
        
        if (daysRemaining < 0) return "Expirado";
        if (daysRemaining === 0) {
          const hoursRemaining = differenceInHours(endDate, now);
          return hoursRemaining > 0 ? `${hoursRemaining}h restantes` : "Expira hoje";
        }
        if (daysRemaining === 1) return "1 dia restante";
        return `${daysRemaining} dias restantes`;
      }
    }
    
    // For active plans without expiration date, calculate from user creation date + cycle
    if (user?.createdAt && currentPlan) {
      const cycleDays = getCycleDays(currentPlan);
      const createdDate = new Date(user.createdAt);
      const endDate = addDays(createdDate, cycleDays);
      const now = new Date();
      
      
      if (!isNaN(createdDate.getTime()) && !isNaN(endDate.getTime())) {
        const daysRemaining = differenceInDays(endDate, now);
        
        if (daysRemaining < 0) return "Expirado";
        if (daysRemaining === 0) {
          const hoursRemaining = differenceInHours(endDate, now);
          return hoursRemaining > 0 ? `${hoursRemaining}h restantes` : "Expira hoje";
        }
        if (daysRemaining === 1) return "1 dia restante";
        return `${daysRemaining} dias restantes`;
      }
    }
    
    // Fallback: calculate from start date if available
    if (user?.planStartDate) {
      const cycleDays = getCycleDays(currentPlan);
      const startDate = new Date(user.planStartDate);
      const endDate = addDays(startDate, cycleDays);
      const now = new Date();
      
      
      if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime())) {
        const daysRemaining = differenceInDays(endDate, now);
        
        if (daysRemaining < 0) return "Expirado";
        if (daysRemaining === 0) {
          const hoursRemaining = differenceInHours(endDate, now);
          return hoursRemaining > 0 ? `${hoursRemaining}h restantes` : "Expira hoje";
        }
        if (daysRemaining === 1) return "1 dia restante";
        return `${daysRemaining} dias restantes`;
      }
    }
    
    // Last fallback: show cycle info based on actual plan data
    const cycleDays = getCycleDays(currentPlan);
    
    // Use real cycle days from plan, not hardcoded values
    return `Ciclo de ${cycleDays} dias`;
  };

  // Get plan display name and price in BRL
  const getPlanInfo = () => {
    if (!currentPlan) {
      return {
        name: t("plans.freePlan"),
        price: "R$ 0",
        cycle: "/mês",
        isActive: false
      };
    }
    
    return {
      name: (currentPlan as any)?.name || "Plano",
      price: `R$ ${parseFloat((currentPlan as any)?.price || "0").toFixed(2)}`,
      cycle: (currentPlan as any)?.cycleType === "mensal" ? "/mês" : 
             (currentPlan as any)?.cycleType === "semestral" ? "/semestre" : "/ano",
      isActive: true
    };
  };

  const planInfo = getPlanInfo();


  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.plans")}</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <LanguageSwitcher />
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6 lg:pl-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">{t("plans.subscriptionPlans")}</h2>
              <p className="text-gray-400">{t("plans.manageSubscription")}</p>
            </div>
            
            {/* Current Plan */}
            <Card className="border border-border p-6 mb-8">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold">{t("plans.currentPlan")}</h3>
                    <p className="text-gray-400">
                      {planInfo.isActive 
                        ? `Você está atualmente no plano ${planInfo.name}`
                        : "Você está no plano gratuito"
                      }
                    </p>
                  </div>
                  <div className={`px-3 py-1 rounded-lg font-medium ${
                    planInfo.isActive 
                      ? "bg-primary/20 text-primary" 
                      : "bg-gray-600/20 text-gray-400"
                  }`}>
                    {planInfo.name}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-4 gap-6 mb-6">
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.nextBilling")}</div>
                    <div className="font-semibold" data-testid="text-billing-date">
                      {planInfo.isActive ? getNextBillingDate() : "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.amount")}</div>
                    <div className="font-semibold" data-testid="text-billing-amount">
                      {planInfo.price}{planInfo.cycle}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.status")}</div>
                    <div className={`font-semibold ${
                      planInfo.isActive ? "text-green-500" : "text-gray-400"
                    }`} data-testid="text-subscription-status">
                      {planInfo.isActive ? t("plans.active") : "Gratuito"}
                    </div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Tempo Restante</div>
                    <div className="font-semibold" data-testid="text-time-remaining">
                      {getRemainingTime()}
                    </div>
                  </div>
                </div>
                
                {/* Usage Indicator Component */}
                <div className="mt-6">
                  <UsageIndicator />
                </div>
              </CardContent>
            </Card>
            

            {/* Available Plans */}
            <div className="grid md:grid-cols-3 gap-8">
              {/* Free Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <Card className="border border-border p-6 h-full">
                  <CardContent className="p-0">
                    <div className="text-center mb-6">
                      <h3 className="text-xl font-bold mb-2">{t("plans.freePlan")}</h3>
                      <div className="text-3xl font-bold text-gray-400 mb-2">
                        R$ 0<span className="text-sm font-normal">/mês</span>
                      </div>
                      <p className="text-gray-400 text-sm">{t("plans.freeDescription")}</p>
                    </div>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">2 requisições por mês</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">Diário de trading</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">Análise IA de gráficos</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <span className="w-4 h-4 mr-3 flex-shrink-0 text-center text-xs">✗</span>
                        <span className="text-sm line-through">Sinais de trading</span>
                      </div>
                      <div className="flex items-center text-gray-500">
                        <span className="w-4 h-4 mr-3 flex-shrink-0 text-center text-xs">✗</span>
                        <span className="text-sm line-through">Chat IA integrado</span>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full" disabled>
                      {t("plans.currentPlan")}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Monthly Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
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
                    
                    <div className="space-y-3 mb-8">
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
                    
                    <Button 
                      className="w-full"
                      onClick={() => window.open('https://pay.kirvano.com/251cef06-0333-4a5d-8854-35449ca4074c', '_blank')}
                    >
                      Começar Agora
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Semester Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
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
                    
                    <div className="space-y-3 mb-8">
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
                    
                    <Button 
                      className="w-full"
                      onClick={() => window.open('https://pay.kirvano.com/2df39985-ba38-4d40-bf68-6ebdfcf4d61b', '_blank')}
                    >
                      Assinar Agora
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Annual Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8 max-w-md mx-auto"
            >
              <Card className="border border-border p-6">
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
                  
                  <div className="space-y-3 mb-8">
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
                  
                  <Button 
                    className="w-full"
                    onClick={() => window.open('https://pay.kirvano.com/0a99b14d-7a49-4e70-82f0-6f0a06963c24', '_blank')}
                  >
                    Assinar Anual
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

          </motion.div>
        </div>
      </div>
    </div>
  );
}
