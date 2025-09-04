import { motion } from "framer-motion";
import { Check, BarChart3, GraduationCap, BookOpen } from "lucide-react";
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

  const usageStats = [
    {
      title: "Charts Analyzed",
      value: "87",
      limit: "Unlimited",
      icon: BarChart3,
      color: "text-primary"
    },
    {
      title: "Lessons Completed",
      value: "12",
      limit: "Unlimited",
      icon: GraduationCap,
      color: "text-primary"
    },
    {
      title: "Journal Entries",
      value: "43",
      limit: "Unlimited",
      icon: BookOpen,
      color: "text-primary"
    }
  ];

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
              <h2 className="text-3xl font-bold mb-2">Subscription Plans</h2>
              <p className="text-gray-400">Manage your subscription and billing</p>
            </div>
            
            {/* Current Plan */}
            <Card className="border border-border p-6 mb-8">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-semibold">Current Plan</h3>
                    <p className="text-gray-400">You are currently on the Pro plan</p>
                  </div>
                  <div className="bg-primary/20 text-primary px-3 py-1 rounded-lg font-medium">
                    Pro Plan
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <div className="text-gray-400 text-sm">Next billing date</div>
                    <div className="font-semibold" data-testid="text-billing-date">April 15, 2024</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Amount</div>
                    <div className="font-semibold" data-testid="text-billing-amount">$19.99/month</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">Status</div>
                    <div className="font-semibold text-green-500" data-testid="text-subscription-status">Active</div>
                  </div>
                </div>
                
                <div className="flex space-x-4">
                  <Button data-testid="button-upgrade-annual">
                    Upgrade to Annual
                  </Button>
                  <Button 
                    variant="outline"
                    data-testid="button-cancel-subscription"
                  >
                    Cancel Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Usage Stats */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {usageStats.map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-6 border border-border">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400" data-testid={`text-usage-title-${index}`}>
                          {stat.title}
                        </span>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className="text-2xl font-bold mb-1" data-testid={`text-usage-value-${index}`}>
                        {stat.value}
                      </div>
                      <div className="text-sm text-gray-400" data-testid={`text-usage-limit-${index}`}>
                        {stat.limit}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Plan Features */}
            <Card className="border border-border p-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">Pro Plan Features</h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    {[
                      "Unlimited AI chart analysis",
                      "Swing & scalp trading patterns", 
                      "Advanced risk management",
                      "Trade journaling system"
                    ].map((feature, index) => (
                      <div key={feature} className="flex items-center">
                        <Check className="w-5 h-5 text-green-500 mr-3" />
                        <span data-testid={`text-feature-${index}`}>{feature}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-4">
                    {[
                      "Learning center access",
                      "Real-time market insights",
                      "Position calculator", 
                      "AI performance reviews"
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
