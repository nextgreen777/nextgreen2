import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";

export default function Plans() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();

  if (!user) {
    setLocation("/");
    return null;
  }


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
                    <p className="text-gray-400">{t("plans.currentlyOnPro")}</p>
                  </div>
                  <div className="bg-primary/20 text-primary px-3 py-1 rounded-lg font-medium">
                    {t("plans.proPlan")}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.nextBilling")}</div>
                    <div className="font-semibold" data-testid="text-billing-date">{t("plans.nextBillingDate")}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.amount")}</div>
                    <div className="font-semibold" data-testid="text-billing-amount">$19.99/month</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("plans.status")}</div>
                    <div className="font-semibold text-green-500" data-testid="text-subscription-status">{t("plans.active")}</div>
                  </div>
                </div>
                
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
              </CardContent>
            </Card>
            

            {/* Plan Features */}
            <Card className="border border-border p-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("plans.proPlanFeatures")}</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    {[
                      t("plans.feature1"),
                      t("plans.feature2"), 
                      t("plans.feature3"),
                      t("plans.feature4")
                    ].map((feature, index) => (
                      <div key={feature} className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3" />
                        <span data-testid={`text-feature-${index}`}>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    {[
                      t("plans.feature5"),
                      t("plans.feature6"),
                      t("plans.feature7"), 
                      t("plans.feature8")
                    ].map((feature, index) => (
                      <div key={feature} className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3" />
                        <span data-testid={`text-feature-${index + 4}`}>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
