import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Users, UserCheck, UserX, Edit, Search, Plus, Filter, Trash2 } from "lucide-react";
import { AdminSidebar } from "@/components/admin-sidebar";
import { calculateDaysRemaining, getPlanStatus } from "@/utils/plan-utils";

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

interface Plan {
  id: string;
  name: string;
  price: string;
}

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", planId: "", password: "" });
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "suspended">("all");
  const [roleFilter, setRoleFilter] = useState<"all" | "USER" | "ADMIN">("all");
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

  const fetchData = async () => {
    if (!token) return;
    
    try {
      setLoading(true);
      const [usersData, plansData] = await Promise.all([
        apiRequest("/api/admin/users"),
        apiRequest("/api/admin/plans"),
      ]);
      
      setUsers(usersData.users || []);
      setPlans(plansData.plans || []);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao carregar dados",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveUser = async () => {
    if (!editForm.name || !editForm.email) {
      toast({
        title: "Erro",
        description: "Nome e email são obrigatórios",
        variant: "destructive",
      });
      return;
    }

    if (!selectedUser && !editForm.password) {
      toast({
        title: "Erro",
        description: "Senha é obrigatória para novos usuários",
        variant: "destructive",
      });
      return;
    }

    try {
      if (selectedUser) {
        // Update existing user
        await apiRequest(`/api/admin/users/${selectedUser.id}`, {
          method: "PATCH",
          body: JSON.stringify(editForm),
        });
        toast({
          title: "Sucesso",
          description: "Usuário atualizado com sucesso",
        });
      } else {
        // Create new user
        const response = await apiRequest("/api/admin/users", {
          method: "POST",
          body: JSON.stringify(editForm),
        });
        toast({
          title: "Sucesso",
          description: "Usuário criado com sucesso",
        });
      }

      setIsUserDialogOpen(false);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao salvar usuário",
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
        description: error.message || "Erro ao atualizar status do usuário",
        variant: "destructive",
      });
    }
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      planId: user.planId || "",
      password: "", // Senha vazia para edição - será opcional
    });
    setIsUserDialogOpen(true);
  };

  const openCreateDialog = () => {
    setSelectedUser(null);
    setEditForm({
      name: "",
      email: "",
      phone: "",
      planId: "",
      password: "",
    });
    setIsUserDialogOpen(true);
  };

  const handleDeleteUser = (user: User) => {
    setUserToDelete(user);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      await apiRequest(`/api/admin/users/${userToDelete.id}`, {
        method: "DELETE",
      });

      toast({
        title: "Sucesso",
        description: "Usuário excluído com sucesso",
      });

      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
      fetchData();
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message || "Erro ao excluir usuário",
        variant: "destructive",
      });
    }
  };

  // Filter users based on search and filters
  useEffect(() => {
    let filtered = users;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((user) =>
        statusFilter === "active" ? user.isActive : !user.isActive
      );
    }

    // Role filter
    if (roleFilter !== "all") {
      filtered = filtered.filter((user) => user.role === roleFilter);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, statusFilter, roleFilter]);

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
          <p className="text-gray-400">Carregando usuários...</p>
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
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-0">
            <div className="flex items-center space-x-2 sm:space-x-3 ml-12 lg:ml-16">
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-primary" />
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl font-bold">Usuários</h1>
                <p className="text-xs sm:text-sm text-gray-400">{filteredUsers.length} encontrados</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="p-3 sm:p-4 lg:p-6 lg:pl-20">
          <div className="max-w-7xl mx-auto">
            
            {/* Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 flex-1">
                {/* Search - Mobile First */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Buscar nome ou email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white text-sm"
                  />
                </div>

                {/* Filters Row for Mobile */}
                <div className="flex gap-2 sm:gap-3">
                  {/* Status Filter */}
                  <Select value={statusFilter} onValueChange={(value: "all" | "active" | "suspended") => setStatusFilter(value)}>
                    <SelectTrigger className="w-24 sm:w-32 bg-gray-800 border-gray-700 text-xs sm:text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="all">Todos</SelectItem>
                      <SelectItem value="active">Ativos</SelectItem>
                      <SelectItem value="suspended">Suspensos</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Role Filter */}
                  <Select value={roleFilter} onValueChange={(value: "all" | "USER" | "ADMIN") => setRoleFilter(value)}>
                    <SelectTrigger className="w-24 sm:w-32 bg-gray-800 border-gray-700 text-xs sm:text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-700">
                      <SelectItem value="all">Roles</SelectItem>
                      <SelectItem value="USER">User</SelectItem>
                      <SelectItem value="ADMIN">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Add User Button */}
              <Button 
                onClick={openCreateDialog}
                className="bg-primary hover:bg-primary/80 text-xs sm:text-sm"
              >
                <Plus className="w-4 h-4 mr-1 sm:mr-2" />
                <span className="hidden sm:inline">Novo Usuário</span>
                <span className="sm:hidden">Novo</span>
              </Button>
            </div>

            {/* Users Table - Mobile Responsive */}
            <Card className="bg-card border-border">
              <CardContent className="p-0">
                {/* Desktop Table View */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-border">
                        <TableHead className="text-gray-400">Nome</TableHead>
                        <TableHead className="text-gray-400">Email</TableHead>
                        <TableHead className="text-gray-400">Telefone</TableHead>
                        <TableHead className="text-gray-400">Role</TableHead>
                        <TableHead className="text-gray-400">Plano</TableHead>
                        <TableHead className="text-gray-400">Status</TableHead>
                        <TableHead className="text-gray-400">Criado</TableHead>
                        <TableHead className="text-gray-400">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                            <div className="flex items-center justify-center space-x-2">
                              <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full"></div>
                              <span>Carregando...</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8 text-gray-400">
                            Nenhum usuário encontrado
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id} className="border-border hover:bg-gray-800/50">
                            <TableCell className="font-medium text-white">{user.name}</TableCell>
                            <TableCell className="text-gray-300">{user.email}</TableCell>
                            <TableCell className="text-gray-300">{user.phone || "--"}</TableCell>
                            <TableCell>
                              <Badge variant={user.role === "ADMIN" ? "secondary" : "outline"}>
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {user.planId ? (
                                <Badge variant="outline" className="text-primary border-primary">
                                  {plans.find(p => p.id === user.planId)?.name || "Plano"}
                                </Badge>
                              ) : (
                                <span className="text-gray-500">Gratuito</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={user.isActive ? "default" : "destructive"}>
                                {user.isActive ? "Ativo" : "Suspenso"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-gray-400">
                              {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => openEditDialog(user)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant={user.isActive ? "destructive" : "default"}
                                  size="sm"
                                  onClick={() => toggleUserStatus(user.id, user.isActive)}
                                  className="h-8 w-8 p-0"
                                >
                                  {user.isActive ? (
                                    <UserX className="w-3 h-3" />
                                  ) : (
                                    <UserCheck className="w-3 h-3" />
                                  )}
                                </Button>
                                {user.role !== "ADMIN" && (
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleDeleteUser(user)}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-gray-700">
                  {loading ? (
                    <div className="p-6 text-center text-gray-400">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full"></div>
                        <span>Carregando...</span>
                      </div>
                    </div>
                  ) : filteredUsers.length === 0 ? (
                    <div className="p-6 text-center text-gray-400">
                      Nenhum usuário encontrado
                    </div>
                  ) : (
                    filteredUsers.map((user) => (
                      <div key={user.id} className="p-4 hover:bg-gray-800/50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-white truncate">{user.name}</h3>
                            <p className="text-sm text-gray-400 truncate">{user.email}</p>
                            {user.phone && (
                              <p className="text-xs text-gray-500">{user.phone}</p>
                            )}
                          </div>
                          <div className="flex items-center space-x-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openEditDialog(user)}
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              variant={user.isActive ? "destructive" : "default"}
                              size="sm"
                              onClick={() => toggleUserStatus(user.id, user.isActive)}
                              className="h-8 w-8 p-0"
                            >
                              {user.isActive ? (
                                <UserX className="w-3 h-3" />
                              ) : (
                                <UserCheck className="w-3 h-3" />
                              )}
                            </Button>
                            {user.role !== "ADMIN" && (
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleDeleteUser(user)}
                                className="h-8 w-8 p-0"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <Badge variant={user.role === "ADMIN" ? "secondary" : "outline"} className="text-xs">
                            {user.role}
                          </Badge>
                          {user.planId ? (
                            <Badge variant="outline" className="text-primary border-primary text-xs">
                              {plans.find(p => p.id === user.planId)?.name || "Plano"}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-gray-500 border-gray-500 text-xs">
                              Gratuito
                            </Badge>
                          )}
                          <Badge variant={user.isActive ? "default" : "destructive"} className="text-xs">
                            {user.isActive ? "Ativo" : "Suspenso"}
                          </Badge>
                        </div>
                        
                        <div className="text-xs text-gray-500">
                          Criado em {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* User Edit/Create Dialog */}
        <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
            <DialogHeader>
              <DialogTitle>
                {selectedUser ? "Editar Usuário" : "Novo Usuário"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-gray-300">Nome</Label>
                <Input
                  id="name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-gray-300">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-gray-300">Telefone</Label>
                <Input
                  id="phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder="(11) 99999-9999"
                />
              </div>
              <div>
                <Label htmlFor="password" className="text-gray-300">
                  {selectedUser ? "Nova Senha (deixe em branco para não alterar)" : "Senha"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={editForm.password}
                  onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                  className="bg-gray-700 border-gray-600 text-white"
                  placeholder={selectedUser ? "Nova senha (opcional)" : "Senha para o usuário"}
                />
              </div>
              <div>
                <Label htmlFor="plan" className="text-gray-300">Plano</Label>
                <Select value={editForm.planId || "none"} onValueChange={(value) => setEditForm({ ...editForm, planId: value === "none" ? "" : value })}>
                  <SelectTrigger className="bg-gray-700 border-gray-600">
                    <SelectValue placeholder="Selecione um plano" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-700 border-gray-600">
                    <SelectItem value="none">Gratuito</SelectItem>
                    {plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id}>
                        {plan.name} - {plan.price}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsUserDialogOpen(false)}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleSaveUser}
                  className="bg-primary hover:bg-primary/90"
                >
                  {selectedUser ? "Atualizar" : "Criar"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-md">
            <DialogHeader>
              <DialogTitle className="text-red-400">Confirmar Exclusão</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-gray-300">
                Tem certeza que deseja excluir permanentemente o usuário <strong>{userToDelete?.name}</strong>?
              </p>
              <p className="text-sm text-gray-400">
                Esta ação irá remover todos os dados do usuário, incluindo:
              </p>
              <ul className="text-sm text-gray-400 list-disc list-inside space-y-1">
                <li>Análises de gráfico</li>
                <li>Diário de trading</li>
                <li>Progresso educacional</li>
                <li>Todos os dados pessoais</li>
              </ul>
              <p className="text-sm text-red-400 font-medium">
                Esta ação não pode ser desfeita!
              </p>
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDeleteDialogOpen(false)}
                  className="border-gray-600 text-gray-300 hover:bg-gray-700"
                >
                  Cancelar
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDeleteUser}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Excluir Permanentemente
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}