import { useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Target, TrendingUp, DollarSign, Plus, Calendar, Eye, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  const [selectedTrade, setSelectedTrade] = useState<TradeJournal | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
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

  // Filter trades by selected date
  const getTradesForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return trades.filter(trade => 
      new Date(trade.date).toISOString().split('T')[0] === dateString
    );
  };

  // Calendar functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setCurrentDate(newDate);
  };

  const hasTradesOnDate = (date: Date) => {
    return getTradesForDate(date).length > 0;
  };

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
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.tradingJournal")}</h1>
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
        <div className="p-4 lg:p-6 lg:pl-20">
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
                            <tr 
                              key={trade.id} 
                              className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer transition-colors"
                              onClick={() => setSelectedTrade(trade)}
                              data-testid={`row-trade-${index}`}
                            >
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
                                <div className="flex gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTrade(trade);
                                    }}
                                    data-testid={`button-view-trade-${index}`}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteTradeJournal.mutate(trade.id);
                                    }}
                                    data-testid={`button-delete-trade-${index}`}
                                  >
                                    {t("journal.delete")}
                                  </Button>
                                </div>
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

            {/* Calendar */}
            <Card className="border border-border p-6 mt-8">
              <CardContent className="p-0">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    {t("journal.calendar")}
                  </h3>
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigateMonth('prev')}
                      data-testid="button-prev-month"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-lg font-semibold min-w-[200px] text-center">
                      {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </span>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => navigateMonth('next')}
                      data-testid="button-next-month"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-7 gap-2">
                  {/* Week headers */}
                  {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
                    <div key={day} className="text-center py-2 text-sm font-semibold text-gray-400">
                      {day}
                    </div>
                  ))}
                  
                  {/* Empty cells for days before month starts */}
                  {Array.from({ length: getFirstDayOfMonth(currentDate) }, (_, i) => (
                    <div key={`empty-${i}`} className="h-12"></div>
                  ))}
                  
                  {/* Calendar days */}
                  {Array.from({ length: getDaysInMonth(currentDate) }, (_, i) => {
                    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1);
                    const isToday = date.toDateString() === new Date().toDateString();
                    const isSelected = date.toDateString() === selectedDate.toDateString();
                    const hasTrades = hasTradesOnDate(date);
                    
                    return (
                      <button
                        key={i}
                        onClick={() => setSelectedDate(date)}
                        className={`h-12 rounded-lg border transition-all duration-200 relative ${
                          isSelected
                            ? 'bg-primary text-white border-primary'
                            : isToday
                            ? 'bg-blue-900/20 border-blue-500 text-blue-300'
                            : hasTrades
                            ? 'bg-green-900/20 border-green-500/30 text-green-300 hover:bg-green-900/30'
                            : 'border-gray-700 hover:bg-gray-800'
                        }`}
                        data-testid={`calendar-day-${i + 1}`}
                      >
                        <span className="text-sm">{i + 1}</span>
                        {hasTrades && (
                          <div className="absolute top-1 right-1 w-2 h-2 bg-green-500 rounded-full"></div>
                        )}
                      </button>
                    );
                  })}
                </div>
                
                {/* Selected date trades */}
                {selectedDate && (
                  <div className="mt-6 p-4 border border-gray-700 rounded-lg">
                    <h4 className="font-semibold mb-3">
                      Trades em {selectedDate.toLocaleDateString('pt-BR')}
                    </h4>
                    {(() => {
                      const dayTrades = getTradesForDate(selectedDate);
                      return dayTrades.length === 0 ? (
                        <p className="text-gray-400 text-sm">Nenhum trade registrado nesta data</p>
                      ) : (
                        <div className="space-y-2">
                          {dayTrades.map((trade) => (
                            <div 
                              key={trade.id}
                              className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                              onClick={() => setSelectedTrade(trade)}
                              data-testid={`day-trade-${trade.id}`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-medium">{trade.asset}</span>
                                <span className="text-sm text-gray-400">{trade.type}</span>
                                <span className={`text-sm ${parseFloat(trade.result || '0') >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {parseFloat(trade.result || '0') >= 0 ? '+' : ''}${trade.result || '0'}
                                </span>
                              </div>
                              <Eye className="w-4 h-4 text-gray-400" />
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Trade Details Modal */}
            {selectedTrade && (
              <Dialog open={!!selectedTrade} onOpenChange={() => setSelectedTrade(null)}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-gray-900 border-gray-700">
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-primary" />
                      Detalhes do Trade - {selectedTrade.asset}
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="space-y-6 mt-4">
                    {/* Trade Summary */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div>
                          <span className="text-sm text-gray-400">Data:</span>
                          <div className="font-semibold">
                            {new Date(selectedTrade.date).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Ativo:</span>
                          <div className="font-semibold">{selectedTrade.asset}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Tipo:</span>
                          <div className="font-semibold capitalize">{selectedTrade.type}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Setup:</span>
                          <div className="font-semibold">{selectedTrade.setup}</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <span className="text-sm text-gray-400">Risco:</span>
                          <div className="font-semibold text-red-400">${selectedTrade.risk}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Resultado:</span>
                          <div className={`font-semibold ${parseFloat(selectedTrade.result || '0') >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {parseFloat(selectedTrade.result || '0') >= 0 ? '+' : ''}${selectedTrade.result || '0'}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Outcome:</span>
                          <div className={`font-semibold capitalize ${selectedTrade.outcome === 'win' ? 'text-green-500' : 'text-red-500'}`}>
                            {selectedTrade.outcome}
                          </div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">R:R:</span>
                          <div className="font-semibold">
                            {(() => {
                              const risk = parseFloat(selectedTrade.risk);
                              const result = parseFloat(selectedTrade.result || "0");
                              const rr = risk > 0 && result > 0 ? (result / risk).toFixed(1) : "0";
                              return `${rr}:1`;
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Notes Section */}
                    {selectedTrade.notes && (
                      <div className="border border-gray-700 rounded-lg p-4">
                        <h4 className="font-semibold mb-3 text-primary">Anotações:</h4>
                        <div className="bg-gray-800/50 p-4 rounded-lg">
                          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                            {selectedTrade.notes}
                          </p>
                        </div>
                      </div>
                    )}
                    
                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                      <Button 
                        variant="outline" 
                        onClick={() => setSelectedTrade(null)}
                        data-testid="button-close-trade-details"
                      >
                        Fechar
                      </Button>
                      <Button 
                        variant="outline" 
                        className="text-red-400 border-red-400 hover:bg-red-400/10"
                        onClick={() => {
                          deleteTradeJournal.mutate(selectedTrade.id);
                          setSelectedTrade(null);
                        }}
                        data-testid="button-delete-selected-trade"
                      >
                        Excluir Trade
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
