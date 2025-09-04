import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { BarChart3, BookOpen, GraduationCap } from "lucide-react";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { user, updateUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const [settings, setSettings] = useState({
    language: user?.language || language || "en",
    timezone: user?.timezone || "UTC-5",
    currency: user?.currency || "USD",
    defaultRisk: user?.defaultRisk || "1.25",
    defaultBalance: user?.defaultBalance || "10000",
    tradingStyle: user?.tradingStyle || "swing"
  });

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleSaveSettings = async () => {
    try {
      await updateUser(settings);
      setLanguage(settings.language as "en" | "pt" | "es");
      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to clear all local data? This action cannot be undone.")) {
      localStorage.clear();
      toast({
        title: "Data Cleared",
        description: "All local data has been removed.",
      });
    }
  };

  const handleExportData = () => {
    const data = {
      user,
      settings,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `screentrade-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: "Your data has been downloaded successfully.",
    });
  };

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 ml-64">
        {/* Topbar */}
        <div className="surface-1 px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold" data-testid="text-page-title">{t("nav.settings")}</h1>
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
              <h2 className="text-3xl font-bold mb-2">{t("nav.settings")}</h2>
              <p className="text-gray-400">{t("settings.manageAccount")}</p>
            </div>
            
            {/* User Preferences */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("settings.userPreferences")}</h3>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="language">{t("settings.language")}</Label>
                    <Select 
                      value={settings.language} 
                      onValueChange={(value) => setSettings({ ...settings, language: value })}
                    >
                      <SelectTrigger className="w-full max-w-xs" data-testid="select-language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="pt">Português</SelectItem>
                        <SelectItem value="es">Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="timezone">{t("settings.timezone")}</Label>
                    <Select 
                      value={settings.timezone} 
                      onValueChange={(value) => setSettings({ ...settings, timezone: value })}
                    >
                      <SelectTrigger className="w-full max-w-xs" data-testid="select-timezone">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC-5">{t("settings.easternTime")}</SelectItem>
                        <SelectItem value="UTC-8">{t("settings.pacificTime")}</SelectItem>
                        <SelectItem value="UTC+0">{t("settings.greenwich")}</SelectItem>
                        <SelectItem value="UTC+1">{t("settings.centralEuropean")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="currency">{t("settings.displayCurrency")}</Label>
                    <Select 
                      value={settings.currency} 
                      onValueChange={(value) => setSettings({ ...settings, currency: value })}
                    >
                      <SelectTrigger className="w-full max-w-xs" data-testid="select-currency">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="BRL">BRL (R$)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Trading Preferences */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("settings.tradingPreferences")}</h3>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="default-risk">{t("settings.defaultRisk")}</Label>
                    <Input
                      id="default-risk"
                      type="number"
                      step="0.25"
                      value={settings.defaultRisk}
                      onChange={(e) => setSettings({ ...settings, defaultRisk: e.target.value })}
                      className="w-full max-w-xs"
                      data-testid="input-default-risk"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="default-balance">{t("settings.defaultBalance")}</Label>
                    <Input
                      id="default-balance"
                      type="number"
                      value={settings.defaultBalance}
                      onChange={(e) => setSettings({ ...settings, defaultBalance: e.target.value })}
                      className="w-full max-w-xs"
                      data-testid="input-default-balance"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="trading-style">{t("settings.tradingStyle")}</Label>
                    <Select 
                      value={settings.tradingStyle} 
                      onValueChange={(value) => setSettings({ ...settings, tradingStyle: value })}
                    >
                      <SelectTrigger className="w-full max-w-xs" data-testid="select-trading-style">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="swing">{t("nav.swingTrading")}</SelectItem>
                        <SelectItem value="scalp">{t("nav.scalpTrading")}</SelectItem>
                        <SelectItem value="day">{t("settings.dayTrading")}</SelectItem>
                        <SelectItem value="position">{t("settings.positionTrading")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button onClick={handleSaveSettings} data-testid="button-save-settings">
                    {t("settings.savePreferences")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Account Information */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("settings.accountInfo")}</h3>
                <div className="space-y-4">
                  <div>
                    <div className="text-gray-400 text-sm">{t("settings.accountCreated")}</div>
                    <div className="font-semibold">{t("settings.accountCreatedDate")}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("settings.email")}</div>
                    <div className="font-semibold">{user.email}</div>
                  </div>
                  <div>
                    <div className="text-gray-400 text-sm">{t("settings.name")}</div>
                    <div className="font-semibold">{user.name}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Usage Statistics */}
            <div className="grid md:grid-cols-3 gap-6 mb-8">
              {[
                { title: t("dashboard.tradesAnalyzed"), value: "87", icon: BarChart3, color: "text-primary" },
                { title: t("settings.journalEntries"), value: "43", icon: BookOpen, color: "text-primary" },
                { title: t("dashboard.lessonsCompleted"), value: "12", icon: GraduationCap, color: "text-primary" }
              ].map((stat, index) => (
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
                        {t("settings.currentMonth")}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            {/* Data Management */}
            <Card className="border border-border p-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("settings.dataManagement")}</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{t("settings.clearLocalData")}</h4>
                      <p className="text-sm text-gray-400">
                        {t("settings.clearDataDesc")}
                      </p>
                    </div>
                    <Button
                      onClick={handleClearData}
                      variant="destructive"
                      data-testid="button-clear-data"
                    >
                      {t("settings.clearData")}
                    </Button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{t("settings.exportData")}</h4>
                      <p className="text-sm text-gray-400">
                        {t("settings.exportDataDesc")}
                      </p>
                    </div>
                    <Button
                      onClick={handleExportData}
                      variant="outline"
                      data-testid="button-export-data"
                    >
                      {t("settings.exportJSON")}
                    </Button>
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
