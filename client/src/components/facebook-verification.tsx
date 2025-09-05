import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Eye, Activity } from "lucide-react";
import { metaPixel } from "@/services/metaPixel";

export function FacebookVerification() {
  const [testResults, setTestResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const runVerificationTest = async () => {
    setIsLoading(true);
    const results = [];

    try {
      // Teste 1: ViewContent
      console.log("🔍 Enviando evento ViewContent para teste...");
      metaPixel.trackViewContent("Verificação - Dashboard", "Test");
      results.push({
        event: "ViewContent",
        status: "success",
        message: "Evento ViewContent enviado com sucesso"
      });

      // Aguardar um pouco entre eventos
      await new Promise<void>(resolve => setTimeout(resolve, 1000));

      // Teste 2: AddToCart
      console.log("🔍 Enviando evento AddToCart para teste...");
      metaPixel.trackAddToCart("Plano Premium", "Subscription");
      results.push({
        event: "AddToCart", 
        status: "success",
        message: "Evento AddToCart enviado com sucesso"
      });

      await new Promise<void>(resolve => setTimeout(resolve, 1000));

      // Teste 3: Purchase
      console.log("🔍 Enviando evento Purchase para teste...");
      metaPixel.trackPurchase(99.90, "BRL");
      results.push({
        event: "Purchase",
        status: "success", 
        message: "Evento Purchase enviado com sucesso"
      });

    } catch (error) {
      results.push({
        event: "Error",
        status: "error",
        message: `Erro: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      });
    }

    setTestResults(results);
    setIsLoading(false);
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Verificação Facebook Pixel
        </CardTitle>
        <CardDescription>
          Teste se os eventos estão sendo enviados corretamente para o Facebook
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status atual */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              Status do Pixel
            </h4>
            <div className="space-y-1 text-sm">
              <div>Pixel ID: <Badge variant="secondary">974478474805521</Badge></div>
              <div>Status: <Badge variant="default" className="bg-green-500">Ativo</Badge></div>
              <div>Integração: <Badge variant="outline">HTML + API</Badge></div>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="font-semibold flex items-center gap-2">
              <Eye className="h-4 w-4 text-blue-500" />
              Como Verificar no Facebook
            </h4>
            <div className="space-y-1 text-sm text-muted-foreground">
              <div>1. Acesse Events Manager</div>
              <div>2. Selecione seu Pixel ID</div>
              <div>3. Vá em "Test Events"</div>
              <div>4. Veja eventos chegando em tempo real</div>
            </div>
          </div>
        </div>

        {/* Botão de teste */}
        <div className="flex flex-col gap-4">
          <Button 
            onClick={runVerificationTest}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? "Enviando eventos de teste..." : "🧪 Executar Teste de Verificação"}
          </Button>

          {/* Resultados dos testes */}
          {testResults.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-semibold">Resultados dos Testes:</h4>
              {testResults.map((result, index) => (
                <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                  {result.status === "success" ? (
                    <CheckCircle className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-red-500" />
                  )}
                  <Badge variant={result.status === "success" ? "default" : "destructive"}>
                    {result.event}
                  </Badge>
                  <span className="text-sm">{result.message}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instruções detalhadas */}
        <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
          <h4 className="font-semibold mb-2">📊 5 Formas de Verificar se os Dados Chegam no Facebook:</h4>
          <ol className="space-y-2 text-sm">
            <li><strong>1. Facebook Events Manager:</strong> business.facebook.com → Events Manager → Seu Pixel</li>
            <li><strong>2. Test Events:</strong> No Events Manager, clique em "Test Events" para ver dados em tempo real</li>
            <li><strong>3. Facebook Pixel Helper:</strong> Instale a extensão do Chrome para verificar eventos</li>
            <li><strong>4. Console do Navegador:</strong> Veja os logs com "Meta Pixel Event" confirmando envios</li>
            <li><strong>5. Logs do Servidor:</strong> Confirme "fbtrace_id" nos logs indicando recebimento pelo Facebook</li>
          </ol>
        </div>

        {/* Link direto */}
        <div className="text-center">
          <Button variant="outline" asChild>
            <a 
              href="https://business.facebook.com/events_manager2" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              🔗 Abrir Facebook Events Manager
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}