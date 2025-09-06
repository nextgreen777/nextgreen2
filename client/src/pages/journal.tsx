import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Target, TrendingUp, DollarSign, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { TradeForm } from "@/components/trade-form";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/hooks/use-language";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { TradeJournal } from "@shared/schema";

export default function Journal() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const queryClient = useQueryClient();

  if (!user) {
    setLocation("/");
    return null;
  }

  const { data: trades = [], isLoading } = useQuery<TradeJournal[]>({
    queryKey: ["/api/journal", user.id],
    enabled: !!user,
  });

  const deleteTradeJournal = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/journal/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journal", user.id] });
    },
  });

  const calculateStats = () => {
    const totalTrades = trades.length;
    const wins = trades.filter((t) => t.outcome === "win").length;
    const winRate = totalTrades > 0 ? Math.round((wins / totalTrades) * 100) : 0;
    
    const totalPnL = trades.reduce((sum, trade) => {
      return sum + (parseFloat(trade.result || "0") || 0);
    }, 0);

    const winningTrades = trades.filter((t) => t.outcome === "win" && parseFloat(t.result || "0") > 0 && parseFloat(t.risk) > 0);
    const avgRiskReward = winningTrades.length > 0 
      ? winningTrades.reduce((sum, trade) => {
          const reward = parseFloat(trade.result || "0");
          const risk = parseFloat(trade.risk);
          return sum + (reward / risk);
        }, 0) / winningTrades.length
      : 0;

    return {
      totalTrades,
      winRate,
      avgRiskReward: avgRiskReward.toFixed(1),
      totalPnL: totalPnL.toFixed(2)
    };
  };

  const stats = calculateStats();

  const journalStats = [
    {
      title: t("journal.totalTrades"),
      value: stats.totalTrades.toString(),
      icon: BarChart3,
      color: "text-primary"
    },
    {
      title: t("journal.winRate"),
      value: `${stats.winRate}%`,
      icon: Target,
      color: "text-green-500"
    },
    {
      title: t("journal.avgRR"),
      value: `${stats.avgRiskReward}:1`,
      icon: TrendingUp,
      color: "text-primary"
    },
    {
      title: t("journal.totalPnL"),
      value: `$${stats.totalPnL}`,
      icon: DollarSign,
      color: parseFloat(stats.totalPnL) >= 0 ? "text-green-500" : "text-red-500"
    }
  ];

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1 lg:ml-16 ml-0">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-0" data-testid="text-page-title">{t("nav.tradingJournal")}</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <Button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-2"
                data-testid="button-add-trade"
              >
                <Plus className="w-4 h-4" />
                {t("journal.addTrade")}
              </Button>
              <LanguageSwitcher />
              <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-8">
              <h2 className="text-3xl font-bold mb-2">{t("nav.tradingJournal")}</h2>
              <p className="text-gray-400">{t("journal.trackAnalyze")}</p>
            </div>
            
            {/* Journal Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              {journalStats.map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-6 border border-border">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400" data-testid={`text-stat-title-${index}`}>
                          {stat.title}
                        </span>
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className={`text-2xl font-bold ${stat.color}`} data-testid={`text-stat-value-${index}`}>
                        {stat.value}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            {/* Trade Form Modal */}
            {showForm && (
              <TradeForm
                onClose={() => setShowForm(false)}
                onSubmit={() => {
                  setShowForm(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/journal", user.id] });
                }}
              />
            )}
            
            {/* Recent Trades */}
            <Card className="border border-border p-6">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold">{t("journal.recentTrades")}</h3>
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(true)}
                    data-testid="button-add-new-trade"
                  >
                    {t("journal.addNewTrade")}
                  </Button>
                </div>
                
                {isLoading ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400">{t("journal.loadingTrades")}</p>
                  </div>
                ) : trades.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-gray-400">{t("journal.noTradesYet")}</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-left py-3">{t("journal.date")}</th>
                          <th className="text-left py-3">{t("journal.asset")}</th>
                          <th className="text-left py-3">{t("journal.type")}</th>
                          <th className="text-left py-3">{t("journal.setup")}</th>
                          <th className="text-left py-3">{t("journal.risk")}</th>
                          <th className="text-left py-3">{t("journal.result")}</th>
                          <th className="text-left py-3">{t("journal.rr")}</th>
                          <th className="text-left py-3">{t("journal.actions")}</th>
                        </tr>
                      </thead>
                      <tbody className="text-gray-300">
                        {trades.map((trade, index) => {
                          const risk = parseFloat(trade.risk);
                          const result = parseFloat(trade.result || "0");
                          const riskReward = risk > 0 && result > 0 ? (result / risk).toFixed(1) : "0";
                          
                          return (
                            <tr key={trade.id} className="border-b border-gray-800">
                              <td className="py-3" data-testid={`text-trade-date-${index}`}>
                                {new Date(trade.date).toLocaleDateString()}
                              </td>
                              <td className="py-3" data-testid={`text-trade-asset-${index}`}>
                                {trade.asset}
                              </td>
                              <td className="py-3" data-testid={`text-trade-type-${index}`}>
                                {trade.type}
                              </td>
                              <td className="py-3" data-testid={`text-trade-setup-${index}`}>
                                {trade.setup}
                              </td>
                              <td className="py-3" data-testid={`text-trade-risk-${index}`}>
                                ${trade.risk}
                              </td>
                              <td 
                                className={`py-3 ${result >= 0 ? 'text-green-500' : 'text-red-500'}`}
                                data-testid={`text-trade-result-${index}`}
                              >
                                {result >= 0 ? '+' : ''}${trade.result || '0'}
                              </td>
                              <td className="py-3" data-testid={`text-trade-rr-${index}`}>
                                {riskReward}:1
                              </td>
                              <td className="py-3">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => deleteTradeJournal.mutate(trade.id)}
                                  data-testid={`button-delete-trade-${index}`}
                                >
                                  {t("journal.delete")}
                                </Button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
