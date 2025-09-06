import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Users, BarChart3, UserCheck, UserX, Edit, Shield, LogOut, Settings, Calendar } from "lucide-react";
import { FacebookConfig } from "@/components/facebook-config";
import { calculateDaysRemaining, formatDaysRemaining, getPlanStatus } from "@/utils/plan-utils";
import { AdminSidebar } from "@/components/admin-sidebar";

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: "USER" | "ADMIN";
  planId: string | null;
  isActive: boolean;
  createdAt: string;
  planStartDate?: string;
  planExpiresAt?: string;
  requestsUsed?: number;
}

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
}

export default function AdminPanel() {
  const [users, setUsers] = useState<User[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", planId: "" });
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

      setUsers(usersData.users || []);
      setStats(statsData.stats || null);
      setPlans(plansData.plans || []);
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

  const updateUser = async (userId: string, updateData: { name?: string; email?: string; phone?: string; planId?: string }) => {
    try {
      await apiRequest(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(updateData),
      });

      toast({
        title: "Sucesso",
        description: "Usuário atualizado com sucesso",
      });

      fetchData();
      setIsUserDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao atualizar usuário",
        variant: "destructive",
      });
    }
  };

  const toggleUserStatus = async (userId: string, isActive: boolean) => {
    try {
      await apiRequest(`/api/admin/users/${userId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !isActive }),
      });

      toast({
        title: "Sucesso",
        description: `Usuário ${!isActive ? "ativado" : "suspenso"} com sucesso`,
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao alterar status do usuário",
        variant: "destructive",
      });
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      planId: user.planId || "",
    });
    setIsUserDialogOpen(true);
  };

  const handleUpdateUser = () => {
    if (selectedUser) {
      updateUser(selectedUser.id, editForm);
    }
  };

  // Todos os useEffects devem vir antes de qualquer early return
  useEffect(() => {
    // Aguarda o carregamento do estado de autenticação
    if (authLoading) return;
    
    if (!user) {
      setLocation("/admin/login");
      return;
    }
    if (user.role !== "ADMIN") {
      toast({
        title: "Acesso Negado",
        description: "Apenas administradores podem acessar esta página.",
        variant: "destructive",
      });
      setLocation("/dashboard");
      return;
    }
  }, [user, authLoading, setLocation, toast]);

  useEffect(() => {
    if (user && user.role === "ADMIN") {
      fetchData();
    }
  }, [user]);

  // Loading state - aguarda autenticação
  if (authLoading) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Verificando permissões...</p>
        </div>
      </div>
    );
  }

  // Se não estiver logado, será redirecionado para /admin/login pelo useEffect
  if (!user) {
    return null;
  }

  if (user.role !== "ADMIN") {
    return null;
  }

  if (loading) {
    return (
      <div className="bg-gray-900 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-400">Carregando painel administrativo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 text-white min-h-screen w-full overflow-x-hidden">
      {/* Mobile: Stack layout, Desktop: Sidebar layout */}
      <div className="lg:flex lg:h-screen">
        <AdminSidebar />
        
        <div className="flex-1 w-full min-w-0 lg:overflow-y-auto">
          {/* Topbar */}
          <div className="surface-1 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-gray-700">
            <div className="flex items-center justify-between w-full">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold lg:ml-16 truncate mr-2" data-testid="text-page-title">Painel Admin</h1>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <Badge variant="secondary" className="px-2 py-1 text-xs hidden xs:block">
                  {users.length}
                </Badge>
                <div className="lg:hidden">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      logout();
                      setLocation("/");
                    }}
                    className="p-2"
                    data-testid="button-admin-logout-mobile"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
                <div className="hidden lg:flex items-center space-x-4">
                  <Badge variant="secondary" className="px-3 py-1">
                    {users.length} usuários
                  </Badge>
                  <Button
                    variant="outline"
                    onClick={() => {
                      logout();
                      setLocation("/");
                    }}
                    className="flex items-center space-x-2 border-border hover:bg-secondary"
                    data-testid="button-admin-logout"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sair</span>
                  </Button>
                  <div className="w-8 h-8 bg-gray-600 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="p-3 sm:p-4 lg:p-6 lg:pl-20 w-full">
            <div className="w-full max-w-none lg:max-w-7xl lg:mx-auto">
        {/* Header - Hidden on mobile since topbar already shows the info */}
        <div className="hidden lg:flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Painel Administrativo</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="px-3 py-1">
              {users.length} usuários
            </Badge>
            <Button
              variant="outline"
              onClick={() => {
                logout();
                setLocation("/");
              }}
              className="flex items-center space-x-2 border-border hover:bg-secondary"
              data-testid="button-admin-logout-desktop"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-400">Total de Usuários</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold text-white">{stats.totalUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-400">Usuários Ativos</CardTitle>
                <UserCheck className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold text-green-500">{stats.activeUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-400">Usuários Suspensos</CardTitle>
                <UserX className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold text-red-500">{stats.suspendedUsers}</div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-xs sm:text-sm font-medium text-gray-400">Administradores</CardTitle>
                <Shield className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-xl sm:text-2xl font-bold text-primary">{stats.adminUsers}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="users" className="space-y-4 sm:space-y-6">
          <TabsList className="bg-muted/10 border border-border w-full sm:w-auto">
            <TabsTrigger value="users" className="data-[state=active]:bg-primary text-sm">
              <Users className="w-4 h-4 mr-1 sm:mr-2" />
              <span className="hidden xs:inline">Usuários</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users">
            {/* Users Table/Cards */}
            <Card className="bg-card border-border w-full">
              <CardHeader className="px-3 sm:px-6">
                <CardTitle className="text-lg sm:text-xl text-white">Gerenciamento de Usuários</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-6">
                {/* Desktop Table */}
                <div className="hidden lg:block w-full overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-gray-400">Nome</TableHead>
                        <TableHead className="text-gray-400">Email</TableHead>
                        <TableHead className="text-gray-400">Telefone</TableHead>
                        <TableHead className="text-gray-400">Role</TableHead>
                        <TableHead className="text-gray-400">Plano</TableHead>
                        <TableHead className="text-gray-400">Status</TableHead>
                        <TableHead className="text-gray-400">Criado em</TableHead>
                        <TableHead className="text-gray-400">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => {
                        const planName = plans.find(p => p.id === user.planId)?.name || "Gratuito";
                        const planStatus = getPlanStatus(user.planExpiresAt || '');
                        
                        return (
                          <TableRow key={user.id} className="border-border">
                            <TableCell className="text-white font-medium">{user.name}</TableCell>
                            <TableCell className="text-gray-300">{user.email}</TableCell>
                            <TableCell className="text-gray-300">{user.phone || "-"}</TableCell>
                            <TableCell>
                              <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col space-y-1">
                                <span className="text-sm font-medium text-gray-300">{planName}</span>
                                {user.planExpiresAt && (
                                  <div className="flex items-center space-x-1">
                                    <Calendar className="h-3 w-3 text-gray-500" />
                                    <span className={`text-xs ${planStatus.className}`}>
                                      {planStatus.text}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={user.isActive ? "default" : "destructive"}>
                                {user.isActive ? "Ativo" : "Suspenso"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-gray-300">
                              {new Date(user.createdAt).toLocaleDateString("pt-BR")}
                            </TableCell>
                            <TableCell>
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleEditUser(user)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant={user.isActive ? "destructive" : "default"}
                                  size="sm"
                                  onClick={() => toggleUserStatus(user.id, user.isActive)}
                                  className="h-8 w-8 p-0"
                                >
                                  {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Cards */}
                <div className="lg:hidden w-full space-y-3">
                  {users.map((user) => {
                    const planName = plans.find(p => p.id === user.planId)?.name || "Gratuito";
                    const planStatus = getPlanStatus(user.planExpiresAt || '');
                    
                    return (
                      <div 
                        key={user.id}
                        className="bg-gray-800/40 border border-gray-700 rounded-lg p-3 w-full"
                      >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-3 w-full">
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <div className={`w-3 h-3 rounded-full flex-shrink-0 ${user.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            <span className="font-bold text-white text-sm truncate">{user.name}</span>
                            <Badge variant={user.role === "ADMIN" ? "default" : "secondary"} className="text-xs flex-shrink-0">
                              {user.role}
                            </Badge>
                          </div>
                          <Badge variant={user.isActive ? "default" : "destructive"} className="text-xs flex-shrink-0 ml-2">
                            {user.isActive ? "Ativo" : "Suspenso"}
                          </Badge>
                        </div>
                        
                        {/* Details */}
                        <div className="space-y-2 mb-4 w-full">
                          <div className="w-full">
                            <span className="text-xs text-gray-400">Email:</span>
                            <div className="text-sm text-gray-300 break-all w-full">{user.email}</div>
                          </div>
                          <div className="w-full">
                            <span className="text-xs text-gray-400">Telefone:</span>
                            <div className="text-sm text-gray-300 w-full">{user.phone || "-"}</div>
                          </div>
                          <div className="w-full">
                            <span className="text-xs text-gray-400">Plano:</span>
                            <div className="text-sm text-gray-300 w-full">{planName}</div>
                            {user.planExpiresAt && (
                              <div className="flex items-center space-x-1 mt-1">
                                <Calendar className="h-3 w-3 text-gray-500 flex-shrink-0" />
                                <span className={`text-xs ${planStatus.className} truncate`}>
                                  {planStatus.text}
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="w-full">
                            <span className="text-xs text-gray-400">Criado em:</span>
                            <div className="text-sm text-gray-300">{new Date(user.createdAt).toLocaleDateString("pt-BR")}</div>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex gap-2 pt-3 border-t border-gray-700 w-full">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            className="text-xs flex-1"
                          >
                            <Edit className="w-3 h-3 mr-1" />
                            Editar
                          </Button>
                          <Button
                            variant={user.isActive ? "destructive" : "default"}
                            size="sm"
                            onClick={() => toggleUserStatus(user.id, user.isActive)}
                            className="text-xs flex-1"
                          >
                            {user.isActive ? (
                              <>
                                <UserX className="w-3 h-3 mr-1" />
                                Suspender
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3 h-3 mr-1" />
                                Ativar
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Edit User Dialog */}
            <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
              <DialogContent className="bg-gray-900 border-gray-700 text-white w-[calc(100vw-32px)] max-w-md mx-auto">
                <DialogHeader>
                  <DialogTitle className="text-xl font-semibold text-white">Editar Usuário</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="name" className="text-gray-200">Nome</Label>
                    <Input
                      id="name"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-gray-200">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editForm.email}
                      onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone" className="text-gray-200">Telefone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      placeholder="(xx) xxxxx-xxxx"
                      className="bg-gray-800 border-gray-600 text-white placeholder-gray-400 mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="plan" className="text-gray-200">Plano</Label>
                    <Select value={editForm.planId} onValueChange={(value) => setEditForm({ ...editForm, planId: value })}>
                      <SelectTrigger className="bg-gray-800 border-gray-600 text-white mt-1">
                        <SelectValue placeholder="Selecione um plano" />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        {plans.map((plan) => (
                          <SelectItem 
                            key={plan.id} 
                            value={plan.id}
                            className="text-white hover:bg-gray-700 focus:bg-gray-700"
                          >
                            {plan.name} - ${plan.price}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsUserDialogOpen(false)}
                      className="border-gray-600 text-gray-300 hover:bg-gray-800"
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={handleUpdateUser}
                      className="bg-primary hover:bg-primary/90 text-white"
                    >
                      Salvar Alterações
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </TabsContent>

        </Tabs>
        </div>
      </div>
    </div>
  </div>
  );
}