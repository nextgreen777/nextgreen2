import { motion } from "framer-motion";
import { LayoutDashboard, TrendingUp, Activity, Search, GraduationCap, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ChatWidget } from "@/components/chat-widget";
import { FacebookVerification } from "@/components/facebook-verification";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useTradingTracking } from "@/hooks/useMetaPixel";
import { useEffect, useState } from "react";
import { metaPixel } from "@/services/metaPixel";
import { format } from "date-fns";
import { ptBR, enUS, es } from "date-fns/locale";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const { user, loading } = useAuth();
  const { t, language } = useLanguage();
  const { trackDashboardView } = useTradingTracking();

  // State for simulating online traders count with subtle variation
  const [tradersOnline, setTradersOnline] = useState(() => {
    // Initialize with random number in range 2458-2757
    return Math.floor(Math.random() * (2757 - 2458 + 1)) + 2458;
  });

  // Function to get current date formatted by language
  const getCurrentDate = () => {
    const now = new Date();
    const formatMap = {
      pt: { locale: ptBR, pattern: "EEEE, d 'de' MMMM" },
      en: { locale: enUS, pattern: "EEEE, MMMM d" },
      es: { locale: es, pattern: "EEEE, d 'de' MMMM" }
    };
    const config = formatMap[language as keyof typeof formatMap] || formatMap.pt;
    return format(now, config.pattern, { locale: config.locale });
  };

  // Track dashboard view with new Facebook events
  useEffect(() => {
    trackDashboardView();
    // Rastrear visualização do dashboard como conteúdo importante
    metaPixel.trackViewContent('Trading Dashboard', 'Dashboard', {
      user_type: user?.role || 'USER',
      action: 'dashboard_view'
    });
  }, [trackDashboardView, user]);

  // Simulate subtle variation in online traders count
  useEffect(() => {
    const interval = setInterval(() => {
      setTradersOnline(prev => {
        // Create subtle variation: change by 1-3 numbers
        const change = Math.floor(Math.random() * 7) - 3; // -3 to +3
        let newCount = prev + change;
        
        // Ensure within bounds (2458-2757)
        if (newCount < 2458) newCount = 2458 + Math.floor(Math.random() * 5);
        if (newCount > 2757) newCount = 2757 - Math.floor(Math.random() * 5);
        
        return newCount;
      });
    }, 3000 + Math.random() * 2000); // Random interval between 3-5 seconds

    return () => clearInterval(interval);
  }, []);

  // Fetch user statistics - moved before early returns
  const { data: statistics, isLoading: isLoadingStats } = useQuery({
    queryKey: [`/api/statistics/${user?.id}`],
    enabled: !!user?.id && !loading
  });

  // Fetch trade journal data for real P&L calculation - moved before early returns
  // Only fetch journal data if user likely has access (avoid 403 for free users)
  const { data: trades = [], isLoading: isLoadingTrades, error: tradesError } = useQuery({
    queryKey: [`/api/journal/${user?.id}`],
    enabled: !!user?.id && !loading,
    retry: false, // Don't retry on 403 errors
    meta: {
      errorHandler: (error: any) => {
        if (error?.response?.status === 403) {
          // Silently handle 403 errors for free users
          console.info('Journal access requires paid plan');
          return [];
        }
        throw error;
      }
    }
  });

  // Fetch user chart analyses for real analysis count - moved before early returns
  const { data: chartAnalyses = [], isLoading: isLoadingAnalyses } = useQuery({
    queryKey: [`/api/analyses/${user?.id}`],
    enabled: !!user?.id && !loading
  });

  if (loading) {
    return null; // Show loading state while auth is being determined
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  // Calculate real P&L from trade journal
  const calculateJournalPnL = () => {
    // If there's a 403 error, don't try to calculate - user doesn't have journal access
    if (tradesError?.response?.status === 403) return 0;
    if (!trades || !Array.isArray(trades) || trades.length === 0) return 0;
    return trades.reduce((total: number, trade: any) => {
      const result = parseFloat(trade.result || '0') || 0;
      return total + result;
    }, 0);
  };

  // Calculate real win rate from trade journal
  const calculateJournalWinRate = () => {
    // If there's a 403 error, don't try to calculate - user doesn't have journal access
    if (tradesError?.response?.status === 403) return 0;
    if (!trades || !Array.isArray(trades) || trades.length === 0) return 0;
    const wins = trades.filter((trade: any) => trade.outcome === 'win').length;
    return Math.round((wins / trades.length) * 100);
  };

  const totalPnL = calculateJournalPnL();
  const winRate = calculateJournalWinRate();

  const kpiCards = [
    {
      title: t("dashboard.tradesAnalyzed"),
      value: isLoadingAnalyses ? "..." : (Array.isArray(chartAnalyses) ? chartAnalyses.length : 0).toString(),
      icon: LayoutDashboard,
      color: "text-primary"
    },
    {
      title: t("dashboard.winRate"),
      value: isLoadingTrades ? "..." : tradesError?.response?.status === 403 ? "Premium" : `${winRate}%`,
      icon: TrendingUp,
      color: "text-green-500"
    },
    {
      title: t("dashboard.profitFactor"),
      value: isLoadingTrades ? "..." : tradesError?.response?.status === 403 ? "Premium" : `R$ ${totalPnL.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: Activity,
      color: totalPnL >= 0 ? "text-green-500" : "text-red-500"
    },
    {
      title: t("dashboard.lessonsCompleted"),
      value: isLoadingStats ? "..." : ((statistics as any)?.monthlyAnalyses || 0).toString(),
      icon: GraduationCap,
      color: "text-primary"
    }
  ];

  const tradingTools = [
    {
      title: t("nav.swingTrading"),
      description: t("dashboard.swingTradingDesc"),
      icon: TrendingUp,
      badge: t("dashboard.swingActive"),
      badgeColor: "bg-primary/20 text-primary",
      onClick: () => setLocation("/swing-trading")
    },
    {
      title: t("nav.scalpTrading"),
      description: t("dashboard.scalpTradingDesc"),
      icon: Activity,
      badge: t("dashboard.scalpActive"),
      badgeColor: "bg-green-500/20 text-green-500",
      onClick: () => setLocation("/scalp-trading")
    }
  ];

  const quickTools = [
    {
      title: t("nav.swingTrading"),
      subtitle: t("dashboard.popular"),
      icon: TrendingUp,
      onClick: () => setLocation("/swing-trading")
    },
    {
      title: t("nav.scalpTrading"),
      subtitle: t("dashboard.new"),
      icon: Activity,
      onClick: () => setLocation("/scalp-trading")
    },
    {
      title: t("dashboard.reviewTrades"),
      subtitle: t("dashboard.technical"),
      icon: Search,
      onClick: () => setLocation("/trade-reviews")
    },
    {
      title: t("dashboard.learningCenter"),
      subtitle: t("dashboard.fundamentals"),
      icon: GraduationCap,
      onClick: () => setLocation("/learning")
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.dashboard")}</h1>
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
              <h2 className="text-3xl font-bold mb-2" data-testid="text-welcome">
                {t("dashboard.goodAfternoon")}, {user.name}!
              </h2>
              <p className="text-gray-400">{getCurrentDate()} • {t("dashboard.tradingCommandCenter")}</p>
            </div>
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" data-testid="stats-overview">
              {kpiCards.map((kpi, index) => (
                <motion.div
                  key={kpi.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-6 border border-border">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400" data-testid={`text-kpi-title-${index}`}>
                          {kpi.title}
                        </span>
                        <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                      </div>
                      <div className="text-2xl font-bold" data-testid={`text-kpi-value-${index}`}>
                        {kpi.value}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            
            {/* Trading Types */}
            <div className="grid md:grid-cols-2 gap-6 mb-8" data-testid="recent-analyses">
              {tradingTools.map((tool, index) => (
                <motion.div
                  key={tool.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                >
                  <Card className="p-6 border border-border">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold" data-testid={`text-tool-title-${index}`}>
                          {tool.title}
                        </h3>
                        <span className={`px-2 py-1 rounded-md text-sm ${tool.badgeColor}`}>
                          {tool.badge}
                        </span>
                      </div>
                      <p className="text-gray-400 mb-6">{tool.description}</p>
                      <Button 
                        onClick={tool.onClick}
                        className="w-full"
                        data-testid={`button-analyze-${tool.title.toLowerCase().replace(' ', '-')}`}
                      >
                        {t("dashboard.analyzeCharts")}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            {/* Trading Tools */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-6">{t("dashboard.tradingTools")}</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {quickTools.map((tool, index) => (
                  <motion.div
                    key={tool.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.6 + index * 0.1 }}
                  >
                    <Card 
                      className="p-6 border border-border hover:bg-secondary transition-colors cursor-pointer"
                      onClick={tool.onClick}
                    >
                      <CardContent className="p-0 text-center">
                        <tool.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                        <span className="block font-medium" data-testid={`text-quick-tool-${index}`}>
                          {tool.title}
                        </span>
                        <span className="text-sm text-gray-400">{tool.subtitle}</span>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
            
            {/* Trading Community */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">{t("dashboard.tradingCommunity")}</h3>
                <span className="text-green-500 text-sm flex items-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  {tradersOnline.toLocaleString()} {t("dashboard.tradersOnline")}
                </span>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6 border border-border">
                  <CardContent className="p-0">
                    <div className="flex items-center mb-4">
                      <TrendingUp className="w-5 h-5 text-primary mr-2" />
                      <span className="font-medium">{t("dashboard.weeklyAnalysis")}</span>
                    </div>
                    <p className="text-gray-400">{t("dashboard.marketSentiment")}</p>
                  </CardContent>
                </Card>
                
                <Card className="p-6 border border-border">
                  <CardContent className="p-0">
                    <div className="flex items-center mb-4">
                      <BookOpen className="w-5 h-5 text-primary mr-2" />
                      <span className="font-medium">{t("dashboard.newContent")}</span>
                    </div>
                    <p className="text-gray-400">{t("dashboard.patternGuide")}</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Chat Widget */}
      <ChatWidget />
      
    </div>
  );
}
