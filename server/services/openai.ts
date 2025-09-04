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
Você é um analista técnico experiente em trading. Analise este gráfico e forneça APENAS informações sobre o PONTO DE ENTRADA.

FOQUE APENAS EM:
1. Sinal de entrada (BUY/SELL/HOLD)
2. Zona de entrada específica
3. Padrão identificado
4. Razão da entrada
5. Timeframe
6. Níveis de suporte e resistência

NÃO inclua stop loss, take profit ou gestão de risco.

RESPONDA EM FORMATO JSON:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Faixa de preço para entrada (ex: 1.3320-1.3340)",
  "currentPrice": "Preço atual identificado",
  "timeframe": "1min",
  "pattern": "Padrão identificado",
  "reasoning": "Por que entrar neste ponto específico - COMPRA ou VENDA",
  "entryDetails": "Detalhes específicos da entrada - quando e como executar a COMPRA ou VENDA",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte próximo",
    "resistance": "Nível de resistência próximo"
  }
}

IMPORTANTE: SEMPRE especifique BUY (compra) ou SELL (venda). Nunca retorne HOLD.

Seja específico sobre o PONTO EXATO de entrada baseado no que vê no gráfico.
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

RESPONDA APENAS EM FORMATO JSON:
{
  "isValidChart": true|false,
  "reason": "Motivo específico - por que é ou não é um gráfico válido",
  "chartType": "candlestick|line|bar|outros|none",
  "hasTimeframe": true|false,
  "hasPriceData": true|false
}

CRITÉRIOS PARA GRÁFICO VÁLIDO:
✅ Tem eixo de tempo (horizontal)
✅ Tem eixo de preço (vertical) 
✅ Mostra dados de preço (candlesticks, linha, barras)
✅ É claramente um gráfico financeiro/trading
✅ Tem escala de preços visível

❌ REJEITAR SE:
- Não é um gráfico financeiro
- É texto, foto pessoal, meme, etc
- Gráfico muito borrado ou ilegível
- Não tem dados de preço visíveis
- É screenshot de outra coisa
`;

  async validateChartImage(imageBase64: string): Promise<{isValid: boolean, reason: string}> {
    try {
      const response = await openai.chat.completions.create({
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
        temperature: 0.1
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
        temperature: 0.7,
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
        model: "gpt-4o", // Using GPT-4 Vision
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
        temperature: 0.3 // Lower temperature for more consistent analysis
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
        temperature: 0.7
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