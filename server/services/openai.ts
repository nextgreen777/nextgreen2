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
  "signal": "BUY|SELL|HOLD",
  "signalConfidence": 85,
  "entryZone": "Faixa de preço para entrada (ex: 1.3320-1.3340)",
  "currentPrice": "Preço atual identificado",
  "timeframe": "Timeframe do gráfico",
  "pattern": "Padrão identificado",
  "reasoning": "Por que entrar neste ponto específico",
  "entryDetails": "Detalhes específicos da entrada - quando e como executar",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nível de suporte próximo",
    "resistance": "Nível de resistência próximo"
  }
}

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
  "signal": "BUY|SELL|HOLD",
  "signalConfidence": 85,
  "entryZone": "Zona de entrada analisada",
  "currentPrice": "Preço identificado",
  "timeframe": "Timeframe do gráfico",
  "pattern": "Padrão identificado",
  "reasoning": "Análise detalhada do que foi feito certo e errado no trade",
  "entryDetails": "Feedback específico sobre a execução da entrada",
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

Seja honesto, construtivo e educativo. Ajude o trader a crescer!
`;

  async analyzeChart(imageBase64: string, tradingType: 'swing' | 'scalp' = 'swing'): Promise<ChartAnalysisResult> {
    try {
      const timeframePrompt = tradingType === 'scalp' 
        ? "Foque em análise de scalping (operações de curto prazo, timeframes de 1m-15m)."
        : "Foque em análise de swing trading (operações de médio prazo, timeframes de 1h-1d).";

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
        max_tokens: 1500,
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
        signal: 'HOLD',
        signalConfidence: 0,
        entryZone: "Análise indisponível",
        currentPrice: "N/A",
        timeframe: "Desconhecido",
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
        max_tokens: 2000,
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