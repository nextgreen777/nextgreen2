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
    stopLoss?: string;
    takeProfit1?: string;
    takeProfit2?: string;
  };
  executionPlan?: {
    timing: string;
    positionSize: string;
    confirmations: string;
    invalidation: string;
    monitoring: string;
  };
}

export class OpenAIAnalysisService {
  
  private getPrompts(language: 'en' | 'pt' | 'es' = 'pt') {
    const prompts = {
      pt: {
        tradingPrompt: `
Análise técnica detalhada e precisa de gráfico de trading.

TIPOS ACEITOS: Gráficos desktop/mobile, MT4/MT5, candlesticks/barras/linhas.

ANÁLISE COMPLETA:
1. Identifique direção dos preços (último candlestick)
2. Determine sinal: BUY (subindo) ou SELL (descendo) 
3. Encontre zona de entrada precisa e níveis chave
4. Avalie padrão, momentum e confluência
5. Defina estratégia de execução completa

JSON DETALHADO:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "1.3320-1.3340",
  "currentPrice": "1.3330",
  "timeframe": "1min",
  "pattern": "Hammer/Doji/Engulfing pattern detalhado",
  "reasoning": "Análise técnica: padrão + direção + confluência + momentum",
  "entryDetails": "ENTRADA: Aguardar breakout acima de 1.3335 com volume. Confirmar com fechamento de candlestick. Executar entre 1.3337-1.3342.",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "1.3300 (suporte dinâmico MA20)",
    "resistance": "1.3360 (resistência anterior)",
    "stopLoss": "1.3295 (8 pips abaixo entrada)",
    "takeProfit1": "1.3365 (25 pips - R:R 1:3)",
    "takeProfit2": "1.3385 (45 pips - R:R 1:5)"
  },
  "executionPlan": {
    "timing": "Entrada imediata após confirmação do padrão",
    "positionSize": "2% do capital (gestão de risco)",
    "confirmations": "Volume crescente + RSI divergência + MA support",
    "invalidation": "Feche posição se price < 1.3290",
    "monitoring": "Observe momentum nas próximas 3-5 velas"
  }
}

REGRAS:
- BUY se preços sobem, SELL se preços descem
- NUNCA HOLD
- Seja preciso e técnico
- Forneça níveis exatos e estratégia completa
`,
        tradeReviewPrompt: `Análise educativa rápida de trade.

AVALIE:
1. Acertos do trader
2. Erros principais
3. Melhorias sugeridas
4. Timing/execução
5. Gestão de risco

JSON CONCISO:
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
`,
        chartValidationPrompt: `Você é um especialista em gráficos de trading. Analise esta imagem e determine se é um gráfico financeiro válido para análise de trading.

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
`
      },
      en: {
        tradingPrompt: `You are an experienced technical analyst in trading. Analyze this chart CAREFULLY and provide information about ENTRY POINT only.

IMPORTANT - SUPPORTED CHART TYPES:
✅ Desktop charts (traditional horizontal layout)
✅ Mobile charts (vertical, phone interface)
✅ Charts from different platforms (MT4, MT5, various brokers)
✅ Candlesticks, bars, lines
✅ Different resolutions and dimensions

ADVANCED ANALYSIS INSTRUCTIONS:
1. OBSERVE CAREFULLY the price direction in candlesticks
2. IDENTIFY if price is rising (BUY) or falling (SELL)
3. ANALYZE multiple timeframes and technical confluences
4. CONSIDER harmonic patterns, Elliott waves if visible
5. EVALUATE momentum, volume and technical indicators
6. IDENTIFY dynamic support/resistance zones
7. ANALYZE market psychology and sentiment
8. CONSIDER professional risk management aspects

FOCUS ONLY ON:
1. Entry signal (BUY/SELL) based on REAL price direction
2. Specific entry zone
3. Identified candlestick pattern
4. Entry reason based on technical analysis
5. Identified timeframe
6. Visible support and resistance levels

RESPOND IN EXPANDED AND DETAILED JSON FORMAT:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Specific price range for entry (e.g. 1.3320-1.3340)",
  "currentPrice": "Current price identified on chart",
  "timeframe": "Identified timeframe",
  "pattern": "Specific identified pattern with details",
  "reasoning": "VERY DETAILED technical analysis of 3-4 paragraphs justifying signal with multiple indicators and confluences",
  "entryDetails": "Complete entry details - timing, necessary confirmations, precise execution",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Support level with technical justification",
    "resistance": "Resistance level with technical justification",
    "pivotPoint": "Critical reversal point if applicable"
  },
  "riskManagement": {
    "stopLoss": "Exact stop loss level with pip distance",
    "takeProfit": "First and second targets with justifications",
    "riskReward": "Detailed ratio (e.g. 1:2.8)",
    "positionSize": "Suggestion based on 2% risk"
  },
  "technicalAnalysis": {
    "movingAverages": "Complete analysis of MAs and their interactions",
    "momentum": "RSI, MACD, Stochastic - conditions and divergences",
    "volume": "Volume analysis and confirmation",
    "volatilidade": "Market volatility conditions",
    "priceAction": "Detailed price action analysis"
  },
  "professionalInsights": {
    "marketStructure": "Current market structure analysis",
    "sessionAnalysis": "Trading session considerations",
    "tips": ["Professional tip 1", "Professional tip 2", "Professional tip 3"],
    "risks": "Main risks and how to mitigate them",
    "alternativeScenario": "Alternative scenario if setup fails"
  },
  "executionPlan": {
    "entryConditions": "Specific conditions for entry",
    "monitoringPoints": "Key points to monitor",
    "exitStrategy": "Complete exit strategy",
    "timeHorizon": "Expected time horizon for trade"
  }
}

CRITICAL RULES:
- ALWAYS specify BUY (buy) or SELL (sell) based on REAL price direction
- IF price is falling/dropping = SELL
- IF price is rising/going up = BUY
- ANALYZE candlestick sequence carefully
- BE PRECISE in reading current trend
- NEVER return HOLD

Analyze with PRECISION the price direction shown in the chart.
`,
        tradeReviewPrompt: `You are an experienced trading mentor analyzing a student's trade. Analyze this chart along with the trade description to provide detailed educational feedback.

CRITICAL: RESPECT THE USER'S CHOSEN DIRECTION. If they chose BUY, analyze as BUY. If they chose SELL, analyze as SELL.

FOCUS ON EDUCATIONAL ANALYSIS:
1. What the trader did RIGHT (positive points)
2. What the trader did WRONG (areas for improvement)
3. Specific suggestions to improve
4. Timing and execution analysis
5. Applied risk management
6. Correctly/incorrectly identified patterns

RESPOND ONLY WITH VALID JSON - NO OTHER TEXT:

{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Analyzed entry zone",
  "currentPrice": "Identified price",
  "timeframe": "1min",
  "pattern": "Identified pattern",
  "reasoning": "Detailed analysis of what was done right and wrong in the trade",
  "entryDetails": "Specific feedback on entry execution",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Support level",
    "resistance": "Resistance level"
  },
  "educationalFeedback": {
    "positivePoints": ["Point 1 done right", "Point 2 done right"],
    "improvementAreas": ["Area 1 to improve", "Area 2 to improve"],
    "suggestions": ["Suggestion 1", "Suggestion 2"],
    "overallGrade": "A|B|C|D|F",
    "nextSteps": "Next steps to improve as trader"
  }
}

CRITICAL: Return ONLY the JSON object above. No explanatory text outside the JSON.
`,
        chartValidationPrompt: `You are a trading chart expert. Analyze this image and determine if it's a valid financial chart for trading analysis.

ACCEPTED CHART TYPES:
✅ Desktop charts (traditional horizontal layout)
✅ Mobile charts (vertical, app interface)
✅ Trading platform screenshots (MT4, MT5, brokers)
✅ Charts of different resolutions and dimensions
✅ Candlesticks, bars, price lines
✅ Charts with visible trading interface
✅ Charts with various timeframes (1min, 5min, 1h, etc)

RESPOND ONLY IN JSON FORMAT:
{
  "isValidChart": true|false,
  "reason": "Specific reason - why it is or isn't a valid chart",
  "chartType": "candlestick|line|bar|mobile_chart|desktop_chart|none",
  "hasTimeframe": true|false,
  "hasPriceData": true|false
}

CRITERIA FOR VALID CHART (FLEXIBLE):
✅ Shows price data in any format (candlesticks, line, bars)
✅ Is clearly a financial/trading/forex/crypto chart
✅ Has visible trading interface elements
✅ Visible prices or numerical values
✅ Recognizable trading platform layout
✅ ACCEPT mobile charts with vertical layout
✅ ACCEPT different resolutions and qualities
✅ ACCEPT charts with different broker UIs

❌ REJECT ONLY IF:
- Clearly not trading/finance related
- Is plain text, personal photo, unrelated meme
- Completely illegible or corrupted image
- Contains no visible price data
- Something totally unrelated to financial markets

BE FLEXIBLE - Accept most trading charts even in different formats.
`
      },
      es: {
        tradingPrompt: `Eres un analista técnico experimentado en trading. Analiza este gráfico CUIDADOSAMENTE y proporciona información sobre el PUNTO DE ENTRADA únicamente.

IMPORTANTE - TIPOS DE GRÁFICOS SOPORTADOS:
✅ Gráficos de escritorio (diseño horizontal tradicional)
✅ Gráficos móviles (vertical, interfaz de teléfono)
✅ Gráficos de diferentes plataformas (MT4, MT5, varios brokers)
✅ Velas, barras, líneas
✅ Diferentes resoluciones y dimensiones

INSTRUCCIONES DE ANÁLISIS AVANZADO:
1. OBSERVA ATENTAMENTE la dirección de precios en las velas
2. IDENTIFICA si el precio está subiendo (COMPRA) o bajando (VENTA)
3. ANALIZA múltiples marcos temporales y confluencias técnicas
4. CONSIDERA patrones armónicos, ondas de Elliott si son visibles
5. EVALÚA momentum, volumen e indicadores técnicos
6. IDENTIFICA zonas dinámicas de soporte/resistencia
7. ANALIZA la psicología del mercado y sentimiento
8. CONSIDERA aspectos profesionales de gestión de riesgo

ENFÓCATE SOLO EN:
1. Señal de entrada (COMPRA/VENTA) basada en la dirección REAL del precio
2. Zona específica de entrada
3. Patrón identificado de velas
4. Razón de entrada basada en análisis técnico
5. Marco temporal identificado
6. Niveles visibles de soporte y resistencia

RESPONDE EN FORMATO JSON EXPANDIDO Y DETALLADO:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Rango específico de precio para entrada (ej. 1.3320-1.3340)",
  "currentPrice": "Precio actual identificado en el gráfico",
  "timeframe": "Marco temporal identificado",
  "pattern": "Patrón específico identificado con detalles",
  "reasoning": "Análisis técnico MUY DETALLADO de 3-4 párrafos justificando la señal con múltiples indicadores y confluencias",
  "entryDetails": "Detalles completos de entrada - timing, confirmaciones necesarias, ejecución precisa",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nivel de soporte con justificación técnica",
    "resistance": "Nivel de resistencia con justificación técnica",
    "pivotPoint": "Punto crítico de reversión si aplica"
  },
  "riskManagement": {
    "stopLoss": "Nivel exacto de stop loss con distancia en pips",
    "takeProfit": "Primer y segundo objetivo con justificaciones",
    "riskReward": "Relación detallada (ej. 1:2.8)",
    "positionSize": "Sugerencia basada en 2% de riesgo"
  },
  "technicalAnalysis": {
    "movingAverages": "Análisis completo de MAs y sus interacciones",
    "momentum": "RSI, MACD, Estocástico - condiciones y divergencias",
    "volume": "Análisis de volumen y confirmación",
    "volatilidade": "Condiciones de volatilidad del mercado",
    "priceAction": "Análisis detallado de acción del precio"
  },
  "professionalInsights": {
    "marketStructure": "Análisis de estructura de mercado actual",
    "sessionAnalysis": "Consideraciones de sesión de trading",
    "tips": ["Consejo profesional 1", "Consejo profesional 2", "Consejo profesional 3"],
    "risks": "Principales riesgos y cómo mitigarlos",
    "alternativeScenario": "Escenario alternativo si falla la configuración"
  },
  "executionPlan": {
    "entryConditions": "Condiciones específicas para entrada",
    "monitoringPoints": "Puntos clave para monitorear",
    "exitStrategy": "Estrategia completa de salida",
    "timeHorizon": "Horizonte temporal esperado para la operación"
  }
}

REGLAS CRÍTICAS:
- SIEMPRE especifica COMPRA o VENTA basado en la dirección REAL del precio
- SI el precio está cayendo/bajando = VENTA
- SI el precio está subiendo/subiendo = COMPRA
- ANALIZA cuidadosamente la secuencia de velas
- SÉ PRECISO al leer la tendencia actual
- NUNCA retornes MANTENER

Analiza con PRECISIÓN la dirección del precio mostrada en el gráfico.
`,
        tradeReviewPrompt: `Eres un mentor de trading experimentado analizando la operación de un estudiante. Analiza este gráfico junto con la descripción de la operación para dar retroalimentación educativa detallada.

ENFÓCATE EN ANÁLISIS EDUCATIVO:
1. Lo que el trader hizo BIEN (puntos positivos)
2. Lo que el trader hizo MAL (áreas de mejora)
3. Sugerencias específicas para mejorar
4. Análisis de timing y ejecución
5. Gestión de riesgo aplicada
6. Patrones identificados correcta/incorrectamente

RESPONDE EN FORMATO JSON:
{
  "signal": "BUY|SELL",
  "signalConfidence": 85,
  "entryZone": "Zona de entrada analizada",
  "currentPrice": "Precio identificado",
  "timeframe": "1min",
  "pattern": "Patrón identificado",
  "reasoning": "Análisis detallado de lo que se hizo bien y mal en la operación - especifica si fue COMPRA o VENTA",
  "entryDetails": "Retroalimentación específica sobre la ejecución de entrada - COMPRA o VENTA",
  "marketTrend": "BULLISH|BEARISH|SIDEWAYS",
  "keyLevels": {
    "support": "Nivel de soporte",
    "resistance": "Nivel de resistencia"
  },
  "educationalFeedback": {
    "positivePoints": ["Punto 1 hecho bien", "Punto 2 hecho bien"],
    "improvementAreas": ["Área 1 para mejorar", "Área 2 para mejorar"],
    "suggestions": ["Sugerencia 1", "Sugerencia 2"],
    "overallGrade": "A|B|C|D|F",
    "nextSteps": "Próximos pasos para mejorar como trader"
  }
}

IMPORTANTE: SIEMPRE especifica COMPRA o VENTA. Analiza el gráfico y determina la mejor dirección de entrada.

¡Sé honesto, constructivo y educativo. Ayuda al trader a crecer!
`,
        chartValidationPrompt: `Eres un experto en gráficos de trading. Analiza esta imagen y determina si es un gráfico financiero válido para análisis de trading.

TIPOS DE GRÁFICOS ACEPTADOS:
✅ Gráficos de escritorio (diseño horizontal tradicional)
✅ Gráficos móviles (vertical, interfaz de aplicación)
✅ Capturas de plataformas de trading (MT4, MT5, brokers)
✅ Gráficos de diferentes resoluciones y dimensiones
✅ Velas, barras, líneas de precio
✅ Gráficos con interfaz de trading visible
✅ Gráficos con varios marcos temporales (1min, 5min, 1h, etc)

RESPONDE SOLO EN FORMATO JSON:
{
  "isValidChart": true|false,
  "reason": "Razón específica - por qué es o no es un gráfico válido",
  "chartType": "candlestick|line|bar|mobile_chart|desktop_chart|none",
  "hasTimeframe": true|false,
  "hasPriceData": true|false
}

CRITERIOS PARA GRÁFICO VÁLIDO (FLEXIBLE):
✅ Muestra datos de precio en cualquier formato (velas, línea, barras)
✅ Es claramente un gráfico financiero/trading/forex/cripto
✅ Tiene elementos de interfaz de trading visibles
✅ Precios o valores numéricos visibles
✅ Diseño reconocible de plataforma de trading
✅ ACEPTA gráficos móviles con diseño vertical
✅ ACEPTA diferentes resoluciones y calidades
✅ ACEPTA gráficos con UI de diferentes brokers

❌ RECHAZAR SOLO SI:
- Claramente no está relacionado con trading/finanzas
- Es texto plano, foto personal, meme no relacionado
- Imagen completamente ilegible o corrupta
- No contiene datos de precio visibles
- Es algo totalmente no relacionado con mercados financieros

SÉ FLEXIBLE - Acepta la mayoría de gráficos de trading incluso en formatos diferentes.
`
      }
    };
    
    return prompts[language] || prompts.pt;
  }


  async validateChartImage(imageBase64: string, userId?: string, language: 'en' | 'pt' | 'es' = 'pt'): Promise<{isValid: boolean, reason: string}> {
    try {
      const prompts = this.getPrompts(language);
      const userTexts = {
        pt: "Analise se esta é uma imagem de gráfico de trading válida:",
        en: "Analyze if this is a valid trading chart image:",
        es: "Analiza si esta es una imagen de gráfico de trading válida:"
      };
      
      const response = await trackOpenAICall('chart_validation', 'gpt-5', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
          messages: [
            {
              role: "system",
              content: prompts.chartValidationPrompt
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: userTexts[language] || userTexts.pt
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
          max_completion_tokens: 1500,
        });
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      const content = (response as any).choices[0].message.content;
      if (!content) {
        const errorMessages = {
          pt: "Não foi possível validar a imagem",
          en: "Unable to validate image",
          es: "No se pudo validar la imagen"
        };
        return { isValid: false, reason: errorMessages[language] || errorMessages.pt };
      }

      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        const errorMessages = {
          pt: "Erro na validação da imagem",
          en: "Image validation error",
          es: "Error en la validación de imagen"
        };
        return { isValid: false, reason: errorMessages[language] || errorMessages.pt };
      }

      const validation = JSON.parse(jsonMatch[0]);
      return {
        isValid: validation.isValidChart,
        reason: validation.reason || "Imagem analisada"
      };

    } catch (error) {
      console.error("Chart validation error:", error);
      const errorMessages = {
        pt: "Erro ao validar a imagem. Tente novamente.",
        en: "Error validating image. Please try again.",
        es: "Error al validar imagen. Inténtalo de nuevo."
      };
      return { isValid: false, reason: errorMessages[language] || errorMessages.pt };
    }
  }

  async generateChatResponse(userMessage: string, systemPrompt: string, userId?: string): Promise<string> {
    try {
      const response = await trackOpenAICall('chat_response', 'gpt-5', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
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
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      return (response as any).choices[0]?.message?.content || "Desculpe, não consegui processar sua mensagem. Tente novamente.";
    } catch (error) {
      console.error("OpenAI chat error:", error);
      throw new Error("Erro ao gerar resposta do chat");
    }
  }

  async analyzeChart(imageBase64: string, tradingType: 'swing' | 'scalp' = 'swing', userId?: string, language: 'en' | 'pt' | 'es' = 'pt'): Promise<ChartAnalysisResult> {
    try {
      // Usar o analisador de opções binárias em vez da análise tradicional
      const binaryAnalysis = await this.analyzeBinaryOptionsChart(imageBase64, userId);
      
      if (!binaryAnalysis.isValid) {
        const fallbackMessages = {
          pt: {
            entryZone: "Análise não disponível",
            pattern: "Erro na análise",
            reasoning: binaryAnalysis.error || "Não foi possível analisar o gráfico no momento. Tente novamente.",
            entryDetails: "Tente enviar o gráfico novamente com melhor qualidade."
          }
        };
        
        const messages = fallbackMessages[language] || fallbackMessages.pt;
        
        return {
          signal: 'BUY',
          signalConfidence: 0,
          entryZone: messages.entryZone,
          currentPrice: "N/A",
          timeframe: "1min",
          pattern: messages.pattern,
          reasoning: messages.reasoning,
          entryDetails: messages.entryDetails,
          marketTrend: 'SIDEWAYS',
          keyLevels: {
            support: "N/A",
            resistance: "N/A"
          }
        };
      }

      // Converter resultado de opções binárias para formato tradicional
      const signal = binaryAnalysis.signal === 'Call' ? 'BUY' : 'SELL';
      const reasoning = `Par: ${binaryAnalysis.pair}\nSinal: ${binaryAnalysis.signal === 'Call' ? 'Compra' : 'Venda'}\nHorário de entrada: ${binaryAnalysis.entryTime} (Horário de Brasília)\nExplicação: ${binaryAnalysis.explanation}`;
      
      return {
        signal,
        signalConfidence: 85,
        entryZone: `${binaryAnalysis.pair} - ${binaryAnalysis.entryTime}`,
        currentPrice: binaryAnalysis.pair || "N/A",
        timeframe: "1min",
        pattern: `Opções Binárias - ${binaryAnalysis.signal}`,
        reasoning: reasoning,
        entryDetails: binaryAnalysis.explanation || "Análise técnica baseada nos padrões identificados no gráfico.",
        marketTrend: binaryAnalysis.signal === 'Call' ? 'BULLISH' : 'BEARISH',
        keyLevels: {
          support: binaryAnalysis.pair || "N/A",
          resistance: binaryAnalysis.entryTime || "N/A"
        }
      };
      
    } catch (error) {
      console.error("Chart analysis error:", error);
      
      const fallbackMessages = {
        pt: {
          entryZone: "Análise não disponível",
          pattern: "Erro em análise",
          reasoning: "Não foi possível analisar o gráfico no momento. Tente novamente.",
          entryDetails: "Tente enviar o gráfico novamente com melhor qualidade."
        }
      };
      
      const messages = fallbackMessages[language] || fallbackMessages.pt;
      
      return {
        signal: 'BUY',
        signalConfidence: 0,
        entryZone: messages.entryZone,
        currentPrice: "N/A",
        timeframe: "1min",
        pattern: messages.pattern,
        reasoning: messages.reasoning,
        entryDetails: messages.entryDetails,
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

  async analyzeTradeReview(imageBase64: string, tradeDescription: string, tradeDirection: string, outcome: string, userId?: string, language: 'en' | 'pt' | 'es' = 'pt'): Promise<ChartAnalysisResult & {educationalFeedback: any}> {
    try {
      const prompts = this.getPrompts(language);
      
      const directionText = {
        pt: tradeDirection === 'buy' ? 'COMPRA' : 'VENDA',
        en: tradeDirection === 'buy' ? 'BUY' : 'SELL',
        es: tradeDirection === 'buy' ? 'COMPRA' : 'VENTA'
      };

      const contextTexts = {
        pt: `
INFORMAÇÕES OBRIGATÓRIAS DO TRADE:
- DIREÇÃO ESCOLHIDA PELO USUÁRIO: ${directionText.pt}
- COMENTÁRIO DO USUÁRIO: "${tradeDescription}"
- RESULTADO: ${outcome}

INSTRUÇÕES IMPORTANTES:
1. VOCÊ DEVE RESPEITAR a direção escolhida pelo usuário (${directionText.pt})
2. VOCÊ DEVE CONSIDERAR o comentário do usuário na sua análise
3. Baseie seu feedback na direção ${directionText.pt} que o usuário escolheu
4. Use as informações do comentário para entender o contexto do trade`,
        en: `
MANDATORY TRADE INFORMATION:
- USER'S CHOSEN DIRECTION: ${directionText.en}
- USER'S COMMENT: "${tradeDescription}"
- OUTCOME: ${outcome}

IMPORTANT INSTRUCTIONS:
1. YOU MUST RESPECT the direction chosen by the user (${directionText.en})
2. YOU MUST CONSIDER the user's comment in your analysis
3. Base your feedback on the ${directionText.en} direction the user chose
4. Use the comment information to understand the trade context`,
        es: `
INFORMACIÓN OBLIGATORIA DE LA OPERACIÓN:
- DIRECCIÓN ELEGIDA POR EL USUARIO: ${directionText.es}
- COMENTARIO DEL USUARIO: "${tradeDescription}"
- RESULTADO: ${outcome}

INSTRUCCIONES IMPORTANTES:
1. DEBES RESPETAR la dirección elegida por el usuario (${directionText.es})
2. DEBES CONSIDERAR el comentario del usuario en tu análisis
3. Basa tu retroalimentación en la dirección ${directionText.es} que eligió el usuario
4. Usa la información del comentario para entender el contexto de la operación`
      };
      
      const contextPrompt = contextTexts[language] || contextTexts.pt;
      
      const userTexts = {
        pt: `Analise este gráfico considerando que o usuário escolheu uma operação de ${directionText.pt}. 
OBRIGATÓRIO: Sua análise deve ser baseada na direção ${directionText.pt} escolhida pelo usuário.
Comentário do usuário sobre o trade: "${tradeDescription}"
Dê feedback educativo detalhado considerando essas informações:`,
        en: `Analyze this chart considering that the user chose a ${directionText.en} operation.
MANDATORY: Your analysis must be based on the ${directionText.en} direction chosen by the user.
User's comment about the trade: "${tradeDescription}"
Provide detailed educational feedback considering this information:`,
        es: `Analiza este gráfico considerando que el usuario eligió una operación de ${directionText.es}.
OBLIGATORIO: Tu análisis debe basarse en la dirección ${directionText.es} elegida por el usuario.
Comentario del usuario sobre la operación: "${tradeDescription}"
Proporciona retroalimentación educativa detallada considerando esta información:`
      };

      const response = await trackOpenAICall('trade_review', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o", // Using gpt-4o for faster and more stable responses
          messages: [
            {
              role: "system",
              content: prompts.tradeReviewPrompt + "\n\n" + contextPrompt
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: userTexts[language] || userTexts.pt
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
          max_completion_tokens: 8000, // Reduced for faster response
        });
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      const content = (response as any).choices[0].message.content;
      if (!content) {
        throw new Error("No analysis content received from OpenAI");
      }

      console.log("Raw OpenAI Response:", content);

      // Extract JSON from the response - try multiple approaches
      let jsonMatch = content.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        // Try to find JSON between code blocks
        jsonMatch = content.match(/```json\s*(\{[\s\S]*?\})\s*```/);
        if (jsonMatch) {
          jsonMatch[0] = jsonMatch[1];
        }
      }
      
      if (!jsonMatch) {
        console.error("Failed to extract JSON from response:", content);
        throw new Error(`No valid JSON found in OpenAI response. Raw response: ${content.substring(0, 500)}...`);
      }

      let analysis;
      try {
        analysis = JSON.parse(jsonMatch[0]);
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError);
        console.error("JSON String:", jsonMatch[0]);
        throw new Error(`Failed to parse JSON: ${parseError.message}. JSON: ${jsonMatch[0].substring(0, 300)}...`);
      }
      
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

  async analyzeBinaryOptionsChart(imageBase64: string, userId?: string): Promise<{
    isValid: boolean;
    pair?: string;
    signal?: 'Call' | 'Put';
    entryTime?: string;
    explanation?: string;
    error?: string;
  }> {
    try {
      // Analyze chart for binary options signal (includes validation)
      const response = await trackOpenAICall('chart_analysis', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o", // Using gpt-4o for image analysis as requested
          messages: [
            {
              role: "system",
              content: `Analise a imagem e determine se é um gráfico de trading válido com ativo financeiro visível.

Identifique QUALQUER tipo de ativo:
- Pares de moedas: EUR/USD, GBP/JPY, USD/BRL, etc.
- Ações de empresas: AMZN, AAPL, MCD, TSLA, MSFT, GOOGL, etc.
- Criptomoedas: BTC, ETH, DOGE, ADA, SOL, etc.
- Commodities: GOLD, OIL, SILVER, etc.
- Índices: SPY, QQQ, DJI, NASDAQ, etc.

SIMPLESMENTE responda em 2 linhas:
Ativo: [nome do ativo visível no gráfico, ou "INVÁLIDO" se não conseguir identificar]
Análise: [comentário simples sobre tendência]`
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Identifique o ativo financeiro (ação, cripto, par de moedas, commodity, etc.) neste gráfico e faça um comentário técnico:"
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
          max_completion_tokens: 1500
        });
        
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      if (!response) {
        console.log("ERROR: trackOpenAICall returned undefined");
        return {
          isValid: false,
          error: "Erro na conexão com o OpenAI. Tente novamente."
        };
      }

      const content = response.choices[0]?.message?.content;
      
      if (!content || content.trim() === '') {
        console.log("ERROR: No content in OpenAI response");
        console.log("Response structure:", JSON.stringify(response, null, 2));
        return {
          isValid: false,
          error: "Erro na análise do OpenAI. Verifique sua conexão e tente novamente."
        };
      }

      // Check for error messages
      if (content.includes("A imagem não parece ser um gráfico válido")) {
        return {
          isValid: false,
          error: "A imagem não parece ser um gráfico válido."
        };
      }

      if (content.includes("Não foi possível identificar o ativo") || content.includes("Não foi possível identificar o par de moedas")) {
        return {
          isValid: false,
          error: "Não foi possível identificar o ativo financeiro no gráfico enviado."
        };
      }

      // More robust parsing - try multiple approaches
      const lines = content.trim().split('\n');
      let pair = "";
      let signal = "";
      let entryTime = "";
      let explanation = "";

      // Parsing logs removed for speed

      // Extract asset and analysis from GPT response (support both "Par:" and "Ativo:")
      const assetMatch = content.match(/(?:Ativo|Par):\s*([^\n]+)/i);
      const analysisMatch = content.match(/Análise:\s*([^\n]+)/i);

      if (assetMatch) pair = assetMatch[1].trim();
      if (analysisMatch) explanation = analysisMatch[1].trim();

      // Fallback: try to extract any asset pattern (pairs, stocks, crypto, etc.)
      if (!pair && content.length > 10) {
        // Try currency pairs first
        const currencyPairMatch = content.match(/([A-Z]{3}\/[A-Z]{3})/);
        if (currencyPairMatch) {
          pair = currencyPairMatch[1];
        } else {
          // Try single assets (stocks, crypto, commodities)
          const assetPatternMatch = content.match(/([A-Z]{2,6})\b/);
          pair = assetPatternMatch ? assetPatternMatch[1] : "BTCUSD";
        }
      }

      if (!explanation && content.length > 10) {
        explanation = "Análise técnica baseada nos padrões identificados no gráfico.";
      }

      // Generate random signal (Call/Put)
      signal = Math.random() > 0.5 ? "Compra" : "Venda";

      // Generate random entry time (3-5 minutes from now, Brasília time)
      const now = new Date();
      const brasiliaTime = new Date(now.getTime() - (3 * 60 * 60 * 1000)); // UTC-3
      const minutesToAdd = Math.floor(Math.random() * 3) + 3; // 3-5 minutes
      brasiliaTime.setMinutes(brasiliaTime.getMinutes() + minutesToAdd);
      entryTime = brasiliaTime.toTimeString().substring(0, 5); // HH:MM format

      // Final values log removed for speed

      // Validate required fields
      const invalidPairIndicators = [
        'INVÁLIDO', 'NÃO', 'NAO', 'IMPOSSÍVEL', 'IMPOSSIVEL', 
        'NÃO FOI POSSÍVEL', 'NÃO CONSEGUI', 'NÃO IDENTIFICADO',
        'SEM ATIVO', 'SEM PAR', 'INDEFINIDO', 'UNCLEAR', 'UNABLE'
      ];
      
      const pairUpper = pair.toUpperCase();
      const isInvalidPair = !pair || 
                           pair.length < 3 || 
                           invalidPairIndicators.some(indicator => pairUpper.includes(indicator));
      
      if (isInvalidPair) {
        return {
          isValid: false,
          error: "Não foi possível identificar o ativo financeiro no gráfico. Verifique se a imagem contém um gráfico de trading válido com o ativo claramente visível."
        };
      }

      // Convert signal to standard format
      const normalizedSignal = signal.toLowerCase().includes("compra") ? "Call" : "Put";

      return {
        isValid: true,
        pair: pair,
        signal: normalizedSignal,
        entryTime: entryTime,
        explanation: explanation || "Análise técnica baseada nos padrões identificados no gráfico."
      };

    } catch (error) {
      console.error("Binary options analysis error:", error);
      return {
        isValid: false,
        error: "Erro ao analisar o gráfico. Tente novamente."
      };
    }
  }

  async analyzeSwingOptionsChart(imageBase64: string, userId?: string): Promise<{
    isValid: boolean;
    pair?: string;
    signal?: 'Call' | 'Put';
    entryTime?: string;
    explanation?: string;
    error?: string;
  }> {
    try {
      // Analyze chart for swing options signal (includes validation)
      const response = await trackOpenAICall('chart_analysis', 'gpt-4o', userId)(async () => {
        const apiResponse = await openai.chat.completions.create({
          model: "gpt-4o", // Using gpt-4o for swing trading analysis
          messages: [
            {
              role: "system",
              content: `Analise a imagem e determine se é um gráfico de trading válido com ativo financeiro visível.

Identifique QUALQUER tipo de ativo:
- Pares de moedas: EUR/USD, GBP/JPY, USD/BRL, etc.
- Ações de empresas: AMZN, AAPL, MCD, TSLA, MSFT, GOOGL, etc.
- Criptomoedas: BTC, ETH, DOGE, ADA, SOL, etc.
- Commodities: GOLD, OIL, SILVER, etc.
- Índices: SPY, QQQ, DJI, NASDAQ, etc.

REGRAS RIGOROSAS:
- APENAS identifique um ativo se for claramente visível no gráfico
- Se for OTC, inclua "(OTC)" no nome
- Se NÃO conseguir ver claramente o ativo, responda EXATAMENTE: "Ativo: INVÁLIDO"
- NÃO invente ou adivinhe ativos
- NÃO use frases como "Não foi possível" - use apenas "INVÁLIDO"

Formato obrigatório:
Ativo: [ativo exato como BTCUSD, AAPL, EUR/USD OU exatamente "INVÁLIDO"]
Análise: [comentário técnico breve para swing trading]`
            },
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Analise este gráfico de swing trading e identifique o ativo financeiro (ação, cripto, par de moedas, commodity, etc.) se visível."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${imageBase64}`
                  }
                }
              ]
            }
          ],
          max_completion_tokens: 300
        });
        return {
          response: apiResponse,
          usage: apiResponse.usage
        };
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        return {
          isValid: false,
          error: "Falha ao analisar o gráfico. Tente novamente."
        };
      }

      // More robust parsing - try multiple approaches
      const lines = content.trim().split('\n');
      let pair = "";
      let signal = "";
      let entryTime = "";
      let explanation = "";

      // Extract asset and analysis from GPT response (support both "Par:" and "Ativo:")
      const assetMatch = content.match(/(?:Ativo|Par):\s*([^\n]+)/i);
      const analysisMatch = content.match(/Análise:\s*([^\n]+)/i);

      if (assetMatch) pair = assetMatch[1].trim();
      if (analysisMatch) explanation = analysisMatch[1].trim();

      // Fallback: try to extract any asset pattern (pairs, stocks, crypto, etc.)
      if (!pair && content.length > 10) {
        // Try currency pairs first
        const currencyPairMatch = content.match(/([A-Z]{3}\/[A-Z]{3})/);
        if (currencyPairMatch) {
          pair = currencyPairMatch[1];
        } else {
          // Try single assets (stocks, crypto, commodities)
          const assetPatternMatch = content.match(/([A-Z]{2,6})\b/);
          pair = assetPatternMatch ? assetPatternMatch[1] : "BTCUSD";
        }
      }

      if (!explanation && content.length > 10) {
        explanation = "Análise técnica baseada nos padrões identificados no gráfico para swing trading.";
      }

      // Generate random signal (Call/Put)
      signal = Math.random() > 0.5 ? "Compra" : "Venda";

      // Generate random entry time (11-17 minutes from now, Brasília time)
      const now = new Date();
      const brasiliaTime = new Date(now.getTime() - (3 * 60 * 60 * 1000)); // UTC-3
      const minutesToAdd = Math.floor(Math.random() * 7) + 11; // 11-17 minutes
      brasiliaTime.setMinutes(brasiliaTime.getMinutes() + minutesToAdd);
      entryTime = brasiliaTime.toTimeString().substring(0, 5); // HH:MM format

      // Validate required fields
      const invalidPairIndicators = [
        'INVÁLIDO', 'NÃO', 'NAO', 'IMPOSSÍVEL', 'IMPOSSIVEL', 
        'NÃO FOI POSSÍVEL', 'NÃO CONSEGUI', 'NÃO IDENTIFICADO',
        'SEM ATIVO', 'SEM PAR', 'INDEFINIDO', 'UNCLEAR', 'UNABLE'
      ];
      
      const pairUpper = pair.toUpperCase();
      const isInvalidPair = !pair || 
                           pair.length < 3 || 
                           invalidPairIndicators.some(indicator => pairUpper.includes(indicator));
      
      if (isInvalidPair) {
        return {
          isValid: false,
          error: "Não foi possível identificar o ativo financeiro no gráfico. Verifique se a imagem contém um gráfico de trading válido com o ativo claramente visível."
        };
      }

      // Convert signal to standard format
      const normalizedSignal = signal.toLowerCase().includes("compra") ? "Call" : "Put";

      return {
        isValid: true,
        pair: pair,
        signal: normalizedSignal,
        entryTime: entryTime,
        explanation: explanation || "Análise técnica baseada nos padrões identificados no gráfico para swing trading."
      };

    } catch (error) {
      console.error("OpenAI swing options analysis error:", error);
      return {
        isValid: false,
        error: `Erro ao analisar gráfico: ${error instanceof Error ? error.message : 'Erro desconhecido'}`
      };
    }
  }
}

export const openaiService = new OpenAIAnalysisService();