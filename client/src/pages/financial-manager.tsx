import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLanguage } from "@/hooks/use-language";
import { useAuth } from "@/hooks/use-auth";
import { TrendingUp, Calculator, RotateCcw, DollarSign, Target, Calendar, TrendingDown, ArrowLeft } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/sidebar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { motion } from "framer-motion";

interface FinancialSettings {
  balance: number;
  riskProfile: "conservador" | "moderado" | "alto_risco";
}

interface ProjectionData {
  month: string;
  balance: number;
}

export default function FinancialManager() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  if (!user) {
    setLocation("/");
    return null;
  }
  const [selectedPeriod, setSelectedPeriod] = useState("1 Ano");
  
  // Estados dos inputs - saldo e perfil de risco editáveis
  const [settings, setSettings] = useState<FinancialSettings>({
    balance: 10000,
    riskProfile: "moderado"
  });

  // Configurações automáticas baseadas no perfil de risco selecionado
  const calculateAutoConfig = (riskProfile: string) => {
    let riskPerTrade = 2;
    let stopLossDaily = 6;
    let stopGainDaily = 10;
    let winRate = 70;

    switch (riskProfile) {
      case "conservador":
        riskPerTrade = 1.5;
        stopLossDaily = 4;
        stopGainDaily = 8;
        winRate = 75;
        break;
      case "moderado":
        riskPerTrade = 2.5;
        stopLossDaily = 6;
        stopGainDaily = 10;
        winRate = 70;
        break;
      case "alto_risco":
        riskPerTrade = 4;
        stopLossDaily = 12;
        stopGainDaily = 18;
        winRate = 65;
        break;
      default:
        break;
    }

    return {
      riskPerTrade,
      stopLossDaily,
      stopGainDaily,
      winRate
    };
  };

  const autoConfig = calculateAutoConfig(settings.riskProfile);

  // Carregar dados do localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem("screenTrade:financialSettings");
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(parsed);
      } catch (error) {
        console.error("Erro ao carregar configurações:", error);
      }
    }
  }, []);

  // Salvar no localStorage sempre que as configurações mudarem
  useEffect(() => {
    localStorage.setItem("screenTrade:financialSettings", JSON.stringify(settings));
  }, [settings]);

  // Cálculos automáticos baseados no saldo
  const calculations = {
    riskPerOperation: (settings.balance * autoConfig.riskPerTrade) / 100,
    maxTradesPerDay: Math.floor(settings.balance / ((settings.balance * autoConfig.riskPerTrade) / 100)),
    stopLossAmount: (settings.balance * autoConfig.stopLossDaily) / 100,
    stopGainAmount: (settings.balance * autoConfig.stopGainDaily) / 100,
    
    // Projeções de lucro
    dailyProfitProjection: function() {
      const avgTradesPerDay = Math.min(this.maxTradesPerDay, 10); // Limite realista
      const winTrades = avgTradesPerDay * (autoConfig.winRate / 100);
      const lossTrades = avgTradesPerDay - winTrades;
      const winAmount = winTrades * this.riskPerOperation * 0.8; // 80% de retorno típico
      const lossAmount = lossTrades * this.riskPerOperation;
      return winAmount - lossAmount;
    },
    
    weeklyProjection: function() {
      return this.dailyProfitProjection() * 5;
    },
    
    monthlyProjection: function() {
      return this.dailyProfitProjection() * 22;
    },
    
    yearlyProjection: function() {
      return this.dailyProfitProjection() * 220;
    }
  };

  // Dados para o gráfico de projeção - recalculados quando período ou configurações mudam
  const projectionData = useMemo((): ProjectionData[] => {
    const data: ProjectionData[] = [];
    let currentBalance = settings.balance;
    const dailyProfit = calculations.dailyProfitProjection();
    
    // Mapear períodos corretamente
    let dataPoints: number;
    let incrementType: string;
    
    switch (selectedPeriod) {
      case "7 Dias":
        dataPoints = 7;
        incrementType = "daily";
        break;
      case "1 Mês":
        dataPoints = 30;
        incrementType = "daily";
        break;
      case "1 Ano":
        dataPoints = 12; // 12 meses
        incrementType = "monthly";
        break;
      case "Todos":
      default:
        dataPoints = 12; // Default para 1 ano
        incrementType = "monthly";
        break;
    }
    
    for (let i = 0; i <= dataPoints; i++) {
      let label = "";
      
      if (selectedPeriod === "7 Dias") {
        label = i === 0 ? "Hoje" : `Dia ${i}`;
      } else if (selectedPeriod === "1 Mês") {
        label = i === 0 ? "Hoje" : `Dia ${i}`;
      } else {
        label = i === 0 ? "Atual" : `Mês ${i}`;
      }
      
      data.push({
        month: label,
        balance: Math.round(currentBalance * 100) / 100 // Arredondar para 2 casas decimais
      });
      
      // Incremento baseado no tipo
      if (incrementType === "daily") {
        currentBalance += dailyProfit;
      } else if (incrementType === "weekly") {
        currentBalance += dailyProfit * 7; // 7 dias por semana
      } else if (incrementType === "monthly") {
        currentBalance += dailyProfit * 22; // 22 dias úteis por mês
      }
    }
    
    return data;
  }, [selectedPeriod, settings.balance, settings.riskProfile, autoConfig]);

  const handleBalanceChange = (value: string) => {
    const numValue = parseFloat(value) || 0;
    setSettings(prev => ({ ...prev, balance: numValue }));
  };

  const handleRiskProfileChange = (value: string) => {
    setSettings(prev => ({ 
      ...prev, 
      riskProfile: value as "conservador" | "moderado" | "alto_risco" 
    }));
  };

  const resetPlan = () => {
    const defaultSettings: FinancialSettings = {
      balance: 10000,
      riskProfile: "moderado"
    };
    setSettings(defaultSettings);
    localStorage.removeItem("screenTrade:financialSettings");
  };

  return (
    <div className="dashboard-bg text-white min-h-screen flex">
      <Sidebar />
      
      <div className="flex-1">
        {/* Topbar */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <h1 className="text-xl lg:text-2xl font-bold ml-12 lg:ml-16" data-testid="text-page-title">Gestão Financeira</h1>
            <div className="hidden lg:flex items-center space-x-4">
              <Button
                onClick={() => setLocation('/dashboard')}
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Dashboard
              </Button>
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
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                  <Calculator className="w-8 h-8 text-primary" />
                  <h2 className="text-2xl lg:text-3xl font-bold">Planejamento de Trading</h2>
                </div>
                <div className="flex items-center space-x-3">
                  <Button
                    onClick={resetPlan}
                    variant="outline"
                    className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Resetar Plano
                  </Button>
                </div>
              </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Configurações (Input) */}
          <div className="lg:col-span-1">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-white">Configurações</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Campo editável - Saldo da Conta */}
                <div>
                  <Label htmlFor="balance" className="text-gray-300">Saldo da Conta (R$)</Label>
                  <Input
                    id="balance"
                    type="number"
                    value={settings.balance || ''}
                    onChange={(e) => handleBalanceChange(e.target.value)}
                    className="border-border text-white bg-[#171717]"
                    placeholder="10000"
                  />
                </div>

                {/* Select de Perfil de Risco */}
                <div>
                  <Label htmlFor="riskProfile" className="text-gray-300">Perfil de Risco</Label>
                  <Select value={settings.riskProfile} onValueChange={handleRiskProfileChange}>
                    <SelectTrigger className="bg-surface-1 border-border text-white">
                      <SelectValue placeholder="Selecione seu perfil" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface-1 border-border">
                      <SelectItem value="conservador" className="text-white hover:bg-gray-700">
                        🛡️ Conservador
                      </SelectItem>
                      <SelectItem value="moderado" className="text-white hover:bg-gray-700">
                        ⚖️ Moderado
                      </SelectItem>
                      <SelectItem value="alto_risco" className="text-white hover:bg-gray-700">
                        🚀 Alto Risco
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Campos automáticos - apenas visualização */}
                <div className="space-y-3 pt-4 border-t border-gray-700">
                  <p className="text-sm text-gray-400 font-medium">📊 Configurações Automáticas</p>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gray-800 p-3 rounded-lg border border-green-500/20">
                      <p className="text-xs text-gray-400">Risco por Trade</p>
                      <p className="text-lg font-bold text-green-400">{autoConfig.riskPerTrade}%</p>
                      <p className="text-xs text-green-300">Projetado</p>
                    </div>
                    
                    <div className="bg-gray-800 p-3 rounded-lg border border-blue-500/20">
                      <p className="text-xs text-gray-400">Taxa de Acerto</p>
                      <p className="text-lg font-bold text-blue-400">{autoConfig.winRate}%</p>
                      <p className="text-xs text-blue-300">Estimativa</p>
                    </div>
                    
                    <div className="bg-gray-800 p-3 rounded-lg border border-red-500/20">
                      <p className="text-xs text-gray-400">Stop Loss Diário</p>
                      <p className="text-lg font-bold text-red-400">{autoConfig.stopLossDaily}%</p>
                      <p className="text-xs text-red-300">Automático</p>
                    </div>
                    
                    <div className="bg-gray-800 p-3 rounded-lg border border-green-500/20">
                      <p className="text-xs text-gray-400">Stop Gain Diário</p>
                      <p className="text-lg font-bold text-green-400">{autoConfig.stopGainDaily}%</p>
                      <p className="text-xs text-green-300">Calculado</p>
                    </div>
                  </div>
                  
                  <div className="bg-blue-900/20 border border-blue-500/30 p-3 rounded-lg">
                    <p className="text-xs text-blue-300 mb-1">🎯 Perfil Ativo</p>
                    <p className="text-xs text-gray-300 mb-2">
                      Configurações baseadas no seu perfil de risco:
                    </p>
                    <div className="text-xs text-gray-400 space-y-1">
                      {settings.riskProfile === "conservador" && (
                        <div>
                          <p>🛡️ <span className="text-green-300">Perfil Conservador</span></p>
                          <p>• Menor risco, maior taxa de acerto</p>
                        </div>
                      )}
                      {settings.riskProfile === "moderado" && (
                        <div>
                          <p>⚖️ <span className="text-blue-300">Perfil Moderado</span></p>
                          <p>• Equilibrio entre risco e retorno</p>
                        </div>
                      )}
                      {settings.riskProfile === "alto_risco" && (
                        <div>
                          <p>🚀 <span className="text-red-300">Perfil Alto Risco</span></p>
                          <p>• Maior risco, maior potencial de ganho</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dashboard - Cards com Resultados */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {/* Risco por Operação */}
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Risco por Operação</p>
                      <p className="text-2xl font-bold text-white">
                        R$ {calculations.riskPerOperation.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>

              {/* Max Trades por Dia */}
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Max Trades/Dia</p>
                      <p className="text-2xl font-bold text-white">
                        {calculations.maxTradesPerDay}
                      </p>
                    </div>
                    <Target className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              {/* Stop Loss Diário */}
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Stop Loss Diário</p>
                      <p className="text-2xl font-bold text-red-500">
                        R$ {calculations.stopLossAmount.toFixed(2)}
                      </p>
                    </div>
                    <TrendingDown className="w-8 h-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>

              {/* Stop Gain Diário */}
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400">Stop Gain Diário</p>
                      <p className="text-2xl font-bold text-green-500">
                        R$ {calculations.stopGainAmount.toFixed(2)}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Projeções de Lucro */}
            <Card className="bg-card border-border mb-6">
              <CardHeader>
                <CardTitle className="text-white">Projeções de Lucro</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-400">Diário</p>
                    <p className={`text-lg font-bold ${calculations.dailyProfitProjection() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      R$ {calculations.dailyProfitProjection().toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-400">Semanal</p>
                    <p className={`text-lg font-bold ${calculations.weeklyProjection() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      R$ {calculations.weeklyProjection().toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-400">Mensal</p>
                    <p className={`text-lg font-bold ${calculations.monthlyProjection() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      R$ {calculations.monthlyProjection().toFixed(2)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-400">Anual</p>
                    <p className={`text-lg font-bold ${calculations.yearlyProjection() >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                      R$ {calculations.yearlyProjection().toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gráfico de Performance */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Gráfico de Performance
                </CardTitle>
                {/* Botões de Período */}
                <div className="flex gap-2 mt-4">
                  {["7 Dias", "1 Mês", "1 Ano", "Todos"].map((period) => (
                    <Button
                      key={period}
                      size="sm"
                      variant={selectedPeriod === period ? "default" : "outline"}
                      onClick={() => setSelectedPeriod(period)}
                      className={`text-xs ${
                        selectedPeriod === period
                          ? "bg-green-600 text-white border-green-600"
                          : "border-gray-600 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {period}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={projectionData}>
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis 
                        dataKey="month" 
                        stroke="#9CA3AF"
                        fontSize={10}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis 
                        stroke="#9CA3AF"
                        fontSize={10}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => {
                          if (!settings.balance || settings.balance === 0) return '0%';
                          const percentage = ((value - settings.balance) / settings.balance * 100);
                          return `${percentage >= 0 ? '+' : ''}${percentage.toFixed(1)}%`;
                        }}
                      />
                      <Tooltip 
                        formatter={(value: number) => {
                          if (!settings.balance || settings.balance === 0) {
                            return [`R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, 'Saldo'];
                          }
                          const percentage = ((value - settings.balance) / settings.balance * 100);
                          return [
                            `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} (${percentage >= 0 ? '+' : ''}${percentage.toFixed(1)}%)`, 
                            'Saldo'
                          ];
                        }}
                        labelStyle={{ color: '#000' }}
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="balance" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        fill="url(#colorBalance)"
                        dot={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}