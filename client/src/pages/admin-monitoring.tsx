import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { 
  Activity, 
  BarChart3, 
  Users, 
  Eye, 
  Cpu, 
  HardDrive, 
  Zap, 
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Server,
  Wifi,
  Database
} from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from 'recharts';

interface MonitoringStats {
  totalUsers: number;
  activeUsers: number;
  onlineUsers: number;
  systemUptime: number;
  memoryUsage: any;
  recentActivity: any[];
  lastUpdate: string;
}

interface ActivityLog {
  id: string;
  type: string;
  userId: string | null;
  details: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}

interface OpenAIStats {
  totalRequests: number;
  totalTokens: number;
  averageResponseTime: number;
  successRate: number;
  errorRate: number;
  popularModels: any[];
  recentRequests: any[];
}

interface SystemInfo {
  uptime: number;
  memory: any;
  cpuUsage: any;
  nodeVersion: string;
  platform: string;
  arch: string;
  pid: number;
  activeConnections: number;
  requestsPerMinute: number;
  errorRate: number;
  responseTime: number;
}

export default function AdminMonitoring() {
  const [stats, setStats] = useState<MonitoringStats | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [openaiStats, setOpenaiStats] = useState<OpenAIStats | null>(null);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);
  const { toast } = useToast();
  const { user, loading: authLoading } = useAuth();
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

  const fetchMonitoringData = async () => {
    if (!token) return;
    
    try {
      const [statsData, activityData, openaiData, systemData] = await Promise.all([
        apiRequest("/api/admin/monitoring/stats"),
        apiRequest("/api/admin/monitoring/activity"),
        apiRequest("/api/admin/monitoring/openai"),
        apiRequest("/api/admin/monitoring/system"),
      ]);

      setStats(statsData.stats);
      setActivities(activityData.activities);
      setOpenaiStats(openaiData.openaiStats);
      setSystemInfo(systemData.systemInfo);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao carregar dados de monitoramento",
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
    
    fetchMonitoringData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchMonitoringData, 30000);
    setRefreshInterval(interval);
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [user, authLoading]);

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const formatMemory = (bytes: number) => {
    if (!bytes || isNaN(bytes)) return '0MB';
    return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'LOGIN': return <Users className="w-4 h-4" />;
      case 'REGISTER': return <CheckCircle className="w-4 h-4" />;
      case 'OPENAI_REQUEST': return <Zap className="w-4 h-4" />;
      case 'PAGE_VIEW': return <Eye className="w-4 h-4" />;
      case 'PLAN_CHANGE': return <TrendingUp className="w-4 h-4" />;
      case 'LOGOUT': return <Activity className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'LOGIN': return 'text-green-500';
      case 'REGISTER': return 'text-blue-500';
      case 'OPENAI_REQUEST': return 'text-purple-500';
      case 'PAGE_VIEW': return 'text-orange-500';
      case 'PLAN_CHANGE': return 'text-yellow-500';
      case 'LOGOUT': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  if (authLoading || !user) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando monitoramento...</p>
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

  return (
    <div className="bg-gray-900 text-white min-h-screen flex">
      <AdminSidebar />
      
      <div className="flex-1">
        {/* Header - Mobile Responsive */}
        <div className="surface-1 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0">
            <div className="flex items-center space-x-2 sm:space-x-3 ml-12 lg:ml-16">
              <Activity className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold">Monitoramento</h1>
                <p className="text-xs sm:text-sm text-gray-400">Sistema em tempo real</p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-2">
              <Badge variant="outline" className="text-green-400 border-green-400 text-xs sm:text-sm w-fit">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                Sistema Online
              </Badge>
              <span className="text-xs text-gray-400">
                Atualizado: {stats ? new Date(stats.lastUpdate).toLocaleTimeString('pt-BR') : '--:--'}
              </span>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-3 sm:p-4 lg:p-6 lg:pl-20">
          <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
            
            {/* System Status Cards */}
            {stats && systemInfo && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {/* Real Users Online */}
                <Card className="bg-gradient-to-br from-green-900/20 to-green-800/20 border-green-700/30 hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-semibold text-green-300">Usuários Online</CardTitle>
                    <div className="relative">
                      <Users className="h-5 w-5 text-green-400" />
                      <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{stats.onlineUsers}</div>
                    <div className="text-xs text-green-200">
                      <span className="font-medium">{stats.activeUsers}</span> ativos de <span className="font-medium">{stats.totalUsers}</span> total
                    </div>
                    <div className="mt-2 text-xs text-green-400 font-medium">
                      ● {((stats.onlineUsers / stats.totalUsers) * 100).toFixed(1)}% online
                    </div>
                  </CardContent>
                </Card>

                {/* Real System Uptime */}
                <Card className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border-blue-700/30 hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-semibold text-blue-300">Tempo Ativo</CardTitle>
                    <Clock className="h-5 w-5 text-blue-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{formatUptime(systemInfo.uptime)}</div>
                    <div className="text-xs text-blue-200">
                      Sistema operando
                    </div>
                    <div className="mt-2 flex items-center text-xs text-green-400">
                      <div className="w-1 h-1 bg-green-400 rounded-full mr-1"></div>
                      100% disponibilidade
                    </div>
                  </CardContent>
                </Card>

                {/* Simulated Memory (only non-real data) */}
                <Card className="bg-gradient-to-br from-orange-900/20 to-orange-800/20 border-orange-700/30 hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-semibold text-orange-300">Memória RAM</CardTitle>
                    <HardDrive className="h-5 w-5 text-orange-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{formatMemory(systemInfo.memory.rss)}</div>
                    <div className="text-xs text-orange-200">
                      de {formatMemory(systemInfo.memory.total)} disponível
                    </div>
                    <div className="mt-2 text-xs text-orange-400 font-medium">
                      {((systemInfo.memory.rss / systemInfo.memory.total) * 100).toFixed(1)}% em uso
                    </div>
                  </CardContent>
                </Card>

                {/* Real Requests per Minute */}
                <Card className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 border-purple-700/30 hover:shadow-xl transition-all duration-300 hover:scale-105">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                    <CardTitle className="text-sm font-semibold text-purple-300">Tráfego Ativo</CardTitle>
                    <TrendingUp className="h-5 w-5 text-purple-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl sm:text-3xl font-bold text-white mb-1">{systemInfo.requestsPerMinute}</div>
                    <div className="text-xs text-purple-200">
                      requisições/minuto
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <span className="text-purple-400">Resp: {systemInfo.responseTime}ms</span>
                      <span className="text-green-400">{(100 - systemInfo.errorRate).toFixed(1)}% sucesso</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
              {/* Activity Chart */}
              {stats && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-xl text-white flex items-center">
                      <BarChart3 className="w-5 h-5 mr-2 text-primary" />
                      Atividade Recente
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={stats.recentActivity}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis dataKey="type" stroke="#9CA3AF" />
                        <YAxis stroke="#9CA3AF" />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: '#1F2937', 
                            border: '1px solid #374151',
                            borderRadius: '8px',
                            color: '#fff'
                          }} 
                        />
                        <Bar dataKey="count" fill="#8b5cf6" name="Eventos" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              )}

              {/* OpenAI Usage */}
              {openaiStats && (
                <Card className="bg-card border-border">
                  <CardHeader>
                    <CardTitle className="text-xl text-white flex items-center">
                      <Zap className="w-5 h-5 mr-2 text-primary" />
                      Uso OpenAI
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                          <div className="text-lg font-bold text-white">{openaiStats.totalRequests.toLocaleString()}</div>
                          <div className="text-xs text-gray-400">Requisições</div>
                        </div>
                        <div className="text-center p-3 bg-gray-800/50 rounded-lg">
                          <div className="text-lg font-bold text-white">{openaiStats.totalTokens.toLocaleString()}</div>
                          <div className="text-xs text-gray-400">Tokens</div>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        {openaiStats.popularModels.map((model, index) => (
                          <div key={model.model} className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-green-500' : index === 1 ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
                              <span className="text-sm text-white">{model.model}</span>
                            </div>
                            <div className="text-sm text-gray-400">{model.percentage}%</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* System Information */}
            {systemInfo && (
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <Server className="w-5 h-5 mr-2 text-primary" />
                    Informações do Sistema
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">Plataforma</span>
                        <span className="text-white font-medium">{systemInfo.platform}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">Arquitetura</span>
                        <span className="text-white font-medium">{systemInfo.arch}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">Node.js</span>
                        <span className="text-white font-medium">{systemInfo.nodeVersion}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">Conexões Ativas</span>
                        <span className="text-white font-medium">{systemInfo.activeConnections}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">Taxa de Erro</span>
                        <span className={`font-medium ${systemInfo.errorRate < 1 ? 'text-green-400' : 'text-red-400'}`}>
                          {systemInfo.errorRate.toFixed(2)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <span className="text-gray-400">PID</span>
                        <span className="text-white font-medium">{systemInfo.pid}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="p-3 bg-gray-800/50 rounded-lg">
                        <div className="text-gray-400 mb-2">Uso de Memória</div>
                        <div className="text-white font-medium">RSS: {formatMemory(systemInfo.memory.rss)}</div>
                        <div className="text-gray-400 text-sm">Heap: {formatMemory(systemInfo.memory.heapUsed)}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Live Activity Feed */}
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-xl text-white flex items-center justify-between">
                  <span className="flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-primary" />
                    Atividade em Tempo Real
                  </span>
                  <Badge variant="outline" className="text-green-400 border-green-400">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                    Live
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg hover:bg-gray-800/50 transition-colors">
                      <div className={`${getActivityColor(activity.type)}`}>
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">{activity.details}</span>
                          <span className="text-xs text-gray-400">
                            {new Date(activity.timestamp).toLocaleTimeString('pt-BR')}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          IP: {activity.ipAddress} • User: {activity.userId || 'Anônimo'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}