import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { AdminSidebar } from "@/components/admin-sidebar";
import { Download, FileText, Calendar, DollarSign, Users, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";

interface WebhookData {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  customerDocument: string | null;
  saleId: string;
  checkoutId: string;
  totalPrice: string;
  paymentMethod: string;
  planType: string;
  chargeFrequency: string | null;
  nextChargeDate: string | null;
  purchaseType: string;
  isProcessed: boolean;
  processedAt: string | null;
  processedUserId: string | null;
  createdAt: string;
}

export default function AdminWebhook() {
  const { user, loading: authLoading } = useAuth();
  const [webhooks, setWebhooks] = useState<WebhookData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchWebhookData();
    
    // Auto refresh every 30 seconds
    const interval = setInterval(() => {
      fetchWebhookData();
    }, 30000); // 30 segundos
    
    return () => clearInterval(interval);
  }, []);

  const fetchWebhookData = async () => {
    try {
      setLoading(true);
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const response = await fetch('/api/admin/webhook', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch webhook data');
      }
      
      const data = await response.json();
      setWebhooks(data.webhooks || []);
    } catch (error) {
      console.error('Error fetching webhook data:', error);
      setError('Erro ao carregar dados dos webhooks');
      toast({
        title: "Erro",
        description: "Falha ao carregar dados dos webhooks",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'csv') => {
    try {
      const savedAuth = localStorage.getItem("screenTrade:auth");
      const token = savedAuth ? JSON.parse(savedAuth).token : null;
      
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      const response = await fetch(`/api/admin/webhook/export?format=${format}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to export data');
      }
      
      // Create download link
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `webhook_data.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Sucesso",
        description: `Dados exportados em ${format.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: "Erro",
        description: "Falha ao exportar dados",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const formatPrice = (price: string) => {
    return price || '-';
  };

  const getPlanTypeLabel = (planType: string) => {
    switch (planType) {
      case 'plan-free': return 'Gratuito';
      case 'plan-monthly': return 'Mensal';
      case 'plan-semester': return 'Semestral';
      case 'plan-annual': return 'Anual';
      default: return planType;
    }
  };

  const getProcessStatusBadge = (isProcessed: boolean) => {
    return isProcessed ? (
      <Badge variant="default" className="bg-green-600">Processado</Badge>
    ) : (
      <Badge variant="secondary">Pendente</Badge>
    );
  };

  if (authLoading || !user) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-400">Carregando dados dos webhooks...</p>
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

  const totalWebhooks = webhooks.length;
  const processedWebhooks = webhooks.filter(w => w.isProcessed).length;
  const pendingWebhooks = totalWebhooks - processedWebhooks;
  const totalRevenue = webhooks.reduce((sum, w) => {
    const value = parseFloat(w.totalPrice.replace(/[^\d,.-]/g, '').replace(',', '.'));
    return sum + (isNaN(value) ? 0 : value);
  }, 0);

  return (
    <div className="bg-gray-900 text-white min-h-screen flex">
      <AdminSidebar />
      
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Dados dos Webhooks</h1>
              <p className="text-gray-400 mt-1">Compras recebidas via webhook do Kirvano</p>
            </div>
            
            <div className="flex gap-2">
              <Button
                onClick={() => handleExport('csv')}
                className="bg-green-600 hover:bg-green-700"
                data-testid="button-export-csv"
              >
                <Download className="w-4 h-4 mr-2" />
                Exportar CSV
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Total de Webhooks</CardTitle>
                <Package className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-white">{totalWebhooks}</div>
                <p className="text-xs text-gray-500">Compras via webhook</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Processados</CardTitle>
                <Users className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">{processedWebhooks}</div>
                <p className="text-xs text-gray-500">Usuários criados</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Pendentes</CardTitle>
                <Calendar className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-500">{pendingWebhooks}</div>
                <p className="text-xs text-gray-500">Aguardando cadastro</p>
              </CardContent>
            </Card>

            <Card className="bg-gray-800 border-gray-700">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-400">Receita Total</CardTitle>
                <DollarSign className="h-4 w-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500">
                  R$ {totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500">Valor total das vendas</p>
              </CardContent>
            </Card>
          </div>

          {/* Webhooks Table */}
          <Card className="bg-gray-800 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <FileText className="w-5 h-5 mr-2" />
                Histórico de Webhooks
              </CardTitle>
              <CardDescription className="text-gray-400">
                Todos os dados recebidos via webhook do Kirvano
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full"></div>
                  <span className="ml-2 text-gray-400">Carregando...</span>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-400">{error}</p>
                  <Button 
                    onClick={fetchWebhookData} 
                    className="mt-4"
                    data-testid="button-retry"
                  >
                    Tentar Novamente
                  </Button>
                </div>
              ) : webhooks.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-400">Nenhum webhook encontrado.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-gray-700">
                        <TableHead className="text-gray-400">Cliente</TableHead>
                        <TableHead className="text-gray-400">Email</TableHead>
                        <TableHead className="text-gray-400">Telefone</TableHead>
                        <TableHead className="text-gray-400">ID Venda</TableHead>
                        <TableHead className="text-gray-400">Valor</TableHead>
                        <TableHead className="text-gray-400">Plano</TableHead>
                        <TableHead className="text-gray-400">Status</TableHead>
                        <TableHead className="text-gray-400">Data Compra</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {webhooks.map((webhook) => (
                        <TableRow 
                          key={webhook.id} 
                          className="border-gray-700 hover:bg-gray-750"
                          data-testid={`row-webhook-${webhook.id}`}
                        >
                          <TableCell className="text-white font-medium">
                            <div>
                              <div className="font-semibold">{webhook.customerName}</div>
                              {webhook.customerDocument && (
                                <div className="text-xs text-gray-400">CPF: {webhook.customerDocument}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-gray-300">{webhook.customerEmail}</TableCell>
                          <TableCell className="text-gray-300">{webhook.customerPhone || '-'}</TableCell>
                          <TableCell className="text-gray-300">
                            <div className="text-xs">
                              <div>ID: {webhook.saleId}</div>
                              <div className="text-gray-500">CHK: {webhook.checkoutId}</div>
                            </div>
                          </TableCell>
                          <TableCell className="text-green-400 font-semibold">
                            {formatPrice(webhook.totalPrice)}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-white border-gray-600">
                              {getPlanTypeLabel(webhook.planType)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {getProcessStatusBadge(webhook.isProcessed)}
                          </TableCell>
                          <TableCell className="text-gray-300">
                            {formatDate(webhook.createdAt)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}