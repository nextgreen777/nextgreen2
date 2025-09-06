import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format, addDays } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Plans() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  if (!user) {
    setLocation("/");
    return null;
  }

  // Fetch user's current plan data
  const { data: currentPlan, isLoading: planLoading } = useQuery({
    queryKey: ["/api/plans", user.planId],
    enabled: !!user.planId,
  });

  // Calculate next billing date based on plan cycle
  const getNextBillingDate = () => {
    if (!currentPlan || !user.planStartDate) return "";
    
    const startDate = new Date(user.planStartDate);
    const nextDate = addDays(startDate, currentPlan.cycleDays || 30);
    
    return format(nextDate, "dd 'de' MMMM, yyyy", { locale: ptBR });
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
      name: currentPlan.name,
      price: `R$ ${parseFloat(currentPlan.price).toFixed(2)}`,
      cycle: currentPlan.cycleType === "mensal" ? "/mês" : 
             currentPlan.cycleType === "semestral" ? "/semestre" : "/ano",
      isActive: true
    };
  };

  const planInfo = getPlanInfo();


  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        {/* Topbar */}
        <div className="surface-1 px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold" data-testid="text-page-title">{t("nav.plans")}</h1>
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-6">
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
                
                <div className="grid md:grid-cols-3 gap-6 mb-6">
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
                </div>
                
                {planInfo.isActive && (
                  <div className="flex space-x-4">
                    <Button data-testid="button-upgrade-annual">
                      {t("plans.upgradeAnnual")}
                    </Button>
                    <Button 
                      variant="outline"
                      data-testid="button-cancel-subscription"
                    >
                      {t("plans.cancelSubscription")}
                    </Button>
                  </div>
                )}
                
                {/* Plan usage info */}
                {currentPlan && (
                  <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-400">Requisições utilizadas</span>
                      <span className="text-sm font-medium">
                        {user.requestsUsed || 0} / {currentPlan.requestLimit?.toLocaleString() || "Ilimitado"}
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ 
                          width: currentPlan.requestLimit 
                            ? `${Math.min(((user.requestsUsed || 0) / currentPlan.requestLimit) * 100, 100)}%`
                            : "0%" 
                        }}
                      ></div>
                    </div>
                  </div>
                )}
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
                        <span className="text-sm">{t("plans.freeFeature1")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.freeFeature2")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.freeFeature3")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.freeFeature4")}</span>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full" disabled>
                      {t("plans.currentPlan")}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Pro Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <Card className="border-2 border-primary p-6 h-full relative">
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                      {t("plans.mostPopular")}
                    </span>
                  </div>
                  <CardContent className="p-0">
                    <div className="text-center mb-6">
                      <h3 className="text-xl font-bold mb-2">{t("plans.proPlan")}</h3>
                      <div className="text-3xl font-bold text-primary mb-2">
                        R$ 47<span className="text-sm font-normal">/mês</span>
                      </div>
                      <p className="text-gray-400 text-sm">{t("plans.proDescription")}</p>
                    </div>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature1")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature2")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature3")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature4")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature5")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.proFeature6")}</span>
                      </div>
                    </div>
                    
                    <Button className="w-full">
                      {t("plans.upgradeToPro")}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Premium Plan */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <Card className="border border-border p-6 h-full">
                  <CardContent className="p-0">
                    <div className="text-center mb-6">
                      <h3 className="text-xl font-bold mb-2">{t("plans.premiumPlan")}</h3>
                      <div className="text-3xl font-bold text-yellow-500 mb-2">
                        R$ 97<span className="text-sm font-normal">/mês</span>
                      </div>
                      <p className="text-gray-400 text-sm">{t("plans.premiumDescription")}</p>
                    </div>
                    
                    <div className="space-y-3 mb-8">
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature1")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature2")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature3")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature4")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature5")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature6")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature7")}</span>
                      </div>
                      <div className="flex items-center">
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span className="text-sm">{t("plans.premiumFeature8")}</span>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full">
                      {t("plans.upgradeToPremium")}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Annual Discount Banner */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-8"
            >
              <Card className="border border-primary/30 bg-primary/5 p-6">
                <CardContent className="p-0 text-center">
                  <h3 className="text-lg font-semibold mb-2">{t("plans.annualDiscount")}</h3>
                  <p className="text-gray-400 mb-4">{t("plans.annualDiscountDescription")}</p>
                  <Button variant="outline">
                    {t("plans.viewAnnualPlans")}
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
