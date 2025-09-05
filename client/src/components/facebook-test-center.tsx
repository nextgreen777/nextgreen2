import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, AlertCircle, TestTube, Globe, Server, Copy } from "lucide-react";
import { metaPixel } from "@/services/metaPixel";
import { useToast } from "@/hooks/use-toast";

export function FacebookTestCenter() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [siteUrl, setSiteUrl] = useState(window.location.origin);
  const { toast } = useToast();

  const TEST_EVENT_CODE = "TEST3455";

  const runServerTest = async () => {
    setIsLoading(true);
    const results: any[] = [];

    try {
      // Enviar evento de teste com código oficial
      const response = await fetch('/api/facebook/conversions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pixelId: '974478474805521',
          event: {
            eventName: 'Purchase',
            eventData: {
              value: 99.90,
              currency: 'BRL',
              content_name: 'Teste Oficial Facebook',
              content_category: 'Test'
            },
            customData: {
              test_event_code: TEST_EVENT_CODE,
              source: 'server_test',
              official_test: true
            }
          },
          userAgent: 'Facebook-Official-Test',
          timestamp: Math.floor(Date.now() / 1000)
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        results.push({
          type: "Server",
          status: "success",
          message: `✅ Servidor conectado! Evento enviado com test_event_code: ${TEST_EVENT_CODE}`,
          details: result
        });
      } else {
        results.push({
          type: "Server",
          status: "error", 
          message: `❌ Erro no servidor: ${result.message || 'Erro desconhecido'}`,
          details: result
        });
      }

    } catch (error) {
      results.push({
        type: "Server",
        status: "error",
        message: `❌ Erro de conexão: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        details: null
      });
    }

    setTestResults(results);
    setIsLoading(false);
  };

  const runSiteTest = async () => {
    setIsLoading(true);
    const results: any[] = [];

    try {
      // Simular ações do site com código de teste
      console.log("🧪 Executando teste oficial do site...");

      // 1. ViewContent
      metaPixel.trackViewContent("Página de Teste", "Test", {
        test_event_code: TEST_EVENT_CODE,
        source: 'website_test'
      });
      results.push({
        type: "Site",
        status: "success",
        message: "✅ ViewContent disparado",
        action: "Visualizar conteúdo"
      });

      await new Promise<void>(resolve => setTimeout(resolve, 1500));

      // 2. AddToCart
      metaPixel.trackAddToCart("Produto Teste", 49.90);
      results.push({
        type: "Site", 
        status: "success",
        message: "✅ AddToCart disparado",
        action: "Adicionar ao carrinho"
      });

      await new Promise<void>(resolve => setTimeout(resolve, 1500));

      // 3. Purchase  
      metaPixel.trackPurchase(99.90, "BRL");
      results.push({
        type: "Site",
        status: "success", 
        message: "✅ Purchase disparado",
        action: "Finalizar compra"
      });

      toast({
        title: "✅ Teste do Site Concluído",
        description: "Verifique o Events Manager para ver os eventos chegando",
        variant: "default"
      });

    } catch (error) {
      results.push({
        type: "Site",
        status: "error",
        message: `❌ Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        action: "Erro geral"
      });
    }

    setTestResults(prev => [...prev, ...results]);
    setIsLoading(false);
  };

  const copyGraphAPICode = () => {
    const graphApiCode = `{
  "data": [
    {
      "event_name": "Purchase",
      "event_time": ${Math.floor(Date.now() / 1000)},
      "user_data": {
        "client_ip_address": "{{client-ip-address}}",
        "client_user_agent": "{{client-user-agent}}"
      },
      "custom_data": {
        "currency": "BRL",
        "value": 99.90,
        "content_name": "Teste Graph API",
        "test_event_code": "${TEST_EVENT_CODE}"
      }
    }
  ],
  "test_event_code": "${TEST_EVENT_CODE}"
}`;

    navigator.clipboard.writeText(graphApiCode);
    toast({
      title: "📋 Código Copiado!",
      description: "Cole no Graph API Explorer do Facebook",
      variant: "default"
    });
  };

  return (
    <Card className="w-full max-w-5xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="h-5 w-5" />
          Centro de Testes Facebook Oficial
        </CardTitle>
        <CardDescription>
          Teste conforme instruções oficiais do Facebook Events Manager
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Código de teste oficial */}
        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold">🔑 Código de Teste Oficial</h4>
              <p className="text-sm text-muted-foreground">
                Use este código no Events Manager durante os testes
              </p>
            </div>
            <Badge variant="secondary" className="text-lg px-4 py-2">
              {TEST_EVENT_CODE}
            </Badge>
          </div>
        </div>

        {/* Teste do Servidor */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Server className="h-4 w-4" />
                1. Teste do Servidor
              </CardTitle>
              <CardDescription>
                Verificar se o servidor está conectando com o Facebook
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="text-sm space-y-1">
                  <p>✅ Pixel ID: 974478474805521</p>
                  <p>✅ Access Token: Configurado</p>
                  <p>✅ Test Code: {TEST_EVENT_CODE}</p>
                </div>
                <Button 
                  onClick={runServerTest}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? "Testando servidor..." : "🧪 Testar Servidor"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Teste do Site */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="h-4 w-4" />
                2. Teste do Site
              </CardTitle>
              <CardDescription>
                Simular ações de usuário no site
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="site-url">URL do Site</Label>
                  <Input
                    id="site-url"
                    value={siteUrl}
                    onChange={(e) => setSiteUrl(e.target.value)}
                    placeholder="https://seu-site.com"
                  />
                </div>
                <Button 
                  onClick={runSiteTest}
                  disabled={isLoading}
                  className="w-full"
                >
                  {isLoading ? "Executando ações..." : "🎯 Testar Site"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Graph API Explorer */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Copy className="h-4 w-4" />
              3. Graph API Explorer
            </CardTitle>
            <CardDescription>
              Código para testar no Graph API Explorer do Facebook
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                1. Abra o Graph API Explorer do Facebook<br/>
                2. Cole o código abaixo na carga (payload)<br/>
                3. Clique em "Enviar" para testar
              </p>
              <Button onClick={copyGraphAPICode} variant="outline" className="w-full">
                📋 Copiar Código Graph API
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Resultados dos testes */}
        {testResults.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>📊 Resultados dos Testes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {testResults.map((result, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                    {result.status === "success" ? (
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-red-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={result.status === "success" ? "default" : "destructive"}>
                          {result.type}
                        </Badge>
                        {result.action && (
                          <span className="text-sm text-muted-foreground">{result.action}</span>
                        )}
                      </div>
                      <p className="text-sm">{result.message}</p>
                      {result.details && (
                        <details className="mt-2">
                          <summary className="text-xs cursor-pointer text-muted-foreground">
                            Ver detalhes
                          </summary>
                          <pre className="text-xs mt-1 p-2 bg-background rounded overflow-auto">
                            {JSON.stringify(result.details, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instruções */}
        <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">📖 Como Verificar no Events Manager:</h4>
          <ol className="space-y-1 text-sm">
            <li>1. Abra o <strong>Facebook Events Manager</strong></li>
            <li>2. Selecione o Pixel ID: <code>974478474805521</code></li>
            <li>3. Clique em <strong>"Test Events"</strong></li>
            <li>4. Cole o código de teste: <code>{TEST_EVENT_CODE}</code></li>
            <li>5. Execute os testes acima</li>
            <li>6. Veja os eventos chegando em tempo real!</li>
          </ol>
        </div>

        {/* Links úteis */}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <a 
              href="https://business.facebook.com/events_manager2" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              🔗 Events Manager
            </a>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <a 
              href="https://developers.facebook.com/tools/explorer/" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              🔧 Graph API Explorer
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}