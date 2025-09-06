import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { HelpCircle } from "lucide-react";
import chartExampleImage from '@assets/generated_images/Clean_trading_chart_example_7ff3fb4d.png';

export function ChartHelpModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="mb-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          data-testid="button-chart-help"
        >
          <HelpCircle className="w-4 h-4 mr-1" />
          Como enviar seu gráfico?
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-chart-help">
        <DialogHeader>
          <DialogTitle>Como enviar seu gráfico para análise</DialogTitle>
          <DialogDescription>
            Siga estas instruções para obter a melhor análise possível
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Imagem de exemplo */}
          <div className="text-center">
            <img 
              src={chartExampleImage} 
              alt="Exemplo de gráfico ideal para análise"
              className="max-w-full h-auto rounded-lg border shadow-lg"
              data-testid="img-chart-example"
            />
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              Exemplo de gráfico ideal para análise
            </p>
          </div>

          {/* Instruções detalhadas */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-xl mb-3 flex items-center text-gray-900 dark:text-white">
                  📊 Formato do Gráfico
                </h3>
                <ul className="text-base space-y-3 text-gray-800 dark:text-gray-100">
                  <li>• <strong>Posição horizontal:</strong> O gráfico deve estar na orientação landscape (horizontal)</li>
                  <li>• <strong>Candlesticks visíveis:</strong> Use gráfico de velas japonesas (candlesticks)</li>
                  <li>• <strong>Timeframe claro:</strong> Prefira timeframes de 1min, 5min, 15min ou 1h</li>
                  <li>• <strong>Dados recentes:</strong> Mostre as velas mais recentes na parte direita</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-xl mb-3 flex items-center text-gray-900 dark:text-white">
                  📈 Linha de Preço
                </h3>
                <ul className="text-base space-y-3 text-gray-800 dark:text-gray-100">
                  <li>• <strong>Preço atual visível:</strong> Certifique-se que o preço atual está visível</li>
                  <li>• <strong>Linha de preço:</strong> A linha horizontal do preço deve estar clara</li>
                  <li>• <strong>Escala de preços:</strong> Os valores de preço devem ser legíveis na lateral</li>
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-bold text-xl mb-3 flex items-center text-gray-900 dark:text-white">
                  🎯 Como Funciona a Análise
                </h3>
                <ul className="text-base space-y-3 text-gray-800 dark:text-gray-100">
                  <li>• <strong>1. Upload:</strong> Envie a imagem do seu gráfico</li>
                  <li>• <strong>2. Análise IA:</strong> Nossa IA analisa padrões e tendências</li>
                  <li>• <strong>3. Sinal gerado:</strong> Recebe BUY ou SELL com zona de entrada</li>
                  <li>• <strong>4. Linha visual:</strong> Vemos a linha de entrada na imagem</li>
                </ul>
              </div>

              <div>
                <h3 className="font-bold text-xl mb-3 flex items-center text-gray-900 dark:text-white">
                  ⚡ Executando o Sinal
                </h3>
                <ul className="text-base space-y-3 text-gray-800 dark:text-gray-100">
                  <li>• <strong>Aguarde confirmação:</strong> Espere o preço tocar a zona indicada</li>
                  <li>• <strong>Entre na posição:</strong> Execute BUY/SELL conforme o sinal</li>
                  <li>• <strong>Use stop loss:</strong> Sempre defina seu stop loss</li>
                  <li>• <strong>Monitore:</strong> Acompanhe a evolução do trade</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Dicas importantes */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h3 className="font-bold text-xl mb-3 flex items-center text-blue-800 dark:text-blue-100">
              💡 Dicas Importantes
            </h3>
            <ul className="text-base space-y-2 text-blue-700 dark:text-blue-100">
              <li>• Use imagens de boa qualidade e resolução</li>
              <li>• Evite gráficos muito "zoomed" ou muito amplos</li>
              <li>• Prefira plataformas populares (MT4, MT5, TradingView)</li>
              <li>• Remova elementos desnecessários: Capture apenas a área do gráfico, sem barras de navegação, menus ou taskbars</li>
              <li>• A análise funciona melhor com pelo menos 20-30 velas visíveis</li>
            </ul>
          </div>

          {/* Aviso de responsabilidade */}
          <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
            <p className="text-base font-medium text-yellow-800 dark:text-yellow-100">
              <strong>⚠️ Aviso:</strong> Esta é uma ferramenta de apoio à análise técnica. 
              Sempre faça sua própria análise e use gestão de risco adequada. 
              Trading envolve riscos e você pode perder dinheiro.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}