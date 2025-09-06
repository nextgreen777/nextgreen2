import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Users, BarChart3, UserCheck, TrendingUp, Activity, CreditCard, Calendar, ArrowUpIcon, ArrowDownIcon } from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  adminUsers: number;
}

interface Plan {
  id: string;
  name: string;
  price: string;
  userCount?: number;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  planId: string | null;
  isActive: boolean;
  createdAt: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user, logout, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const savedAuth = localStorage.getItem("screenTrade:auth");
  const token = savedAuth ? JSON.parse(savedAuth).token : null;

  const apiRequest = async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Request failed");
    }

    return response.json();
  };

  const fetchData = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      const [usersData, statsData, plansData] = await Promise.all([
        apiRequest("/api/admin/users"),
        apiRequest("/api/admin/stats"),
        apiRequest("/api/admin/plans"),
      ]);

      const usersArray = usersData.users || [];
      const plansWithUserCount = (plansData.plans || []).map((plan: Plan) => ({
        ...plan,
        userCount: usersArray.filter((u: User) => u.planId === plan.id).length
      }));

      setUsers(usersArray);
      setStats(statsData.stats || null);
      setPlans(plansWithUserCount);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao carregar dados do painel admin",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user?.role !== "ADMIN") {
      setLocation("/admin/login");
      return;
    }
    
    fetchData();
  }, [user, authLoading]);

  if (authLoading || !user) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando painel admin...</p>
        </div>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Acesso Negado</h1>
          <p className="text-gray-400 mb-4">Você não tem permissão para acessar esta área.</p>
        </div>
      </div>
    );
  }

  // Dados simulados para crescimento (em uma implementação real, viriam da API)
  const growthData = [
    { month: 'Jan', users: 5, revenue: 150 },
    { month: 'Fev', users: 8, revenue: 240 },
    { month: 'Mar', users: 12, revenue: 360 },
    { month: 'Abr', users: 15, revenue: 450 },
    { month: 'Mai', users: 20, revenue: 600 },
    { month: 'Jun', users: 25, revenue: 750 },
    { month: 'Jul', users: 30, revenue: 900 },
  ];

  const planDistribution = plans.map((plan, index) => ({
    name: plan.name,
    value: plan.userCount || 0,
    color: ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b'][index % 4]
  }));

  const recentActivityData = [
    { day: 'Seg', logins: 45, signups: 8 },
    { day: 'Ter', logins: 52, signups: 12 },
    { day: 'Qua', logins: 48, signups: 6 },
    { day: 'Qui', logins: 61, signups: 15 },
    { day: 'Sex', logins: 55, signups: 9 },
    { day: 'Sab', logins: 38, signups: 4 },
    { day: 'Dom', logins: 42, signups: 7 },
  ];

  const revenueGrowth = 23.5;
  const userGrowth = 18.2;

  return (
    <div className="bg-gray-900 text-white min-h-screen flex">
      <AdminSidebar />
      
      <div className="flex-1">
        {/* Header */}
        <div className="surface-1 px-4 lg:px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3 ml-12 lg:ml-16">
              <BarChart3 className="w-8 h-8 text-primary" />
              <div>
                <h1 className="text-xl lg:text-2xl font-bold">Visão Geral</h1>
                <p className="text-sm text-gray-400">Dashboard administrativo</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-4 lg:p-6 lg:pl-20">
          <div className="max-w-7xl mx-auto space-y-6">
            
            {/* Stats Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-400">Total de Usuários</CardTitle>
                    <Users className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">{stats.totalUsers}</div>
                    <div className="flex items-center text-xs text-green-500 mt-1">
                      <ArrowUpIcon className="w-3 h-3 mr-1" />
                      +{userGrowth}% este mês
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-400">Usuários Ativos</CardTitle>
                    <UserCheck className="h-4 w-4 text-green-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">{stats.activeUsers}</div>
                    <div className="flex items-center text-xs text-green-500 mt-1">
                      <ArrowUpIcon className="w-3 h-3 mr-1" />
                      +12.3% este mês
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-400">Planos Pagos</CardTitle>
                    <CreditCard className="h-4 w-4 text-yellow-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">
                      {users.filter(u => u.planId && u.planId !== 'plan-free').length}
                    </div>
                    <div className="flex items-center text-xs text-green-500 mt-1">
                      <ArrowUpIcon className="w-3 h-3 mr-1" />
                      +{revenueGrowth}% este mês
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-border hover:shadow-lg transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-400">Administradores</CardTitle>
                    <Users className="h-4 w-4 text-blue-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-white">{stats.adminUsers}</div>
                    <div className="text-xs text-gray-400 mt-1">
                      Sem alterações
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Growth Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-primary" />
                    Crescimento de Usuários
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={growthData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="month" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }} 
                      />
                      <Line 
                        type="monotone" 
                        dataKey="users" 
                        stroke="#8b5cf6" 
                        strokeWidth={3}
                        dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                    Atividade Recente
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={recentActivityData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="day" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }} 
                      />
                      <Bar dataKey="logins" fill="#06b6d4" name="Logins" />
                      <Bar dataKey="signups" fill="#10b981" name="Registros" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Plan Distribution & Quick Actions */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-card border-border lg:col-span-1">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Distribuição de Planos</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={planDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        label={(entry) => entry.name}
                      >
                        {planDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: '#1F2937', 
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#fff'
                        }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="bg-card border-border lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Ações Rápidas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      onClick={() => setLocation("/admin/users")}
                      className="p-4 rounded-lg bg-primary/10 hover:bg-primary/20 border border-primary/20 transition-colors text-left group"
                    >
                      <Users className="w-8 h-8 text-primary mb-2" />
                      <h3 className="font-semibold text-white group-hover:text-primary">Gerenciar Usuários</h3>
                      <p className="text-sm text-gray-400">Visualizar e editar contas</p>
                    </button>
                    
                    <button
                      onClick={() => setLocation("/admin/plans")}
                      className="p-4 rounded-lg bg-green-500/10 hover:bg-green-500/20 border border-green-500/20 transition-colors text-left group"
                    >
                      <CreditCard className="w-8 h-8 text-green-500 mb-2" />
                      <h3 className="font-semibold text-white group-hover:text-green-500">Planos</h3>
                      <p className="text-sm text-gray-400">Configurar preços e features</p>
                    </button>

                    <button
                      onClick={() => setLocation("/admin/reports")}
                      className="p-4 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition-colors text-left group"
                    >
                      <BarChart3 className="w-8 h-8 text-blue-500 mb-2" />
                      <h3 className="font-semibold text-white group-hover:text-blue-500">Relatórios</h3>
                      <p className="text-sm text-gray-400">Analytics detalhados</p>
                    </button>

                    <button
                      onClick={() => setLocation("/admin/system")}
                      className="p-4 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/20 transition-colors text-left group"
                    >
                      <Activity className="w-8 h-8 text-yellow-500 mb-2" />
                      <h3 className="font-semibold text-white group-hover:text-yellow-500">Sistema</h3>
                      <p className="text-sm text-gray-400">Configurações e APIs</p>
                    </button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Users */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-xl text-white flex items-center justify-between">
                  <span className="flex items-center">
                    <Users className="w-5 h-5 mr-2 text-primary" />
                    Usuários Recentes
                  </span>
                  <button
                    onClick={() => setLocation("/admin/users")}
                    className="text-sm text-primary hover:text-primary/80 transition-colors"
                  >
                    Ver todos →
                  </button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {users.slice(0, 5).map((user) => {
                    const planName = plans.find(p => p.id === user.planId)?.name || "Gratuito";
                    return (
                      <div key={user.id} className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                            <span className="text-white font-medium">
                              {user.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-white">{user.name}</p>
                            <p className="text-sm text-gray-400">{user.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                            {user.role}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {planName}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}