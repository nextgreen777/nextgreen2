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
import { User, Mail, Phone, Key, DollarSign, TrendingUp, Globe, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function Settings() {
  const [, setLocation] = useLocation();
  const { user, updateUser } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || ""
  });

  const [preferences, setPreferences] = useState({
    language: user?.language || language || "en",
    timezone: user?.timezone || "UTC-5",
    currency: user?.currency || "USD"
  });

  const [tradingSettings, setTradingSettings] = useState({
    defaultRisk: user?.defaultRisk || "1.25",
    defaultBalance: user?.defaultBalance || "10000",
    tradingStyle: user?.tradingStyle || "swing"
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [isLoading, setIsLoading] = useState(false);

  if (!user) {
    setLocation("/");
    return null;
  }

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      await updateUser(profileData);
      toast({
        title: t("settings.profileUpdated"),
        description: t("settings.profileUpdatedDesc"),
      });
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("settings.updateError"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setIsLoading(true);
    try {
      await updateUser(preferences);
      setLanguage(preferences.language as "en" | "pt" | "es");
      toast({
        title: t("settings.preferencesUpdated"),
        description: t("settings.preferencesUpdatedDesc"),
      });
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("settings.updateError"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTradingSettings = async () => {
    setIsLoading(true);
    try {
      await updateUser(tradingSettings);
      toast({
        title: t("settings.tradingSettingsUpdated"),
        description: t("settings.tradingSettingsUpdatedDesc"),
      });
    } catch (error) {
      toast({
        title: t("common.error"),
        description: t("settings.updateError"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast({
        title: t("common.error"),
        description: t("settings.passwordMismatch"),
        variant: "destructive",
      });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast({
        title: t("common.error"),
        description: t("settings.passwordTooShort"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await apiRequest(`/api/user/${user?.id}/password`, {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
      toast({
        title: t("settings.passwordUpdated"),
        description: t("settings.passwordUpdatedDesc"),
      });
    } catch (error: any) {
      toast({
        title: t("common.error"),
        description: error.message || t("settings.passwordUpdateError"),
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
            
            {/* Profile Information */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-6">
                  <User className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-semibold">{t("settings.profileInfo")}</h3>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <Label htmlFor="name">{t("settings.name")}</Label>
                    <Input
                      id="name"
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full"
                      data-testid="input-name"
                      placeholder={t("settings.enterName")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email">{t("settings.email")}</Label>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        className="w-full"
                        data-testid="input-email"
                        placeholder={t("settings.enterEmail")}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="phone">{t("settings.phone")}</Label>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full"
                        data-testid="input-phone"
                        placeholder={t("settings.enterPhone")}
                      />
                    </div>
                  </div>
                  
                  <Button 
                    onClick={handleSaveProfile}
                    disabled={isLoading}
                    data-testid="button-save-profile"
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? t("common.saving") : t("settings.saveProfile")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* User Preferences */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-6">
                  <Globe className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-semibold">{t("settings.userPreferences")}</h3>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="language">{t("settings.language")}</Label>
                    <Select 
                      value={preferences.language} 
                      onValueChange={(value) => setPreferences({ ...preferences, language: value })}
                    >
                      <SelectTrigger className="w-full" data-testid="select-language">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pt">🇧🇷 Português</SelectItem>
                        <SelectItem value="en">🇺🇸 English</SelectItem>
                        <SelectItem value="es">🇪🇸 Español</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="timezone">{t("settings.timezone")}</Label>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <Select 
                        value={preferences.timezone} 
                        onValueChange={(value) => setPreferences({ ...preferences, timezone: value })}
                      >
                        <SelectTrigger className="w-full" data-testid="select-timezone">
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
                  </div>
                  
                  <div>
                    <Label htmlFor="currency">{t("settings.displayCurrency")}</Label>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <Select 
                        value={preferences.currency} 
                        onValueChange={(value) => setPreferences({ ...preferences, currency: value })}
                      >
                        <SelectTrigger className="w-full" data-testid="select-currency">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="USD">💵 USD ($)</SelectItem>
                          <SelectItem value="BRL">💰 BRL (R$)</SelectItem>
                          <SelectItem value="EUR">💶 EUR (€)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button 
                    onClick={handleSavePreferences}
                    disabled={isLoading}
                    data-testid="button-save-preferences"
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? t("common.saving") : t("settings.savePreferences")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Trading Settings */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-6">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-semibold">{t("settings.tradingSettings")}</h3>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="default-risk">{t("settings.defaultRisk")}</Label>
                    <Input
                      id="default-risk"
                      type="number"
                      step="0.25"
                      min="0.1"
                      max="10"
                      value={tradingSettings.defaultRisk}
                      onChange={(e) => setTradingSettings({ ...tradingSettings, defaultRisk: e.target.value })}
                      className="w-full"
                      data-testid="input-default-risk"
                      placeholder="1.25"
                    />
                    <div className="text-xs text-gray-400 mt-1">{t("settings.riskPercentage")}</div>
                  </div>
                  
                  <div>
                    <Label htmlFor="default-balance">{t("settings.defaultBalance")}</Label>
                    <Input
                      id="default-balance"
                      type="number"
                      min="100"
                      value={tradingSettings.defaultBalance}
                      onChange={(e) => setTradingSettings({ ...tradingSettings, defaultBalance: e.target.value })}
                      className="w-full"
                      data-testid="input-default-balance"
                      placeholder="10000"
                    />
                    <div className="text-xs text-gray-400 mt-1">{t("settings.balanceInfo")}</div>
                  </div>
                  
                  <div>
                    <Label htmlFor="trading-style">{t("settings.tradingStyle")}</Label>
                    <Select 
                      value={tradingSettings.tradingStyle} 
                      onValueChange={(value) => setTradingSettings({ ...tradingSettings, tradingStyle: value })}
                    >
                      <SelectTrigger className="w-full" data-testid="select-trading-style">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="swing">{t("nav.swingTrading")}</SelectItem>
                        <SelectItem value="scalp">{t("nav.scalpTrading")}</SelectItem>
                        <SelectItem value="day">{t("settings.dayTrading")}</SelectItem>
                        <SelectItem value="position">{t("settings.positionTrading")}</SelectItem>
                      </SelectContent>
                    </Select>
                    <div className="text-xs text-gray-400 mt-1">{t("settings.defaultTradingType")}</div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button 
                    onClick={handleSaveTradingSettings}
                    disabled={isLoading}
                    data-testid="button-save-trading"
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? t("common.saving") : t("settings.saveTradingSettings")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Change Password */}
            <Card className="border border-border p-6 mb-6">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 mb-6">
                  <Key className="w-6 h-6 text-primary" />
                  <h3 className="text-xl font-semibold">{t("settings.changePassword")}</h3>
                </div>
                
                <div className="space-y-6 max-w-md">
                  <div>
                    <Label htmlFor="current-password">{t("settings.currentPassword")}</Label>
                    <Input
                      id="current-password"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full"
                      data-testid="input-current-password"
                      placeholder={t("settings.enterCurrentPassword")}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="new-password">{t("settings.newPassword")}</Label>
                    <Input
                      id="new-password"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full"
                      data-testid="input-new-password"
                      placeholder={t("settings.enterNewPassword")}
                    />
                    <div className="text-xs text-gray-400 mt-1">{t("settings.passwordMinLength")}</div>
                  </div>
                  
                  <div>
                    <Label htmlFor="confirm-password">{t("settings.confirmPassword")}</Label>
                    <Input
                      id="confirm-password"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full"
                      data-testid="input-confirm-password"
                      placeholder={t("settings.confirmNewPassword")}
                    />
                  </div>
                  
                  <Button 
                    onClick={handleChangePassword}
                    disabled={isLoading || !passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword}
                    data-testid="button-change-password"
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? t("common.saving") : t("settings.updatePassword")}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Account Information */}
            <Card className="border border-border p-6">
              <CardContent className="p-0">
                <h3 className="text-xl font-semibold mb-6">{t("settings.accountInfo")}</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <div className="text-gray-400 text-sm">{t("settings.accountCreated")}</div>
                      <div className="font-semibold">{t("settings.accountCreatedDate")}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-sm">{t("settings.userId")}</div>
                      <div className="font-mono text-sm bg-gray-800 p-2 rounded truncate">{user.id}</div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-gray-400 text-sm">{t("settings.accountRole")}</div>
                      <div className="font-semibold">{user.role === "ADMIN" ? t("settings.admin") : t("settings.user")}</div>
                    </div>
                    <div>
                      <div className="text-gray-400 text-sm">{t("settings.accountStatus")}</div>
                      <div className={`font-semibold ${user.isActive ? 'text-green-500' : 'text-red-500'}`}>
                        {user.isActive ? t("settings.active") : t("settings.inactive")}
                      </div>
                    </div>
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
