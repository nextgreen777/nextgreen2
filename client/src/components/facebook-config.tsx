import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { metaPixel } from "@/services/metaPixel";
import { Facebook, Check, X, TestTube, Settings } from "lucide-react";

interface FacebookConfig {
  configured: boolean;
  config: {
    hasAccessToken: boolean;
    hasTestEventCode: boolean;
  };
}

export function FacebookConfig() {
  const [accessToken, setAccessToken] = useState("");
  const [pixelId, setPixelId] = useState("");
  const [testEventCode, setTestEventCode] = useState("");
  const [isTestMode, setIsTestMode] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch current configuration status
  const { data: fbConfig, isLoading } = useQuery<FacebookConfig>({
    queryKey: ["/api/facebook/status"],
  });

  // Configure Facebook SDK
  const configureMutation = useMutation({
    mutationFn: async (data: { accessToken: string; pixelId?: string; testEventCode?: string }) => {
      const response = await fetch("/api/facebook/configure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Sucesso",
        description: "Facebook SDK configurado com sucesso com token do usuário!",
      });
      
      // Configurar Meta Pixel no frontend com Pixel ID real
      const realPixelId = pixelId || '974478474805521';
      metaPixel.setPixelId(realPixelId);
      
      // Inicializar Meta Pixel com configuração
      metaPixel.initialize(realPixelId);
      
      // Rastrear evento de configuração como setup
      metaPixel.trackViewContent('Facebook SDK Setup', 'Configuration', {
        action: 'facebook_configured',
        has_pixel_id: Boolean(pixelId),
        has_test_code: Boolean(testEventCode)
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/facebook/status"] });
      setAccessToken("");
      setTestEventCode("");
    },
    onError: (error) => {
      toast({
        title: "Erro",
        description: "Erro ao configurar Facebook SDK: " + (error as Error).message,
        variant: "destructive",
      });
    },
  });

  // Test connection
  const testMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/facebook/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pixelId }),
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Teste Bem-sucedido",
        description: "Evento de teste enviado com sucesso para o Facebook!",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro no Teste",
        description: "Erro ao enviar evento de teste: " + (error as Error).message,
        variant: "destructive",
      });
    },
  });

  const handleConfigure = () => {
    if (!accessToken.trim()) {
      toast({
        title: "Erro",
        description: "Access Token é obrigatório",
        variant: "destructive",
      });
      return;
    }

    configureMutation.mutate({
      accessToken: accessToken.trim(),
      pixelId: pixelId.trim() || undefined,
      testEventCode: testEventCode.trim() || undefined,
    });
  };

  const handleTest = () => {
    if (!fbConfig?.configured) {
      toast({
        title: "Erro",
        description: "Configure o Facebook SDK primeiro",
        variant: "destructive",
      });
      return;
    }

    testMutation.mutate();
  };

  const currentPixelConfig = metaPixel.getConfig();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Facebook className="w-5 h-5" />
          Configuração do Facebook SDK
        </CardTitle>
        <CardDescription>
          Configure o Meta Pixel e Conversions API para tracking de anúncios
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Atual */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <span className="text-sm font-medium">Status Servidor</span>
            {isLoading ? (
              <Badge variant="secondary">Carregando...</Badge>
            ) : fbConfig?.configured ? (
              <Badge variant="default" className="bg-green-600">
                <Check className="w-3 h-3 mr-1" />
                Configurado
              </Badge>
            ) : (
              <Badge variant="destructive">
                <X className="w-3 h-3 mr-1" />
                Não Configurado
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg">
            <span className="text-sm font-medium">Access Token</span>
            {fbConfig?.config.hasAccessToken ? (
              <Badge variant="default" className="bg-green-600">
                <Check className="w-3 h-3 mr-1" />
                Configurado
              </Badge>
            ) : (
              <Badge variant="destructive">
                <X className="w-3 h-3 mr-1" />
                Ausente
              </Badge>
            )}
          </div>

          <div className="flex items-center justify-between p-3 border rounded-lg">
            <span className="text-sm font-medium">Meta Pixel</span>
            {currentPixelConfig.isInitialized ? (
              <Badge variant="default" className="bg-green-600">
                <Check className="w-3 h-3 mr-1" />
                Ativo
              </Badge>
            ) : (
              <Badge variant="secondary">
                <Settings className="w-3 h-3 mr-1" />
                Inativo
              </Badge>
            )}
          </div>
        </div>

        {/* Configuração */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="access-token">
              Meta Access Token *
            </Label>
            <Input
              id="access-token"
              type="password"
              placeholder="Insira o access token do Facebook Business"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              disabled={configureMutation.isPending}
            />
            <p className="text-xs text-muted-foreground">
              Obtido em: Facebook Business Manager → Configurações → Tokens de Acesso
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pixel-id">
              Meta Pixel ID (opcional)
            </Label>
            <Input
              id="pixel-id"
              placeholder="Exemplo: 1234567890123456"
              value={pixelId}
              onChange={(e) => setPixelId(e.target.value)}
              disabled={configureMutation.isPending}
            />
            <p className="text-xs text-muted-foreground">
              ID do Pixel para tracking no frontend. Pode ser configurado via variável VITE_META_PIXEL_ID
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="test-event-code">
              Test Event Code (opcional)
            </Label>
            <Input
              id="test-event-code"
              placeholder="TEST12345"
              value={testEventCode}
              onChange={(e) => setTestEventCode(e.target.value)}
              disabled={configureMutation.isPending}
            />
            <p className="text-xs text-muted-foreground">
              Código para teste de eventos no Facebook Events Manager
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleConfigure}
              disabled={configureMutation.isPending || !accessToken.trim()}
              className="flex-1"
            >
              {configureMutation.isPending ? "Configurando..." : "Salvar Configuração"}
            </Button>

            <Button
              onClick={handleTest}
              variant="outline"
              disabled={testMutation.isPending || !fbConfig?.configured}
            >
              <TestTube className="w-4 h-4 mr-2" />
              {testMutation.isPending ? "Testando..." : "Testar"}
            </Button>
          </div>
        </div>

        {/* Informações de Tracking */}
        <Alert>
          <AlertDescription>
            <strong>Eventos Rastreados:</strong>
            <ul className="mt-2 space-y-1 text-sm">
              <li>• <strong>PageView:</strong> Visualizações de página automáticas</li>
              <li>• <strong>ViewContent:</strong> Análises de gráfico e dashboard</li>
              <li>• <strong>Lead:</strong> Análises com alta confiança (≥80%)</li>
              <li>• <strong>Contact:</strong> Interações com chat IA</li>
              <li>• <strong>CompleteRegistration:</strong> Novos registros</li>
              <li>• <strong>Purchase:</strong> Assinaturas premium (se implementado)</li>
            </ul>
          </AlertDescription>
        </Alert>

        {/* Pixel ID Atual */}
        {currentPixelConfig.pixelId && (
          <Alert>
            <AlertDescription>
              <strong>Pixel ID Ativo:</strong> {currentPixelConfig.pixelId}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}