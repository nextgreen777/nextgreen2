import OpenAI from "openai";
import { trackOpenAICall } from "../openai-tracker";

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
Você é um analista técnico experiente em trading. Analise este gráfico CUIDADOSAMENTE e forneça APENAS informações sobre o PONTO DE ENTRADA.

IMPORTANTE - TIPOS DE GRÁFICOS SUPORTADOS:
✅ Gráficos desktop (layout horizontal tradicional)
✅ Gráficos mobile (layout vertical, interface de celular)
✅ Gráficos de diferentes plataformas (MT4, MT5, brokers variados)
✅ Candlesticks, barras, linhas
✅ Diferentes resoluções e dimensões

INSTRUÇÕES DE ANÁLISE AVANÇADA:
1. OBSERVE ATENTAMENTE a direção dos preços nos candlesticks
2. IDENTIFIQUE se o preço está subindo (BUY) ou descendo (SELL)
3. ANALISE múltiplos timeframes e confluências técnicas
4. CONSIDERE padrões harmônicos, ondas de Elliott se visíveis
5. AVALIE momentum, volume e indicadores técnicos
6. IDENTIFIQUE zonas de suporte/resistência dinâmicas
7. ANALISE a psicologia de mercado e sentimento
8. CONSIDERE aspectos de gestão de risco profissional

FOQUE APENAS EM:
1. Sinal de entrada (BUY/SELL) baseado na DIREÇÃO REAL dos preços
2. Zona de entrada específica
3. Padrão identificado nos candlesticks
4. Razão da entrada baseada na análise técnica
5. Timeframe identificado
6. Níveis de suporte e resistência visíveis

RESPONDA EM FORMATO JSON EXPANDIDO E DETALHADO:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Faixa de preço específica para entrada (ex: 1.3320-1.3340)",
  "currentPrice": "Preço atual identificado no gráfico",
  "timeframe": "Timeframe identificado",
  "pattern": "Padrão específico identificado com detalhes",
  "reasoning": "Análise técnica MUITO DETALHADA de 3-4 parágrafos justificando o sinal com múltiplos indicadores e confluências",
  "entryDetails": "Detalhes completos da entrada - timing, confirmações necessárias, execução precisa",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte com justificativa técnica",
    "resistance": "Nível de resistência com justificativa técnica",
    "pivotPoint": "Ponto crítico de reversão se aplicável"
  },
  "riskManagement": {
    "stopLoss": "Nível exato de stop loss com distância em pips",
    "takeProfit": "Primeiro e segundo alvos com justificativas",
    "riskReward": "Proporção detalhada (ex: 1:2.8)",
    "positionSize": "Sugestão de tamanho baseado em 2% de risco"
  },
  "technicalAnalysis": {
    "movingAverages": "Análise completa das MAs e suas interações",
    "momentum": "RSI, MACD, Estocástico - condições e divergências",
    "volume": "Análise de volume e confirmação",
    "volatilidade": "Condições de volatilidade do mercado",
    "priceAction": "Análise detalhada da ação do preço"
  },
  "professionalInsights": {
    "marketStructure": "Análise da estrutura de mercado atual",
    "sessionAnalysis": "Considerações sobre sessão de trading",
    "tips": ["Dica profissional 1", "Dica profissional 2", "Dica profissional 3"],
    "risks": "Principais riscos e como mitiga-los",
    "alternativeScenario": "Cenário alternativo se setup falhar"
  },
  "executionPlan": {
    "entryConditions": "Condições específicas para entrada",
    "monitoringPoints": "Pontos chave para monitorar",
    "exitStrategy": "Estratégia completa de saída",
    "timeHorizon": "Horizonte temporal da operação"
  }
}

REGRAS CRÍTICAS:
- SEMPRE especifique BUY (compra) ou SELL (venda) baseado na DIREÇÃO REAL dos preços
- SE o preço está descendo/caindo = SELL
- SE o preço está subindo/subindo = BUY
- ANALISE cuidadosamente a sequência de candlesticks
- SEJA PRECISO na leitura da tendência atual
- NUNCA retorne HOLD

Analise com PRECISÃO a direção dos preços mostrada no gráfico.
`;

  private tradeReviewPrompt = `
Você é um mentor de trading experiente analisando o trade de um aluno. Analise este gráfico junto com a descrição do trade para dar feedback educativo detalhado.

FOQUE EM ANÁLISE EDUCATIVA:
1. O que o trader fez CERTO (pontos positivos)
2. O que o trader fez ERRADO (áreas de melhoria)  
3. Sugestões específicas para melhorar
4. Análise do timing e execução
5. Gestão de risco aplicada
6. Padrões identificados corretamente/incorretamente

RESPONDA EM FORMATO JSON:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Zona de entrada analisada",
  "currentPrice": "Preço identificado",
  "timeframe": "1min",
  "pattern": "Padrão identificado",
  "reasoning": "Análise detalhada do que foi feito certo e errado no trade - especifique se foi COMPRA ou VENDA",
  "entryDetails": "Feedback específico sobre a execução da entrada - COMPRA ou VENDA",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte",
    "resistance": "Nível de resistência"
  },
  "educationalFeedback": {
    "positivePoints": ["Ponto 1 que fez certo", "Ponto 2 que fez certo"],
    "improvementAreas": ["Área 1 para melhorar", "Área 2 para melhorar"],
    "suggestions": ["Sugestão 1", "Sugestão 2"],
    "overallGrade": "A|B|C|D|F",
    "nextSteps": "Próximos passos para melhorar como trader"
  }
}

IMPORTANTE: SEMPRE especifique BUY (compra) ou SELL (venda). Analise o gráfico e determine a melhor direção de entrada.

Seja honesto, construtivo e educativo. Ajude o trader a crescer!
`;

  private chartValidationPrompt = `
Você é um especialista em gráficos de trading. Analise esta imagem e determine se é um gráfico financeiro válido para análise de trading.

TIPOS DE GRÁFICOS ACEITOS:
✅ Gráficos desktop (layout horizontal tradicional)
✅ Gráficos mobile (layout vertical, interface de aplicativo)
✅ Screenshots de plataformas de trading (MT4, MT5, brokers)
✅ Gráficos de diferentes resoluções e dimensões
✅ Candlesticks, barras, linhas de preço
✅ Gráficos com interface de trading visível
✅ Gráficos com timeframes variados (1min, 5min, 1h, etc)

RESPONDA APENAS EM FORMATO JSON:
{
  "isValidChart": true|false,
  "reason": "Motivo específico - por que é ou não é um gráfico válido",
  "chartType": "candlestick|line|bar|mobile_chart|desktop_chart|none",
  "hasTimeframe": true|false,
  "hasPriceData": true|false
}

CRITÉRIOS PARA GRÁFICO VÁLIDO (FLEXÍVEL):
✅ Mostra dados de preço em qualquer formato (candlesticks, linha, barras)
✅ É claramente um gráfico financeiro/trading/forex/cripto
✅ Tem elementos de interface de trading visíveis
✅ Preços ou valores numéricos visíveis
✅ Layout de plataforma de trading reconhecível
✅ ACEITE gráficos mobile com layout vertical
✅ ACEITE diferentes resoluções e qualidades
✅ ACEITE gráficos com UI de diferentes brokers

❌ REJEITAR APENAS SE:
- Claramente não é relacionado a trading/finanças
- É texto puro, foto pessoal, meme não relacionado
- Imagem completamente ilegível ou corrompida
- Não contém nenhum dado de preço visível
- É algo totalmente não relacionado a mercados financeiros

SEJA FLEXÍVEL - Aceite a maioria dos gráficos de trading mesmo em formatos diferentes.
`;

  async validateChartImage(imageBase64: string, userId?: string): Promise<{isValid: boolean, reason: string}> {
    try {
      const response = await trackOpenAICall('chart_validation', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o",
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
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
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

  async generateChatResponse(userMessage: string, systemPrompt: string, userId?: string): Promise<string> {
    try {
      const response = await trackOpenAICall('chat_response', 'gpt-4', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4", // Using GPT-4 which is the most advanced model available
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
          max_tokens: 1000,
        });
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      return response.choices[0]?.message?.content || "Desculpe, não consegui processar sua mensagem. Tente novamente.";
    } catch (error) {
      console.error("OpenAI chat error:", error);
      throw new Error("Erro ao gerar resposta do chat");
    }
  }

  async analyzeChart(imageBase64: string, tradingType: 'swing' | 'scalp' = 'swing', userId?: string): Promise<ChartAnalysisResult> {
    try {
      const timeframePrompt = `IMPORTANTE: SEMPRE especifique o timeframe como "1min" no JSON de resposta. ${tradingType === 'scalp' 
        ? "Foque em análise de scalping (operações de curto prazo)."
        : "Foque em análise de swing trading (operações de médio prazo)."}`;

      const mobileAnalysisPrompt = `
INSTRUÇÕES ESPECÍFICAS PARA GRÁFICOS MOBILE:
- Se for um gráfico mobile (vertical), observe a sequência de candlesticks da esquerda para direita
- Identifique o movimento de preços nos últimos candlesticks visíveis
- Analise se há uma tendência de queda (SELL) ou subida (BUY) nos dados mais recentes
- Ignore elementos da interface mobile, foque apenas nos dados de preço
- Seja EXTRA cuidadoso na identificação da direção real dos preços
- Considere o contexto completo do movimento, não apenas um candlestick isolado
`;

      const response = await trackOpenAICall('chart_analysis', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o", // Using GPT-4 Vision for better image analysis
          messages: [
            {
              role: "system",
              content: this.tradingPrompt + "\n\n" + timeframePrompt + "\n\n" + mobileAnalysisPrompt
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Analise CUIDADOSAMENTE este gráfico de trading. Se for um gráfico mobile, preste atenção especial na direção dos candlesticks e na tendência atual dos preços. Forneça uma análise técnica PRECISA:"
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
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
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

  async analyzeTradeReview(imageBase64: string, tradeDescription: string, tradeType: string, outcome: string, userId?: string): Promise<ChartAnalysisResult & {educationalFeedback: any}> {
    try {
      const contextPrompt = `
CONTEXTO DO TRADE:
- Descrição: ${tradeDescription}
- Tipo: ${tradeType}
- Resultado: ${outcome}

Use essas informações para dar feedback educativo específico sobre este trade.`;

      const response = await trackOpenAICall('trade_review', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o", // Using GPT-4 Vision for image analysis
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
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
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