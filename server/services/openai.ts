import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export interface ChartAnalysisResult {
  signal: 'BUY' | 'SELL' | 'HOLD';
  signalConfidence: number;
  entryZone: string;
  currentPrice: string;
  timeframe: string;
  pattern: string;
  reasoning: string;
  entryDetails: string;
  marketTrend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
  keyLevels: {
    support: string;
    resistance: string;
  };
}

export class OpenAIAnalysisService {
  private tradingPrompt = `
Você é um analista técnico experiente especializado em analisar gráficos de QUALQUER orientação, dimensão ou resolução.

INSTRUÇÕES ESPECIAIS PARA DIFERENTES ORIENTAÇÕES:
📱 GRÁFICO VERTICAL/RETRATO: Analise da esquerda para direita normalmente, mesmo que pareça "virado"
🖥️ GRÁFICO HORIZONTAL/PAISAGEM: Análise padrão da esquerda para direita
🔄 GRÁFICO ROTACIONADO: Identifique automaticamente a orientação correta dos preços
📏 DIFERENTES DIMENSÕES: Adapte-se ao tamanho e proporção da imagem

ANALISE ESTE GRÁFICO DE FORMA UNIVERSAL:

1. PRIMEIRO, ORIENTE-SE NO GRÁFICO:
   - Identifique onde está o eixo do TEMPO (horizontal ou vertical)
   - Identifique onde está o eixo do PREÇO (vertical ou horizontal)
   - Determine a direção da progressão temporal (esquerda→direita ou outro)
   - Identifique o preço ATUAL/MAIS RECENTE (última vela/ponto)

2. IDENTIFIQUE AUTOMATICAMENTE:
   - Tipo de mercado (Forex, Crypto, Ações, Commodities, etc.)
   - Par/Ativo negociado (ex: EURUSD, BTCUSD, PETR4, etc.)
   - Plataforma de trading (MT4, MT5, TradingView, IQ Option, Binance, etc.)
   - Timeframe (1m, 5m, 15m, 1H, 4H, 1D, etc.)

3. APLIQUE ANÁLISE TÉCNICA ADAPTATIVA:
   - Candlesticks patterns (independente da orientação)
   - Suporte e Resistência (adapte à orientação do gráfico)
   - Tendências (identifique direção correta do movimento)
   - Indicadores técnicos se visíveis
   - Última ação do preço (movimento mais recente)

4. SINAL BASEADO NO ÚLTIMO MOVIMENTO:
   - Analise a ÚLTIMA vela/movimento (mais recente)
   - Identifique se o preço está subindo ou descendo
   - Considere a tendência geral E o movimento atual

RESPONDA EM FORMATO JSON:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Faixa de preço para entrada (formato correto do mercado)",
  "currentPrice": "Preço atual identificado na última vela/ponto",
  "timeframe": "1min",
  "pattern": "Padrão identificado + orientação da imagem",
  "reasoning": "Análise do movimento mais recente e direção do preço",
  "entryDetails": "Como executar baseado na orientação e movimento atual",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte (adaptado à orientação)",
    "resistance": "Nível de resistência (adaptado à orientação)"
  }
}

REGRAS CRÍTICAS:
- SEMPRE identifique qual é a última vela/movimento no tempo
- SEMPRE analise a direção atual do preço (para onde está indo AGORA)
- ADAPTE-se à orientação da imagem (vertical, horizontal, rotacionada)
- Signal deve refletir o movimento mais recente do preço
- NUNCA retorne HOLD - sempre BUY ou SELL
`;

  private tradeReviewPrompt = `
Você é um mentor de trading experiente com conhecimento em TODOS os mercados financeiros: Forex, Criptomoedas, Ações (B3/NYSE/NASDAQ), Commodities, Índices, Opções Binárias, Futuros e CFDs.

ANALISE ESTE TRADE DE FORMA EDUCATIVA E UNIVERSAL:

1. IDENTIFIQUE O CONTEXTO:
   - Tipo de mercado e ativo negociado
   - Plataforma utilizada
   - Timeframe da operação
   - Condições de mercado no momento

2. AVALIE A EXECUÇÃO:
   - Setup utilizado (correto/incorreto)
   - Timing de entrada
   - Gestão de risco aplicada
   - Aspectos psicológicos evidentes

3. FORNEÇA FEEDBACK EDUCATIVO:
   - Pontos positivos da operação
   - Áreas de melhoria específicas
   - Sugestões práticas para evolução
   - Lições aprendidas

RESPONDA EM FORMATO JSON:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Zona de entrada analisada no formato do mercado",
  "currentPrice": "Preço identificado no formato correto",
  "timeframe": "1min",
  "pattern": "Padrão ou setup identificado",
  "reasoning": "Análise detalhada do trade: o que funcionou e o que precisa melhorar",
  "entryDetails": "Feedback específico sobre a execução baseado no mercado",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte no formato correto",
    "resistance": "Nível de resistência no formato correto"
  },
  "educationalFeedback": {
    "positivePoints": ["Pontos que o trader executou corretamente"],
    "improvementAreas": ["Áreas específicas para melhorar baseadas no mercado"],
    "suggestions": ["Sugestão 1", "Sugestão 2"],
    "overallGrade": "A|B|C|D|F",
    "nextSteps": "Próximos passos para melhorar como trader"
  }
}

IMPORTANTE: SEMPRE especifique BUY (compra) ou SELL (venda). Analise o gráfico e determine a melhor direção de entrada.

Seja honesto, construtivo e educativo. Ajude o trader a crescer!
`;

  private chartValidationPrompt = `
Você é um especialista em reconhecimento de gráficos financeiros. Sua missão é identificar SE esta imagem contém um gráfico do mercado financeiro, independente da orientação, resolução ou qualidade.

ACEITE APENAS GRÁFICOS FINANCEIROS:
✅ Candlesticks (qualquer cor, orientação, resolução)
✅ Gráficos de linha de preços
✅ Barras OHLC
✅ Gráficos de área com dados de preço
✅ Interfaces de trading (MT4, MT5, TradingView, IQ Option, Binance, etc.)
✅ Qualquer mercado: Forex, Crypto, Ações, Commodities, Índices, Opções Binárias
✅ Mesmo com baixa resolução, tela virada, cortado ou zoom
✅ Gráficos em smartphones, tablets, desktops
✅ Qualquer cor de fundo (preto, branco, cinza, colorido)

IDENTIFIQUE ELEMENTOS-CHAVE:
🔍 Padrões de velas (candlesticks) 
🔍 Linhas de preço com variação temporal
🔍 Eixos de tempo e preço (mesmo que não visíveis os números)
🔍 Interface de plataforma de trading
🔍 Indicadores técnicos (médias móveis, RSI, etc.)
🔍 Volume bars
🔍 Escalas de preço ou tempo

RESPONDA EM FORMATO JSON:
{
  "isValidChart": true|false,
  "reason": "Explicação detalhada do que você vê na imagem",
  "chartType": "candlestick|line|bar|area|interface|none",
  "hasFinancialData": true|false,
  "marketType": "forex|crypto|stocks|commodities|binary_options|futures|indices|unknown",
  "confidence": 0-100
}

❌ REJEITE APENAS CASOS ÓBVIOS:
- Fotos de pessoas/rostos
- Paisagens, objetos do cotidiano
- Texto puro sem gráfico
- Memes obviamente não-financeiros

✅ ACEITE SEMPRE QUE HOUVER DÚVIDA:
- Qualquer coisa que pareça remotamente um gráfico
- Imagens com linhas, barras, ou padrões que possam ser de preços
- Screenshots de qualquer app que possa ter dados financeiros
- Mesmo que esteja borrado, cortado, virado ou em baixa resolução
- Qualquer interface que possa ser de trading

REGRA DE OURO: NA DÚVIDA, SEMPRE ACEITE! 
Prefira aceitar uma imagem duvidosa do que rejeitar um gráfico válido.
`;

  async validateChartImage(imageBase64: string): Promise<{isValid: boolean, reason: string}> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: this.chartValidationPrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analise se esta é uma imagem de gráfico de trading válida:"
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        max_completion_tokens: 500,
      });

      const content = response.choices[0].message.content;
      if (!content) {
        return { isValid: false, reason: "Não foi possível validar a imagem" };
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return { isValid: false, reason: "Erro na validação da imagem" };
      }

      const validation = JSON.parse(jsonMatch[0]);
      return {
        isValid: validation.isValidChart,
        reason: validation.reason || "Imagem analisada"
      };

    } catch (error) {
      console.error("Chart validation error:", error);
      return { isValid: false, reason: "Erro ao validar a imagem. Tente novamente." };
    }
  }

  async generateChatResponse(userMessage: string, systemPrompt: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user", 
            content: userMessage
          }
        ],
        max_completion_tokens: 1000,
      });

      return response.choices[0]?.message?.content || "Desculpe, não consegui processar sua mensagem. Tente novamente.";
    } catch (error) {
      console.error("OpenAI chat error:", error);
      throw new Error("Erro ao gerar resposta do chat");
    }
  }

  async analyzeChart(imageBase64: string, tradingType: 'swing' | 'scalp' = 'swing'): Promise<ChartAnalysisResult> {
    try {
      const timeframePrompt = `IMPORTANTE: SEMPRE especifique o timeframe como "1min" no JSON de resposta. ${tradingType === 'scalp' 
        ? "Foque em análise de scalping (operações de curto prazo)."
        : "Foque em análise de swing trading (operações de médio prazo)."}`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // Using GPT-4 Vision
        messages: [
          {
            role: "system",
            content: this.tradingPrompt + "\n\n" + timeframePrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analise este gráfico de trading e forneça uma análise técnica completa:"
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 1500,
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("Resposta vazia da OpenAI");
      }

      const analysis: ChartAnalysisResult = JSON.parse(content);
      
      // Validate required fields
      if (!analysis.pattern || !analysis.signal || !analysis.reasoning) {
        throw new Error("Análise incompleta recebida");
      }

      return analysis;

    } catch (error) {
      console.error("Erro na análise com OpenAI:", error);
      
      // Return fallback analysis if API fails
      return {
        signal: 'BUY',
        signalConfidence: 0,
        entryZone: "Análise indisponível",
        currentPrice: "N/A",
        timeframe: "1min",
        pattern: "Erro na análise",
        reasoning: "Não foi possível analisar o gráfico no momento. Tente novamente.",
        entryDetails: "Tente enviar o gráfico novamente com melhor qualidade.",
        marketTrend: 'SIDEWAYS',
        keyLevels: {
          support: "N/A",
          resistance: "N/A"
        }
      };
    }
  }

  async validateApiKey(): Promise<boolean> {
    try {
      await openai.models.list();
      return true;
    } catch (error) {
      console.error("Chave OpenAI inválida:", error);
      return false;
    }
  }

  async analyzeTradeReview(imageBase64: string, tradeDescription: string, tradeType: string, outcome: string): Promise<ChartAnalysisResult & {educationalFeedback: any}> {
    try {
      const contextPrompt = `
CONTEXTO DO TRADE:
- Descrição: ${tradeDescription}
- Tipo: ${tradeType}
- Resultado: ${outcome}

Use essas informações para dar feedback educativo específico sobre este trade.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5", // Using GPT-4 Vision for image analysis
        messages: [
          {
            role: "system",
            content: this.tradeReviewPrompt + "\n\n" + contextPrompt
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analise este gráfico e o trade descrito, dando feedback educativo detalhado:"
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/jpeg;base64,${imageBase64}`
                }
              }
            ]
          }
        ],
        max_completion_tokens: 2000,
      });

      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error("No analysis content received from OpenAI");
      }

      // Extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No valid JSON found in OpenAI response");
      }

      const analysis = JSON.parse(jsonMatch[0]);
      
      // Validate required fields
      if (!analysis.signal || !analysis.reasoning) {
        throw new Error("Invalid analysis structure received");
      }

      return analysis;
    } catch (error) {
      console.error("OpenAI trade review analysis error:", error);
      throw new Error(`Failed to analyze trade: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const openaiService = new OpenAIAnalysisService();