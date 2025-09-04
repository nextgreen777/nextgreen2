import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export interface ChartAnalysisResult {
  pattern: string;
  patternConfidence: number;
  signal: 'BUY' | 'SELL' | 'HOLD';
  signalConfidence: number;
  entryPrice?: string;
  stopLoss?: string;
  takeProfit?: string;
  timeframe: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  reasoning: string;
  technicalIndicators: {
    support?: string;
    resistance?: string;
    trend: 'BULLISH' | 'BEARISH' | 'SIDEWAYS';
    volume?: string;
  };
  marketConditions: string;
  recommendations: string[];
}

export class OpenAIAnalysisService {
  private tradingPrompt = `
Você é um analista técnico experiente especializado em swing trading e scalp trading. 
Analise esta imagem de gráfico financeiro e forneça uma análise técnica completa.

INSTRUÇÕES:
1. Identifique padrões gráficos (triângulos, bandeiras, suporte/resistência, etc.)
2. Determine o sinal de trading (BUY/SELL/HOLD)
3. Sugira pontos de entrada, stop loss e take profit
4. Avalie o nível de risco
5. Identifique tendência e condições de mercado
6. Forneça recomendações específicas

RESPONDA EM FORMATO JSON com esta estrutura exata:
{
  "pattern": "Nome do padrão identificado",
  "patternConfidence": 85,
  "signal": "BUY|SELL|HOLD",
  "signalConfidence": 80,
  "entryPrice": "Preço de entrada sugerido",
  "stopLoss": "Preço de stop loss",
  "takeProfit": "Preço de take profit",
  "timeframe": "Timeframe identificado",
  "riskLevel": "LOW|MEDIUM|HIGH",
  "reasoning": "Explicação detalhada da análise",
  "technicalIndicators": {
    "support": "Nível de suporte",
    "resistance": "Nível de resistência", 
    "trend": "BULLISH|BEARISH|SIDEWAYS",
    "volume": "Análise de volume"
  },
  "marketConditions": "Condições atuais do mercado",
  "recommendations": ["Recomendação 1", "Recomendação 2", "Recomendação 3"]
}

Seja preciso, específico e baseie-se apenas no que consegue ver no gráfico.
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
        pattern: "Erro na análise",
        patternConfidence: 0,
        signal: 'HOLD',
        signalConfidence: 0,
        timeframe: "Desconhecido",
        riskLevel: 'HIGH',
        reasoning: "Não foi possível analisar o gráfico no momento. Tente novamente.",
        technicalIndicators: {
          trend: 'SIDEWAYS'
        },
        marketConditions: "Análise indisponível",
        recommendations: ["Tente enviar o gráfico novamente", "Verifique se a imagem está clara"]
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
}

export const openaiService = new OpenAIAnalysisService();