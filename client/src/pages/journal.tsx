import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart3, Target, TrendingUp, DollarSign, Plus, Calendar, Eye, X, ChevronLeft, ChevronRight } from "lucide-react";
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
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
import { getLocalDateString, isSameLocalDate, createLocalDate } from "@/lib/dateUtils";

export default function Journal() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [selectedTrade, setSelectedTrade] = useState<TradeJournal | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tradeTypeFilter, setTradeTypeFilter] = useState<string>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<string>('all');
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageModalSrc, setImageModalSrc] = useState<string>("");
  const [chartFilter, setChartFilter] = useState<'investimento' | 'lucro' | 'ambos'>('ambos');
  const [chartDateFilter, setChartDateFilter] = useState<'7dias' | '30dias' | '90dias' | 'mes_atual' | 'todos'>('todos');
  const queryClient = useQueryClient();

  if (!user) {
    setLocation("/");
    return null;
  }

  const { data: trades = [], isLoading } = useQuery<TradeJournal[]>({
    queryKey: ["/api/journal", user.id],
    enabled: !!user,
    retry: false, // Don't retry on 403 errors
    meta: {
      errorHandler: (error: any) => {
        if (error?.response?.status === 403) {
          // Silently handle 403 errors for free users
          console.info('Journal access requires paid plan');
          return [];
        }
        throw error;
      },
    },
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

    const totalInvestment = trades.reduce((sum, trade) => {
      return sum + (parseFloat(trade.investmentAmount || "0") || 0);
    }, 0);

    return {
      totalTrades,
      winRate,
      totalInvestment: totalInvestment.toFixed(2),
      totalPnL: totalPnL.toFixed(2)
    };
  };

  const stats = calculateStats();

  // Filter trades by date range for chart
  const getFilteredTradesForChart = useMemo(() => {
    if (trades.length === 0) return [];

    // Get the most recent trade date to use as reference
    const sortedTrades = [...trades].sort((a, b) => {
      const dateA = typeof a.date === 'string' ? new Date(a.date) : a.date;
      const dateB = typeof b.date === 'string' ? new Date(b.date) : b.date;
      return dateB.getTime() - dateA.getTime(); // Most recent first
    });

    const mostRecentTradeDate = typeof sortedTrades[0].date === 'string' 
      ? new Date(sortedTrades[0].date) 
      : sortedTrades[0].date;

    let filterDate = new Date();

    switch (chartDateFilter) {
      case '7dias':
        // Get exactly the last 7 days from the most recent trade
        filterDate = new Date(mostRecentTradeDate);
        filterDate.setDate(mostRecentTradeDate.getDate() - 6); // 6 days ago + most recent = 7 days
        filterDate.setHours(0, 0, 0, 0);
        break;
      case '30dias':
        // Get exactly the last 30 days from the most recent trade
        filterDate = new Date(mostRecentTradeDate);
        filterDate.setDate(mostRecentTradeDate.getDate() - 29);
        filterDate.setHours(0, 0, 0, 0);
        break;
      case '90dias':
        // Get exactly the last 90 days from the most recent trade
        filterDate = new Date(mostRecentTradeDate);
        filterDate.setDate(mostRecentTradeDate.getDate() - 89);
        filterDate.setHours(0, 0, 0, 0);
        break;
      case 'mes_atual':
        const now = new Date();
        filterDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'todos':
      default:
        filterDate = new Date(0); // Início dos tempos
        break;
    }

    return trades.filter(trade => {
      const tradeDate = typeof trade.date === 'string' ? new Date(trade.date) : trade.date;
      return tradeDate >= filterDate;
    });
  }, [trades, chartDateFilter]);

  // Prepare chart data for cartesian graph - grouped by day
  const chartData = useMemo(() => {
    if (getFilteredTradesForChart.length === 0) return [];

    // Group trades by day
    const tradesByDay = new Map();
    
    getFilteredTradesForChart.forEach(trade => {
      const tradeDate = typeof trade.date === 'string' ? new Date(trade.date) : trade.date;
      const dayKey = getLocalDateString(tradeDate); // YYYY-MM-DD format
      
      if (!tradesByDay.has(dayKey)) {
        tradesByDay.set(dayKey, {
          date: tradeDate,
          totalInvestment: 0,
          totalProfit: 0,
          tradeCount: 0
        });
      }
      
      const dayData = tradesByDay.get(dayKey);
      const investment = parseFloat(trade.investmentAmount || "0");
      const result = parseFloat(trade.result || "0");
      
      
      dayData.totalInvestment += investment;
      dayData.totalProfit += result;
      dayData.tradeCount += 1;
    });

    // Convert to array and sort by date
    const sortedDays = Array.from(tradesByDay.values()).sort((a, b) => {
      return a.date.getTime() - b.date.getTime();
    });

    // Calculate cumulative values
    let cumulativeInvestment = 0;
    let cumulativeProfit = 0;

    return sortedDays.map((dayData, index) => {
      cumulativeInvestment += dayData.totalInvestment;
      cumulativeProfit += dayData.totalProfit;
      
      
      // Format date intelligently based on selected filter
      let formattedDate = '';
      
      switch (chartDateFilter) {
        case '7dias':
          // For 7 days: just show day of week + day
          formattedDate = dayData.date.toLocaleDateString('pt-BR', { 
            weekday: 'short',
            day: 'numeric'
          });
          break;
        case '30dias':
          // For 30 days: show day + month abbreviated
          formattedDate = dayData.date.toLocaleDateString('pt-BR', { 
            day: 'numeric',
            month: 'short'
          });
          break;
        case '90dias':
          // For 90 days: show day + month very short
          formattedDate = dayData.date.toLocaleDateString('pt-BR', { 
            day: '2-digit',
            month: 'short'
          });
          break;
        case 'mes_atual':
          // For current month: just show day
          formattedDate = dayData.date.getDate().toString();
          break;
        case 'todos':
        default:
          // For all: show month + year
          formattedDate = dayData.date.toLocaleDateString('pt-BR', { 
            month: 'short',
            year: '2-digit'
          });
          break;
      }
      
      // Nova lógica para "Lucro + Investimento" considerando prejuízos
      let lucroMaisInvestimento;
      
      // Se há prejuízo acumulado significativo (maior que 50% do investimento), mostrar como negativo
      const investmentLossRatio = Math.abs(cumulativeProfit) / cumulativeInvestment;
      
      if (cumulativeProfit < 0 && investmentLossRatio > 0.5) {
        // Para grandes perdas: mostrar apenas o prejuízo (como sugerido pelo usuário)
        lucroMaisInvestimento = cumulativeProfit;
      } else {
        // Cálculo normal: lucro + investimento
        lucroMaisInvestimento = cumulativeProfit + cumulativeInvestment;
      }
      
      return {
        date: formattedDate,
        fullDate: getLocalDateString(dayData.date), // Keep full date for tooltip
        investimento: cumulativeInvestment,
        lucro: cumulativeProfit,
        lucroMaisInvestimento: lucroMaisInvestimento, // For ratio calculation
        dayIndex: index + 1,
        tradesCount: dayData.tradeCount // For tooltip info
      };
    });
  }, [getFilteredTradesForChart, chartDateFilter]);

  // Filter trades by selected date and filters
  const getTradesForDate = (date: Date) => {
    return trades.filter(trade => {
      const matchesDate = isSameLocalDate(trade.date, date);
      const matchesOutcome = outcomeFilter === 'all' || trade.outcome === outcomeFilter;
      return matchesDate && matchesOutcome;
    });
  };

  const getFilteredTrades = () => {
    return trades.filter(trade => {
      const matchesOutcome = outcomeFilter === 'all' || trade.outcome === outcomeFilter;
      return matchesOutcome;
    });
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

  // Sync chart date filter with calendar navigation
  const syncChartWithCalendar = (period: '7dias' | '30dias' | '90dias' | 'mes_atual' | 'todos') => {
    setChartDateFilter(period);
    
    // Navigate calendar to relevant month based on period
    if (period === 'mes_atual') {
      setCurrentDate(new Date());
    } else if (period !== 'todos') {
      const now = new Date();
      const daysBack = period === '7dias' ? 7 : period === '30dias' ? 30 : 90;
      const targetDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      setCurrentDate(targetDate);
    }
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
      title: "Investimento Total",
      value: `R$ ${stats.totalInvestment}`,
      icon: TrendingUp,
      color: "text-blue-500"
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
        <div className="surface-1 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold ml-10 sm:ml-12 lg:ml-16" data-testid="text-page-title">{t("nav.tradingJournal")}</h1>
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="lg:hidden">
                <Button
                  onClick={() => setShowForm(true)}
                  size="sm"
                  className="flex items-center gap-1"
                  data-testid="button-add-trade-mobile"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden xs:inline">{t("journal.addTrade")}</span>
                </Button>
              </div>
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
              </div>
              <div className="flex lg:hidden items-center space-x-2">
                <LanguageSwitcher />
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-3 sm:p-4 lg:p-6 lg:pl-20 min-w-0 flex-1 overflow-x-hidden">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 sm:mb-8">
              <h2 className="text-2xl sm:text-3xl font-bold mb-2">{t("nav.tradingJournal")}</h2>
              <p className="text-gray-400 text-sm sm:text-base">{t("journal.trackAnalyze")}</p>
            </div>
            
            {/* Journal Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              {journalStats.map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="p-4 sm:p-6 border border-border">
                    <CardContent className="p-0">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-400 text-xs sm:text-sm" data-testid={`text-stat-title-${index}`}>
                          {stat.title}
                        </span>
                        <stat.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${stat.color}`} />
                      </div>
                      <div className={`text-xl sm:text-2xl font-bold ${stat.color}`} data-testid={`text-stat-value-${index}`}>
                        {stat.value}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            {/* Cartesian Chart - Investment & Profit Curves */}
            {chartData.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mb-6 sm:mb-8"
              >
                <Card className="border border-border p-4 sm:p-6">
                  <CardContent className="p-0">
                    <div className="flex flex-col gap-4 mb-4 sm:mb-6">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <h3 className="text-lg sm:text-xl font-semibold">📈 Gráfico de Performance</h3>
                        
                        {/* Line Filter Buttons */}
                        <div className="flex gap-2">
                          <Button
                            variant={chartFilter === 'investimento' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartFilter('investimento')}
                            className="text-xs"
                          >
                            Investimento
                          </Button>
                          <Button
                            variant={chartFilter === 'lucro' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartFilter('lucro')}
                            className={`text-xs ${chartFilter === 'lucro' 
                              ? 'bg-green-600 hover:bg-green-700 border-green-600 text-white' 
                              : 'border-green-600 text-green-600 hover:bg-green-600 hover:text-white'
                            }`}
                          >
                            Lucro
                          </Button>
                          <Button
                            variant={chartFilter === 'ambos' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setChartFilter('ambos')}
                            className="text-xs"
                          >
                            Ambos
                          </Button>
                        </div>
                      </div>
                      
                      {/* Date Filter Buttons */}
                      <div className="flex flex-wrap gap-2 justify-center">
                        <Button
                          variant={chartDateFilter === '7dias' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => syncChartWithCalendar('7dias')}
                          className="text-xs"
                        >
                          7 Dias
                        </Button>
                        <Button
                          variant={chartDateFilter === '30dias' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => syncChartWithCalendar('30dias')}
                          className="text-xs"
                        >
                          30 Dias
                        </Button>
                        <Button
                          variant={chartDateFilter === '90dias' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => syncChartWithCalendar('90dias')}
                          className="text-xs"
                        >
                          90 Dias
                        </Button>
                        <Button
                          variant={chartDateFilter === 'mes_atual' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => syncChartWithCalendar('mes_atual')}
                          className="text-xs"
                        >
                          Mês Atual
                        </Button>
                        <Button
                          variant={chartDateFilter === 'todos' ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => syncChartWithCalendar('todos')}
                          className="text-xs"
                        >
                          Todos
                        </Button>
                      </div>
                    </div>
                    
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart 
                          data={chartData} 
                          margin={{ 
                            top: 20, 
                            right: 30, 
                            left: 20, 
                            bottom: chartData.length > 12 && chartDateFilter !== '7dias' ? 60 : 40 
                          }}
                        >
                          <defs>
                            <linearGradient id="colorInvestimento" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                            </linearGradient>
                            <linearGradient id="colorLucro" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                            </linearGradient>
                            <linearGradient id="colorLucroNegativo" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#EF4444" stopOpacity={0.8}/>
                              <stop offset="95%" stopColor="#EF4444" stopOpacity={0.1}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#9CA3AF"
                            fontSize={11}
                            axisLine={false}
                            tickLine={false}
                            interval={(() => {
                              // Smart interval based on filter and data length
                              if (chartDateFilter === '7dias') return 0; // Show all for 7 days
                              if (chartDateFilter === '30dias') return chartData.length > 15 ? 2 : 0;
                              if (chartDateFilter === '90dias') return chartData.length > 20 ? 4 : 2;
                              if (chartDateFilter === 'mes_atual') return chartData.length > 10 ? 2 : 0;
                              return chartData.length > 10 ? Math.ceil(chartData.length / 6) : 2; // For 'todos'
                            })()}
                            tick={{ 
                              fontSize: chartDateFilter === 'mes_atual' ? 12 : 11, 
                              fill: '#9CA3AF',
                              textAnchor: chartData.length > 12 && chartDateFilter !== '7dias' ? 'end' : 'middle',
                              transform: chartData.length > 12 && chartDateFilter !== '7dias' ? 'rotate(-45)' : undefined
                            }}
                            height={chartData.length > 12 && chartDateFilter !== '7dias' ? 60 : 40}
                          />
                          <YAxis 
                            stroke="#9CA3AF"
                            fontSize={10}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={(value) => `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`}
                            domain={['dataMin', 'dataMax']}
                            allowDataOverflow={false}
                          />
                          <Tooltip 
                            formatter={(value: number, name: string, payload: any) => {
                              if (chartFilter === 'ambos') {
                                // Ordenar: Lucro + Investimento primeiro, depois Investimento Acumulado
                                if (name === 'lucroMaisInvestimento') {
                                  return [
                                    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                    'Lucro + Investimento'
                                  ];
                                } else {
                                  return [
                                    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                    'Investimento Acumulado'
                                  ];
                                }
                              }
                              return [
                                `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
                                name === 'investimento' ? 'Investimento Acumulado' : 'Lucro Acumulado'
                              ];
                            }}
                            labelFormatter={(label) => {
                              // Find the data point to get the full date and trades count
                              const dataPoint = chartData.find(d => d.date === label);
                              if (dataPoint && dataPoint.fullDate) {
                                const [year, month, day] = dataPoint.fullDate.split('-');
                                const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                                const formattedDate = date.toLocaleDateString('pt-BR', {
                                  weekday: 'long',
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric'
                                });
                                const tradesInfo = dataPoint.tradesCount ? 
                                  ` • ${dataPoint.tradesCount} trade${dataPoint.tradesCount > 1 ? 's' : ''}` : '';
                                return formattedDate + tradesInfo;
                              }
                              return label;
                            }}
                            labelStyle={{ color: '#FFFFFF' }}
                            contentStyle={{ 
                              backgroundColor: '#1F2937', 
                              border: '1px solid #374151',
                              borderRadius: '8px',
                              color: '#fff'
                            }}
                          />
                          {chartFilter === 'ambos' ? (
                            <>
                              {/* Lucro + Investimento primeiro para aparecer acima no tooltip */}
                              <Area 
                                type="monotone" 
                                dataKey="lucroMaisInvestimento" 
                                stroke={(() => {
                                  // Verifica se há valores negativos no dataset
                                  const hasNegativeValues = chartData.some(d => d.lucroMaisInvestimento < 0);
                                  return hasNegativeValues ? "#EF4444" : "#10B981"; // Vermelho se negativo, verde se positivo
                                })()} 
                                strokeWidth={2}
                                fill={(() => {
                                  const hasNegativeValues = chartData.some(d => d.lucroMaisInvestimento < 0);
                                  return hasNegativeValues ? "url(#colorLucroNegativo)" : "url(#colorLucro)";
                                })()}
                                dot={false}
                              />
                              {/* Investimento Acumulado depois para aparecer abaixo no tooltip */}
                              <Area 
                                type="monotone" 
                                dataKey="investimento" 
                                stroke="#3B82F6" 
                                strokeWidth={2}
                                fill="url(#colorInvestimento)"
                                dot={false}
                              />
                            </>
                          ) : (
                            <>
                              {chartFilter !== 'lucro' && (
                                <Area 
                                  type="monotone" 
                                  dataKey="investimento" 
                                  stroke="#3B82F6" 
                                  strokeWidth={2}
                                  fill="url(#colorInvestimento)"
                                  dot={false}
                                />
                              )}
                              {chartFilter !== 'investimento' && (
                                <Area 
                                  type="monotone" 
                                  dataKey="lucro" 
                                  stroke={(() => {
                                    const hasNegativeValues = chartData.some(d => d.lucro < 0);
                                    return hasNegativeValues ? "#EF4444" : "#10B981";
                                  })()} 
                                  strokeWidth={2}
                                  fill={(() => {
                                    const hasNegativeValues = chartData.some(d => d.lucro < 0);
                                    return hasNegativeValues ? "url(#colorLucroNegativo)" : "url(#colorLucro)";
                                  })()}
                                  dot={false}
                                />
                              )}
                            </>
                          )}
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
            
            {/* Trade Form Modal */}
            {showForm && (
              <TradeForm
                onClose={() => setShowForm(false)}
                onSubmit={() => {
                  setShowForm(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/journal", user.id] });
                }}
                selectedDate={selectedDate}
              />
            )}
            
            {/* Recent Trades */}
            <Card className="border border-border p-4 sm:p-6">
              <CardContent className="p-0">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-3">
                  <h3 className="text-lg sm:text-xl font-semibold">{t("journal.recentTrades")}</h3>
                  <Button
                    variant="outline"
                    onClick={() => setShowForm(true)}
                    size="sm"
                    className="self-start sm:self-auto"
                    data-testid="button-add-new-trade"
                  >
                    <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                    <span className="text-sm">{t("journal.addNewTrade")}</span>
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
                  <>
                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto w-full">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-gray-700">
                            <th className="text-left py-3 text-sm">{t("journal.date")}</th>
                            <th className="text-left py-3 text-sm">{t("journal.asset")}</th>
                            <th className="text-left py-3 text-sm">Investimento</th>
                            <th className="text-left py-3 text-sm">Payout</th>
                            <th className="text-left py-3 text-sm">Resultado</th>
                            <th className="text-left py-3 text-sm">Status</th>
                            <th className="text-left py-3 text-sm">{t("journal.actions")}</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-300">
                          {trades.map((trade, index) => {
                            const investment = parseFloat(trade.investmentAmount || '0') || 0;
                            const result = parseFloat(trade.result || "0");
                            const payout = trade.payout ? (parseFloat(trade.payout) * 100).toFixed(1) : "-";
                            
                            return (
                              <tr 
                                key={trade.id} 
                                className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer transition-colors"
                                onClick={() => setSelectedTrade(trade)}
                                data-testid={`row-trade-${index}`}
                              >
                                <td className="py-3 text-sm" data-testid={`text-trade-date-${index}`}>
                                  {(() => {
                                    try {
                                      return createLocalDate(trade.date).toLocaleDateString('pt-BR');
                                    } catch (error) {
                                      console.warn('Error formatting trade date:', trade.date, error);
                                      return 'Data inválida';
                                    }
                                  })()}
                                </td>
                                <td className="py-3 text-sm font-semibold" data-testid={`text-trade-asset-${index}`}>
                                  {trade.asset}
                                </td>
                                <td className="py-3 text-sm text-blue-400" data-testid={`text-trade-investment-${index}`}>
                                  R$ {investment.toFixed(2)}
                                </td>
                                <td className="py-3 text-sm" data-testid={`text-trade-payout-${index}`}>
                                  {trade.outcome === 'win' ? `${payout}%` : '-'}
                                </td>
                                <td 
                                  className={`py-3 text-sm font-semibold ${result >= 0 ? 'text-green-500' : 'text-red-500'}`}
                                  data-testid={`text-trade-result-${index}`}
                                >
                                  {result >= 0 ? '+' : ''}R$ {Math.abs(result).toFixed(2)}
                                </td>
                                <td className="py-3 text-sm" data-testid={`text-trade-status-${index}`}>
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                    trade.outcome === 'win' 
                                      ? 'bg-green-500/20 text-green-500' 
                                      : 'bg-red-500/20 text-red-500'
                                  }`}>
                                    {trade.outcome === 'win' ? '✅ WIN' : '❌ LOSS'}
                                  </span>
                                </td>
                                <td className="py-3">
                                  <div className="flex gap-1">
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
                                      <X className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile Cards */}
                    <div className="lg:hidden space-y-4 w-full overflow-x-hidden">
                      {trades.map((trade, index) => {
                        const investment = parseFloat(trade.investmentAmount || '0') || 0;
                        const result = parseFloat(trade.result || "0");
                        const payout = trade.payout ? (parseFloat(trade.payout) * 100).toFixed(1) : "-";
                        
                        return (
                          <div 
                            key={trade.id}
                            className="bg-gray-800/40 border border-gray-700 rounded-lg p-3 sm:p-4 cursor-pointer hover:bg-gray-800/60 transition-colors w-full min-w-0"
                            onClick={() => setSelectedTrade(trade)}
                            data-testid={`mobile-trade-card-${index}`}
                          >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-2">
                                <div className={`w-3 h-3 rounded-full ${trade.outcome === 'win' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                <span className="font-bold text-white text-lg">{trade.asset}</span>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                  trade.outcome === 'win' 
                                    ? 'bg-green-500/20 text-green-500' 
                                    : 'bg-red-500/20 text-red-500'
                                }`}>
                                  {trade.outcome === 'win' ? '✅ WIN' : '❌ LOSS'}
                                </span>
                              </div>
                              <div className="text-xs text-gray-400">
                                {(() => {
                                  try {
                                    return createLocalDate(trade.date).toLocaleDateString('pt-BR');
                                  } catch (error) {
                                    console.warn('Error formatting mobile trade date:', trade.date, error);
                                    return 'Data inválida';
                                  }
                                })()}
                              </div>
                            </div>
                            
                            {/* Details Grid */}
                            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 mb-3 min-w-0">
                              <div>
                                <span className="text-xs text-gray-400">Investimento:</span>
                                <div className="text-sm font-semibold text-blue-400">R$ {investment.toFixed(2)}</div>
                              </div>
                              {trade.outcome === 'win' && trade.payout && (
                                <div>
                                  <span className="text-xs text-gray-400">Payout:</span>
                                  <div className="text-sm font-semibold text-yellow-400">{payout}%</div>
                                </div>
                              )}
                              <div>
                                <span className="text-xs text-gray-400">Resultado:</span>
                                <div className={`text-sm font-semibold ${result >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                  {result >= 0 ? '+' : ''}R$ {Math.abs(result).toFixed(2)}
                                </div>
                              </div>
                              {trade.notes && (
                                <div className="col-span-1 xs:col-span-2 min-w-0">
                                  <span className="text-xs text-gray-400">Comentários:</span>
                                  <div className="text-sm text-gray-300 truncate">{trade.notes}</div>
                                </div>
                              )}
                            </div>
                            
                            {/* Actions */}
                            <div className="flex flex-col xs:flex-row justify-end gap-2 pt-2 border-t border-gray-700">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedTrade(trade);
                                }}
                                className="text-xs w-full xs:w-auto"
                                data-testid={`mobile-button-view-${index}`}
                              >
                                <Eye className="w-3 h-3 mr-1" />
                                Ver
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteTradeJournal.mutate(trade.id);
                                }}
                                className="text-xs text-red-400 border-red-400 hover:bg-red-400/10 w-full xs:w-auto"
                                data-testid={`mobile-button-delete-${index}`}
                              >
                                <X className="w-3 h-3 mr-1" />
                                Excluir
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Calendar */}
            <Card className="border border-gray-600 bg-black/40 p-4 sm:p-6 mt-8 overflow-hidden">
              <CardContent className="p-0">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 gap-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2 text-white">
                    <Calendar className="w-5 h-5 text-blue-400" />
                    Calendário de Trades
                  </h3>
                  
                  {/* Filters */}
                  <div className="flex flex-col gap-3 w-full overflow-x-hidden">
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                      <div className="flex flex-col gap-2 min-w-0">
                        <span className="text-xs sm:text-sm text-gray-300">Tipo:</span>
                        <select
                          value={tradeTypeFilter}
                          onChange={(e) => setTradeTypeFilter(e.target.value)}
                          className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-0"
                          data-testid="select-trade-type-filter"
                        >
                          <option value="all">Todos</option>
                          <option value="scalp">Scalp</option>
                          <option value="swing">Swing</option>
                          <option value="position">Position</option>
                        </select>
                      </div>
                      
                      <div className="flex flex-col gap-2 min-w-0">
                        <span className="text-xs sm:text-sm text-gray-300">Resultado:</span>
                        <select
                          value={outcomeFilter}
                          onChange={(e) => setOutcomeFilter(e.target.value)}
                          className="px-2 sm:px-3 py-1 text-xs sm:text-sm bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-0"
                          data-testid="select-outcome-filter"
                        >
                          <option value="all">Todos</option>
                          <option value="win">Ganhos</option>
                          <option value="loss">Perdas</option>
                        </select>
                      </div>
                    </div>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setTradeTypeFilter('all');
                        setOutcomeFilter('all');
                      }}
                      className="text-xs border-gray-600 text-gray-300 hover:bg-gray-700 w-full sm:w-auto"
                      data-testid="button-clear-filters"
                    >
                      Limpar
                    </Button>
                  </div>
                </div>

                {/* Calendar Navigation */}
                <div className="flex items-center justify-center gap-2 sm:gap-4 mb-6 bg-gray-800/50 p-3 sm:p-4 rounded-lg overflow-x-hidden">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateMonth('prev')}
                    className="border-gray-600 hover:bg-gray-700"
                    data-testid="button-prev-month"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <span className="text-base sm:text-lg font-bold min-w-[180px] sm:min-w-[220px] text-center text-white capitalize">
                    {currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigateMonth('next')}
                    className="border-gray-600 hover:bg-gray-700"
                    data-testid="button-next-month"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="bg-gray-900/60 p-2 sm:p-4 rounded-xl border border-gray-700 overflow-x-hidden">
                  <div className="grid grid-cols-7 gap-1 min-w-0">
                    {/* Week headers */}
                    {['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'].map((day, index) => (
                      <div key={day} className="text-center py-2 sm:py-3 text-xs font-bold text-gray-300 uppercase tracking-wider bg-gray-800 rounded-lg mb-1 min-w-0">
                        <div className="hidden sm:block text-xs">{day}</div>
                        <div className="sm:hidden text-xs">{day.slice(0, 3)}</div>
                      </div>
                    ))}
                    
                    {/* Empty cells for days before month starts */}
                    {Array.from({ length: getFirstDayOfMonth(currentDate) }, (_, i) => (
                      <div key={`empty-${i}`} className="h-12 sm:h-14 lg:h-16 min-w-0"></div>
                    ))}
                    
                    {/* Calendar days */}
                    {Array.from({ length: getDaysInMonth(currentDate) }, (_, i) => {
                      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1);
                      const isToday = date.toDateString() === new Date().toDateString();
                      const isSelected = date.toDateString() === selectedDate.toDateString();
                      const dayTrades = getTradesForDate(date);
                      const hasTrades = dayTrades.length > 0;
                      const hasWins = dayTrades.some(t => t.outcome === 'win');
                      const hasLosses = dayTrades.some(t => t.outcome === 'loss');
                      
                      return (
                        <button
                          key={i}
                          onClick={() => setSelectedDate(date)}
                          className={`h-12 sm:h-14 lg:h-16 rounded-lg border transition-all duration-300 relative group hover:scale-105 min-w-0 ${
                            isSelected
                              ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/25'
                              : isToday
                              ? 'bg-gray-700 border-blue-400 text-blue-300 shadow-md'
                              : hasTrades
                              ? 'bg-gray-800 border-gray-600 text-gray-100 hover:bg-gray-700 hover:border-gray-500'
                              : 'bg-gray-850 border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-gray-300'
                          }`}
                          data-testid={`calendar-day-${i + 1}`}
                        >
                          <span className="text-sm font-semibold">{i + 1}</span>
                          
                          {/* Trade indicators */}
                          {hasTrades && (
                            <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex gap-1">
                              {hasWins && (
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              )}
                              {hasLosses && (
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                              )}
                              <div className="text-xs font-bold text-gray-300 ml-1">
                                {dayTrades.length}
                              </div>
                            </div>
                          )}
                          
                          {/* Today indicator */}
                          {isToday && (
                            <div className="absolute top-1 right-1 w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                
                {/* Selected date trades */}
                {selectedDate && (
                  <div className="mt-6 p-3 sm:p-5 bg-gray-800/30 border border-gray-600 rounded-xl overflow-hidden">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-2">
                      <h4 className="font-bold text-base sm:text-lg text-white flex items-center gap-2 min-w-0">
                        <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400 flex-shrink-0" />
                        <span className="truncate">
                          {selectedDate.toLocaleDateString('pt-BR', { 
                            weekday: 'long', 
                            day: 'numeric', 
                            month: 'long', 
                            year: 'numeric' 
                          })}
                        </span>
                      </h4>
                      {(() => {
                        const dayTrades = getTradesForDate(selectedDate);
                        const wins = dayTrades.filter(t => t.outcome === 'win').length;
                        const losses = dayTrades.filter(t => t.outcome === 'loss').length;
                        return dayTrades.length > 0 && (
                          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
                              <span className="text-green-400 font-semibold whitespace-nowrap">{wins} Win{wins !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
                              <span className="text-red-400 font-semibold whitespace-nowrap">{losses} Loss{losses !== 1 ? 'es' : ''}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                    {(() => {
                      const dayTrades = getTradesForDate(selectedDate);
                      return dayTrades.length === 0 ? (
                        <div className="text-center py-8">
                          <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                          <p className="text-gray-400">Nenhum trade registrado nesta data</p>
                          <p className="text-gray-500 text-sm mt-1">
                            {tradeTypeFilter !== 'all' || outcomeFilter !== 'all' 
                              ? 'Considere ajustar os filtros acima' 
                              : 'Clique em "Adicionar Novo Trade" para registrar'
                            }
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 w-full overflow-x-hidden">
                          {dayTrades.map((trade) => {
                            const result = parseFloat(trade.result || '0');
                            const investment = parseFloat(trade.investmentAmount || '0') || 0;
                            const payout = trade.payout ? (parseFloat(trade.payout) * 100).toFixed(1) : '-';
                            
                            return (
                              <div 
                                key={trade.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 bg-gray-800/60 border border-gray-700 rounded-lg cursor-pointer hover:bg-gray-700/60 hover:border-gray-600 transition-all duration-200 group w-full min-w-0 gap-3"
                                onClick={() => setSelectedTrade(trade)}
                                data-testid={`day-trade-${trade.id}`}
                              >
                                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${trade.outcome === 'win' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                  <div className="flex flex-col gap-2 min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-white text-sm sm:text-base">{trade.asset}</span>
                                      <span className={`px-2 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${
                                        trade.outcome === 'win' 
                                          ? 'bg-green-500/20 text-green-500' 
                                          : 'bg-red-500/20 text-red-500'
                                      }`}>
                                        {trade.outcome === 'win' ? '✅ WIN' : '❌ LOSS'}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                                      <span className={`font-bold ${result >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                        {result >= 0 ? '+' : ''}R$ {Math.abs(result).toFixed(2)}
                                      </span>
                                      <span className="text-gray-400">
                                        Investimento: R$ {investment.toFixed(2)}
                                      </span>
                                      {trade.outcome === 'win' && trade.payout && (
                                        <span className="text-yellow-400">Payout: {payout}%</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center justify-end gap-2 sm:self-center">
                                  <Eye className="w-4 h-4 text-gray-400 group-hover:text-blue-400 transition-colors" />
                                </div>
                              </div>
                            );
                          })}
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
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <span className={`px-3 py-2 rounded-lg text-sm font-semibold ${
                          selectedTrade.outcome === 'win' 
                            ? 'bg-green-500/20 text-green-500' 
                            : 'bg-red-500/20 text-red-500'
                        }`}>
                          {selectedTrade.outcome === 'win' ? '✅ WIN' : '❌ LOSS'}
                        </span>
                      </div>
                      
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <span className="text-sm text-gray-400">Investimento:</span>
                          <div className="font-semibold text-blue-400 text-lg">R$ {(parseFloat(selectedTrade.investmentAmount || '0') || 0).toFixed(2)}</div>
                        </div>
                        <div>
                          <span className="text-sm text-gray-400">Resultado:</span>
                          <div className={`font-semibold text-lg ${parseFloat(selectedTrade.result || "0") >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {parseFloat(selectedTrade.result || "0") >= 0 ? '+' : ''}R$ {Math.abs(parseFloat(selectedTrade.result || "0")).toFixed(2)}
                          </div>
                        </div>
                        {selectedTrade.outcome === 'win' && selectedTrade.payout && (
                          <div>
                            <span className="text-sm text-gray-400">Payout da Corretora:</span>
                            <div className="font-semibold text-yellow-400 text-lg">
                              {(parseFloat(selectedTrade.payout) * 100).toFixed(1)}%
                            </div>
                          </div>
                        )}
                        <div>
                          <span className="text-sm text-gray-400">Data do Trade:</span>
                          <div className="font-semibold text-white text-lg">
                            {(() => {
                              try {
                                return createLocalDate(selectedTrade.date).toLocaleDateString('pt-BR');
                              } catch (error) {
                                console.warn('Error formatting modal trade date:', selectedTrade.date, error);
                                return 'Data inválida';
                              }
                            })()}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Trade Image Section */}
                    {selectedTrade.imageUrl && (
                      <div className="border border-gray-700 rounded-lg p-4">
                        <h4 className="font-semibold mb-3 text-primary">Imagem do Trade:</h4>
                        <div className="bg-gray-800/50 p-4 rounded-lg">
                          <div className="relative group">
                            <img 
                              src={selectedTrade.imageUrl} 
                              alt="Screenshot do trade"
                              className="w-full max-w-md mx-auto rounded-lg border border-gray-600 cursor-pointer hover:opacity-80 transition-opacity"
                              style={{ maxHeight: '400px', objectFit: 'contain' }}
                              onClick={() => {
                                setImageModalSrc(selectedTrade.imageUrl || "");
                                setImageModalOpen(true);
                              }}
                              data-testid="trade-image-thumbnail"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors rounded-lg cursor-pointer"
                                 onClick={() => {
                                   setImageModalSrc(selectedTrade.imageUrl || "");
                                   setImageModalOpen(true);
                                 }}>
                              <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                          <p className="text-xs text-gray-400 text-center mt-2">Clique para ampliar</p>
                        </div>
                      </div>
                    )}
                    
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

            {/* Image Modal for Full View */}
            {imageModalOpen && (
              <Dialog open={imageModalOpen} onOpenChange={setImageModalOpen}>
                <DialogContent className="max-w-6xl max-h-[95vh] overflow-hidden bg-gray-900 border-gray-700 p-2">
                  <DialogHeader className="p-4 pb-2">
                    <DialogTitle className="flex items-center gap-2 text-white">
                      <Eye className="w-5 h-5 text-primary" />
                      Visualização da Imagem
                    </DialogTitle>
                  </DialogHeader>
                  
                  <div className="flex items-center justify-center p-4">
                    <img 
                      src={imageModalSrc} 
                      alt="Imagem do trade em tamanho completo"
                      className="max-w-full max-h-[80vh] object-contain rounded-lg"
                      data-testid="trade-image-fullsize"
                    />
                  </div>
                  
                  <div className="flex justify-center p-4 border-t border-gray-700">
                    <Button 
                      variant="outline" 
                      onClick={() => setImageModalOpen(false)}
                      data-testid="button-close-image-modal"
                    >
                      Fechar
                    </Button>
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
