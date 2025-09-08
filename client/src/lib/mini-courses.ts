// Mini Cursos Estruturados para o Centro de Aprendizagem
export interface Lesson {
  id: string;
  title: string;
  content: string;
  duration: string;
  type: 'text' | 'video' | 'interactive';
  quiz?: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  };
}

export interface MiniCourse {
  id: string;
  title: string;
  description: string;
  category: 'platform' | 'analysis' | 'strategies' | 'risk' | 'psychology' | 'fundamentals';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  icon: string;
  color: string;
  lessons: Lesson[];
}

export const MINI_COURSES: MiniCourse[] = [
  // Curso: Como Usar a Plataforma
  {
    id: 'platform-basics',
    title: 'Como Usar a Plataforma',
    description: 'Aprenda a navegar e usar todos os recursos da plataforma NEXTGREEN',
    category: 'platform',
    difficulty: 'beginner',
    estimatedTime: '30 min',
    icon: '🖥️',
    color: 'bg-blue-500/20 text-blue-400',
    lessons: [
      {
        id: 'platform-intro',
        title: 'Introdução à Plataforma',
        content: `
# Bem-vindo ao NEXTGREEN! 🚀

A plataforma NEXTGREEN é sua ferramenta completa para análise de trading com IA. Vamos explorar juntos todos os recursos disponíveis.

## O que você encontrará aqui:

### 📊 **Dashboard Principal**
- Visão geral das suas análises
- Estatísticas de performance
- P&L e taxa de acerto em tempo real

### 🔍 **Análise de Swing Trading**
- Upload de gráficos para análise
- IA identifica padrões e sinais
- Sugestões de entrada e saída

### 📝 **Revisão de Trades**
- Análise educativa de trades executados
- Feedback personalizado da IA
- Dicas para melhorar sua performance

### 📈 **Análise de Scalping**
- Sinais de alta frequência
- Análise de timeframes menores
- Estratégias para operações rápidas

### 🎓 **Centro de Aprendizagem**
- Mini cursos estruturados
- Lições interativas
- Progresso personalizado

## Navegação Básica
Use a barra lateral esquerda para acessar todas as funcionalidades. Cada seção foi projetada para ser intuitiva e fácil de usar.
        `,
        duration: '5 min',
        type: 'text'
      },
      {
        id: 'upload-analysis',
        title: 'Como Fazer Upload e Análise',
        content: `
# Upload e Análise de Gráficos 📸

Aprenda o processo passo a passo para analisar seus gráficos com nossa IA.

## Passo 1: Preparando o Gráfico
- **Qualidade**: Use imagens nítidas e claras
- **Formato**: JPG, PNG ou WebP
- **Conteúdo**: Certifique-se que o gráfico mostra:
  - Velas/candles visíveis
  - Eixo de preços
  - Timeframe claro
  - Indicadores (se usando)

## Passo 2: Upload na Plataforma
1. Vá para **Swing Trading** ou **Trade Reviews**
2. Clique em **"Escolher arquivo"**
3. Selecione seu gráfico
4. Aguarde o preview aparecer

## Passo 3: Configurações da Análise
### Para Swing Trading:
- A IA analisará automaticamente
- Identificará padrões
- Sugerirá entradas

### Para Trade Reviews:
- **Direção**: Escolha Compra ou Venda
- **Comentário**: Descreva seu trade
- **Resultado**: Lucro, Prejuízo ou Empate

## Passo 4: Interpretando Resultados
A IA retornará:
- **Sinal**: BUY ou SELL
- **Confiança**: Percentual de certeza
- **Padrão**: Identificado no gráfico
- **Níveis**: Suporte e resistência
- **Feedback**: Educativo e personalizado

## ✅ Dicas para Melhores Resultados
- Use gráficos de plataformas conhecidas (MT4, TradingView)
- Evite screenshots muito escuros ou borrados
- Inclua contexto no comentário para Trade Reviews
        `,
        duration: '8 min',
        type: 'text',
        quiz: {
          question: 'Qual informação é obrigatória para uma análise de Trade Review?',
          options: [
            'Apenas o gráfico',
            'Gráfico + Direção da operação',
            'Apenas comentário',
            'Timeframe específico'
          ],
          correctAnswer: 1,
          explanation: 'Para Trade Reviews, você precisa do gráfico E indicar se foi uma operação de Compra ou Venda. Isso ajuda a IA a dar feedback mais preciso.'
        }
      },
      {
        id: 'dashboard-understanding',
        title: 'Entendendo o Dashboard',
        content: `
# Dashboard: Seus Dados em Tempo Real 📊

O Dashboard é seu centro de controle. Vamos entender cada métrica.

## Métricas Principais

### 💰 **P&L (Profit & Loss)**
- Mostra seu lucro/prejuízo total
- Calculado dos trades no jornal
- Atualiza em tempo real

### 🎯 **Taxa de Acerto (Win Rate)**
- Percentual de trades lucrativos
- Formula: (Trades Positivos ÷ Total de Trades) × 100
- Meta: Acima de 60% é excelente

### 📈 **Total de Análises**
- Quantidade de gráficos analisados
- Inclui Swing e Scalping
- Histórico completo

### 📝 **Total de Trades**
- Trades registrados no jornal
- Base para cálculos de performance
- Fundamental para rastreamento

## Gráficos e Visualizações

### **Gráfico de Performance**
- Evolução do P&L ao longo do tempo
- Identifica tendências
- Ajuda na análise de consistência

### **Distribuição de Resultados**
- Pizza mostrando wins vs losses
- Visualização rápida da performance
- Benchmark para melhoria

## Como Melhorar Suas Métricas

### 🔥 **Para Aumentar Win Rate:**
1. Use confirmações múltiplas
2. Respeite níveis de suporte/resistência  
3. Gerencie risco adequadamente

### 💵 **Para Melhorar P&L:**
1. Defina targets realistas
2. Use stop loss sempre
3. Mantenha risk/reward > 1:2

### 📊 **Para Análises Mais Precisas:**
1. Use gráficos limpos
2. Inclua contexto nos comentários
3. Analise diferentes timeframes

## Interpretação Avançada
- **P&L crescente + Win Rate alto**: Excelente performance
- **P&L negativo + Win Rate alto**: Problemas no risk/reward
- **Win Rate baixo + P&L positivo**: Boa gestão de risco
        `,
        duration: '10 min',
        type: 'text'
      },
      {
        id: 'features-advanced',
        title: 'Recursos Avançados',
        content: `
# Recursos Avançados da Plataforma 🚀

Descubra funcionalidades que vão turbinar suas análises.

## 🤖 IA Personalizada

### **Análise Contextual**
- IA considera seus comentários
- Feedback baseado no seu histórico
- Sugestões personalizadas

### **Evolução Contínua**
- IA aprende com feedback
- Melhora sugestões ao longo do tempo
- Adapta-se ao seu estilo

## 📱 Multi-Dispositivo

### **Design Responsivo**
- Funciona em desktop e mobile
- Interface adaptável
- Experiência consistente

### **Sincronização**
- Dados salvos na nuvem
- Acesso de qualquer lugar
- Backup automático

## 🔄 Integrações Futuras

### **Planejadas:**
- Conectores para MT4/MT5
- API para automação
- Alertas em tempo real
- Integração com exchanges

## 📊 Relatórios Avançados

### **Análise Temporal**
- Performance por período
- Melhores/piores horários
- Sazonalidade dos trades

### **Análise por Ativo**
- Performance por par de moedas
- Especialização em ativos
- Recomendações personalizadas

## 🎯 Metas e Objetivos

### **Sistema de Conquistas**
- Badges por milestones
- Gamificação do aprendizado
- Motivação contínua

### **Planos de Desenvolvimento**
- Metas personalizadas
- Acompanhamento de progresso
- Sugestões de melhoria

## 🔒 Segurança e Privacidade

### **Proteção de Dados**
- Criptografia end-to-end
- GDPR/LGPD compliant
- Controle total dos seus dados

### **Backup e Recuperação**
- Backups automáticos
- Recuperação rápida
- Histórico preservado

## 💡 Dicas Pro

1. **Explore todas as seções** regularmente
2. **Mantenha dados atualizados** para análises precisas
3. **Use comentários detalhados** para feedback melhor
4. **Acompanhe métricas** semanalmente
5. **Participe do centro de aprendizagem** constantemente
        `,
        duration: '12 min',
        type: 'text',
        quiz: {
          question: 'Qual é a principal vantagem da IA personalizada da plataforma?',
          options: [
            'Análise apenas técnica',
            'Feedback considerando contexto e histórico pessoal',
            'Sinais automáticos',
            'Conexão com exchanges'
          ],
          correctAnswer: 1,
          explanation: 'A IA personalizada considera seus comentários, histórico e estilo de trading para dar feedback mais relevante e personalizado.'
        }
      }
    ]
  },

  // Curso: Análise Técnica Fundamentals
  {
    id: 'technical-analysis',
    title: 'Análise Técnica Fundamentals',
    description: 'Dominie os conceitos básicos e avançados de análise técnica',
    category: 'analysis',
    difficulty: 'intermediate',
    estimatedTime: '45 min',
    icon: '📈',
    color: 'bg-green-500/20 text-green-400',
    lessons: [
      {
        id: 'candlestick-basics',
        title: 'Candlesticks: A Base de Tudo',
        content: `
# Candlesticks: A Linguagem dos Preços 🕯️

Os candlesticks são a base de toda análise técnica moderna. Vamos dominar essa linguagem.

## Anatomia do Candlestick

### Componentes Básicos:
- **Corpo**: Diferença entre abertura e fechamento
- **Sombra Superior**: Máxima do período
- **Sombra Inferior**: Mínima do período
- **Cor**: Verde/Branco (alta) vs Vermelho/Preto (baixa)

## Tipos de Candlesticks

### 🟢 **Candles de Alta (Bullish)**
- **Marubozu Bullish**: Corpo longo, sem sombras
- **Hammer**: Corpo pequeno, sombra inferior longa
- **Spinning Top**: Corpo pequeno, sombras longas

### 🔴 **Candles de Baixa (Bearish)**
- **Marubozu Bearish**: Corpo longo vermelho, sem sombras
- **Shooting Star**: Corpo pequeno, sombra superior longa
- **Hanging Man**: Corpo pequeno no topo, sombra inferior

### ⚖️ **Candles Neutros**
- **Doji**: Abertura = Fechamento
- **Spinning Top**: Indecisão do mercado

## Padrões Básicos de Reversão

### **Hammer e Hanging Man**
- **Hammer**: Reversão de baixa para alta
- **Hanging Man**: Reversão de alta para baixa
- **Confirmação**: Necessária no candle seguinte

### **Engolfing Patterns**
- **Bullish Engolfing**: Candle verde engloba o anterior
- **Bearish Engolfing**: Candle vermelho engloba o anterior
- **Força**: Quanto maior o engolfing, mais forte o sinal

## Padrões de Continuação

### **Marubozu**
- Indica continuação da tendência
- Ausência de sombras mostra força
- Melhor em tendências estabelecidas

### **Three White Soldiers / Three Black Crows**
- Sequência de 3 candles na mesma direção
- Confirma força da tendência
- Alto poder preditivo

## Como Usar na Prática

### 1. **Identifique o Contexto**
- Tendência atual
- Níveis importantes
- Volume

### 2. **Procure Padrões**
- Reversão em suporte/resistência
- Continuação em tendência
- Confirmação necessária

### 3. **Gerencie Risco**
- Stop loss atrás do padrão
- Target em próximo nível
- Risk/reward adequado

## ⚠️ Armadilhas Comuns

1. **Padrão sem contexto**: Inútil isoladamente
2. **Falta de confirmação**: Aguarde validação
3. **Timeframes inadequados**: Use múltiplos TFs
4. **Volume ignorado**: Confirma a força
        `,
        duration: '15 min',
        type: 'text',
        quiz: {
          question: 'Qual é a principal característica de um Doji?',
          options: [
            'Corpo longo verde',
            'Sombra superior longa',
            'Abertura igual ao fechamento',
            'Ausência de sombras'
          ],
          correctAnswer: 2,
          explanation: 'Um Doji tem abertura praticamente igual ao fechamento, formando um corpo muito pequeno ou inexistente, indicando indecisão do mercado.'
        }
      },
      {
        id: 'support-resistance',
        title: 'Suporte e Resistência',
        content: `
# Suporte e Resistência: Os Pilares do Trading 🏗️

Estes são os conceitos mais importantes da análise técnica. Vamos dominá-los completamente.

## Conceitos Fundamentais

### 🛡️ **Suporte**
- **Definição**: Nível onde o preço para de cair
- **Psicologia**: Compradores entram, vendedores saem
- **Visualização**: "Piso" que segura o preço

### ⛔ **Resistência**
- **Definição**: Nível onde o preço para de subir  
- **Psicologia**: Vendedores entram, compradores saem
- **Visualização**: "Teto" que impede a subida

## Identificação de Níveis

### **Método 1: Toques Múltiplos**
- 2+ toques confirmam o nível
- Quanto mais toques, mais forte
- Timeframes maiores = níveis mais confiáveis

### **Método 2: Máximas e Mínimas**
- **Suporte**: Mínimas anteriores
- **Resistência**: Máximas anteriores
- **Psicológicos**: Números redondos (1.3000, 1.2500)

### **Método 3: Médias Móveis**
- MM20, MM50, MM200 como S/R dinâmicos
- Preço respeitando a média
- Breakout da média = mudança de tendência

## Força dos Níveis

### 🔥 **Níveis Fortes**
- Múltiplos toques
- Alto volume nos toques
- Timeframe diário/semanal
- Números psicológicos importantes

### 📊 **Níveis Fracos**
- Poucos toques
- Volume baixo
- Timeframes menores
- Níveis muito próximos

## Breakouts e Fakeouts

### ✅ **Breakout Verdadeiro**
- **Volume**: Aumento significativo
- **Follow-through**: Continuação após break
- **Retest**: Volta ao nível como novo S/R
- **Timeframe**: Confirmação em TF maior

### ❌ **Fakeout (Quebra Falsa)**
- **Volume**: Baixo ou decrescente
- **Retorno**: Volta rápida para dentro do nível
- **Context**: Contra tendência principal
- **Fraqueza**: Falta de follow-through

## Estratégias de Trading

### **1. Bounce (Ricochete)**
- **Entry**: Próximo ao suporte/resistência
- **Stop**: Abaixo/acima do nível
- **Target**: Nível oposto

### **2. Breakout**
- **Entry**: Na quebra do nível
- **Stop**: Volta dentro do nível
- **Target**: Medição da faixa

### **3. Retest**
- **Entry**: No reteste após breakout
- **Stop**: Quebra da nova função
- **Target**: Continuação da tendência

## Role Reversal (Inversão de Papel)

### **Conceito Chave**
- Resistência rompida vira suporte
- Suporte perdido vira resistência
- **Confirmação**: Retest bem-sucedido

### **Na Prática**
1. Preço quebra resistência
2. Sobe e depois volta
3. Testa a ex-resistência (agora suporte)
4. Se segura = confirmação do breakout

## Timeframes Múltiplos

### **Estratégia Multi-TF**
1. **Semanal**: Níveis principais
2. **Diário**: Refinamento dos níveis
3. **4H**: Confirmação de entradas
4. **1H**: Timing preciso

## ⚠️ Erros Comuns

1. **Níveis muito próximos**: Consolidação
2. **Ignorar volume**: Confirmação essencial  
3. **Timeframe único**: Visão limitada
4. **Falta de contexto**: S/R isolado não funciona
        `,
        duration: '18 min',
        type: 'text'
      }
    ]
  },

  // Curso: Gestão de Risco
  {
    id: 'risk-management',
    title: 'Gestão de Risco',
    description: 'Aprenda a proteger seu capital e maximizar lucros com gestão adequada',
    category: 'risk',
    difficulty: 'intermediate',
    estimatedTime: '40 min',
    icon: '🛡️',
    color: 'bg-red-500/20 text-red-400',
    lessons: [
      {
        id: 'risk-basics',
        title: 'Fundamentos da Gestão de Risco',
        content: `
# Gestão de Risco: Sua Proteção no Trading 🛡️

A gestão de risco é mais importante que encontrar entradas. Vamos entender por quê.

## Por Que Gestão de Risco?

### **Estatística Cruel**
- 80% dos traders perdem dinheiro
- Principal causa: **Falta de gestão de risco**
- Não é sobre acertar sempre, é sobre **sobreviver**

### **Exemplo Prático**
Trader A vs Trader B:
- **Trader A**: 90% de acerto, sem gestão → Faliu
- **Trader B**: 40% de acerto, com gestão → Lucrativo

## Regras Fundamentais

### 🚫 **Regra dos 2%**
- **Nunca** arrisque mais de 2% do capital por trade
- Capital de R$ 10.000 = máximo R$ 200 por trade
- **Proteção**: Sequência de perdas não quebra a conta

### 📊 **Risk/Reward Ratio**
- **Mínimo**: 1:2 (arrisco 1, ganho 2)
- **Ideal**: 1:3 ou superior
- **Cálculo**: Target ÷ Stop Loss

### 📈 **Position Sizing**
- **Formula**: (Capital × % Risco) ÷ Stop Loss em $
- **Exemplo**: (R$ 10.000 × 2%) ÷ R$ 50 = 4 lotes
- **Ajuste**: Conforme volatilidade do ativo

## Tipos de Stop Loss

### **1. Stop Técnico**
- **Baseado em**: Suporte/resistência
- **Vantagem**: Logica técnica
- **Cuidado**: Pode ser muito largo

### **2. Stop Financeiro**  
- **Baseado em**: % do capital (2%)
- **Vantagem**: Proteção garantida
- **Cuidado**: Pode ser muito apertado

### **3. Stop Híbrido** ⭐
- **Melhor abordagem**: Combina os dois
- **Processo**: 
  1. Identifica nível técnico
  2. Calcula % de risco
  3. Ajusta position size
  4. Se não bater, não entra

## Estratégias de Stop Loss

### **Trailing Stop**
- **Conceito**: Stop que acompanha o preço
- **Vantagem**: Protege lucros
- **Configuração**: ATR ou % fixo

### **Break Even**
- **Quando**: Trade no lucro de 1:1
- **Ação**: Move stop para entrada
- **Benefício**: Elimina possibilidade de prejuízo

### **Parciais (Take Profit)**
- **25%**: No primeiro target (1:1)
- **50%**: No segundo target (1:2)  
- **25%**: Deixa correr com trailing

## Diversificação

### **Por Ativo**
- Máximo 2-3 trades no mesmo par
- Correlação entre ativos
- Reduz risco sistêmico

### **Por Estratégia**
- Scalping + Swing
- Reversal + Breakout
- Diferentes timeframes

### **Por Tempo**
- Não concentrar trades em 1 sessão
- Distribuir ao longo da semana
- Evitar overtrading

## Gestão Emocional

### **Medo (Fear)**
- **Sintoma**: Stop muito apertado
- **Solução**: Position size adequado
- **Mindset**: "É só um trade"

### **Ganância (Greed)**
- **Sintoma**: Position size exagerado
- **Solução**: Seguir regra dos 2%
- **Mindset**: "Consistência > home run"

### **Vingança (Revenge Trading)**
- **Sintoma**: Dobrar posição após perda
- **Solução**: Parar de operar
- **Mindset**: "O mercado estará aqui amanhã"

## Métricas Importantes

### **Drawdown**
- **Máximo**: 20% é crítico
- **Controle**: Reduzir position size
- **Recovery**: Focar em alta probabilidade

### **Consecutive Losses**
- **Limite**: 3-5 perdas seguidas
- **Ação**: Parar e revisar
- **Análise**: O que está diferente?

## ⚠️ Erros Fatais

1. **"Só dessa vez"**: Quebrar regras uma vez quebra sempre
2. **Martingale**: Dobrar após perda = receita para falência  
3. **FOMO**: Fear of missing out leva a entradas ruins
4. **Overconfidence**: Sequência de wins não garante próximo
        `,
        duration: '20 min',
        type: 'text',
        quiz: {
          question: 'Qual é o percentual máximo recomendado de risco por trade?',
          options: [
            '5% do capital',
            '10% do capital',
            '2% do capital',
            '1% do capital'
          ],
          correctAnswer: 2,
          explanation: 'A regra dos 2% é fundamental: nunca arrisque mais de 2% do seu capital em um único trade. Isso protege contra sequências de perdas.'
        }
      }
    ]
  },

  // Curso: Estratégias de Trading
  {
    id: 'trading-strategies',
    title: 'Estratégias de Trading',
    description: 'Estratégias comprovadas para swing trading e scalping',
    category: 'strategies',
    difficulty: 'advanced',
    estimatedTime: '50 min',
    icon: '⚡',
    color: 'bg-purple-500/20 text-purple-400',
    lessons: [
      {
        id: 'swing-strategies',
        title: 'Estratégias de Swing Trading',
        content: `
# Swing Trading: Capturando Movimentos de Médio Prazo 📈

O swing trading busca capturar "swings" ou oscilações do mercado em poucos dias.

## Características do Swing Trading

### ⏰ **Timeframe**
- **Análise**: Diário e 4H principalmente
- **Duração**: 2-10 dias por trade
- **Entries**: 1H para timing preciso

### 🎯 **Objetivos**
- **Target**: 100-500 pips
- **Risk/Reward**: Mínimo 1:3
- **Win Rate**: 45-60% já é excelente

## Estratégia 1: Trend Following

### **Setup**
1. **Tendência clara** no diário
2. **Pullback** para MM21 ou fibonacci
3. **Confirmação** em timeframe menor

### **Entry**
- Bounce na MM21 + candle de confirmação
- OU break do pullback em 1H

### **Stop**
- Abaixo da mínima do pullback
- OU abaixo da MM50

### **Target**
- Resistência anterior
- OU extensão fibonacci 1.618

### **Exemplo Prático**
```
EURUSD Diário em uptrend
Pullback para MM21 (suporte)
Entry: Break da máxima do pullback
Stop: Abaixo da MM21  
Target: Resistência em 1.1250
```

## Estratégia 2: Range Breakout

### **Identificação**
- **Consolidação** de 5+ dias
- **Range definido** com S/R claros
- **Squeeze**: Bollinger bands contraindo

### **Setup**
1. Preço testando limite do range
2. Volume decrescente na consolidação  
3. Catalyst fundamental próximo

### **Entry**
- **Break**: Rompimento com volume
- **Retest**: Retorno ao range como novo S/R

### **Stop**
- Do lado oposto do range
- Máximo 2% do capital

### **Target**  
- Medição do range (altura × 2)
- Próximo nível relevante

## Estratégia 3: Reversal Patterns

### **Padrões Principais**
- **Double Top/Bottom**
- **Head and Shoulders**
- **Falling/Rising Wedge**

### **Confirmações Necessárias**
1. **Volume**: Aumento no breakout
2. **Divergência**: RSI vs Preço  
3. **Pattern**: Completo e bem formado

### **Head and Shoulders Example**
```
1. Left Shoulder: Máxima anterior
2. Head: Nova máxima (mais alta)  
3. Right Shoulder: Máxima similar à esquerda
4. Neckline: Conecta mínimas entre ombros
5. Entry: Break da neckline
6. Target: Distância head-neckline
```

## Estratégia 4: Fibonacci Retracements

### **Aplicação**
1. **Identify Trend**: Movimento impulsivo
2. **Draw Fib**: Do início ao fim do movimento
3. **Wait Pullback**: Para níveis chave

### **Níveis Principais**
- **38.2%**: Pullback suave (tendência forte)
- **50%**: Nível psicológico importante  
- **61.8%**: Fibonacci dourado
- **78.6%**: Último nível antes de reversal

### **Entry Strategy**
- **Confluence**: Fib + S/R + MM
- **Confirmation**: Candle pattern no nível
- **Volume**: Aumento no bounce

## Gestão Avançada

### **Scale In**
- 50% da posição na primeira entry
- 25% no retest ou confirmação
- 25% na continuação

### **Scale Out**
- 25% no primeiro target (1:1)
- 50% no segundo target (1:2)
- 25% com trailing stop

### **Trailing Stop**
- Usa ATR(14) * 2
- Ou estruturas técnicas (mínimas anteriores)
- Break even quando 1:1 profit

## Timeframes Múltiplos

### **Top-Down Analysis**
1. **Monthly**: Tendência macro
2. **Weekly**: Estrutura principal
3. **Daily**: Setup e contexto
4. **4H**: Entrada e refinamento
5. **1H**: Timing preciso

## ⚠️ Armadilhas Comuns

1. **FOMO**: Entrar após movimento grande
2. **Overholding**: Não fechar no target
3. **Against Trend**: Lutar contra tendência principal
4. **Poor R/R**: Aceitar risk/reward ruim
        `,
        duration: '25 min',
        type: 'text'
      }
    ]
  },

  // Curso: Psicologia do Trading
  {
    id: 'trading-psychology',
    title: 'Psicologia do Trading',
    description: 'Domine sua mente para se tornar um trader consistente',
    category: 'psychology',
    difficulty: 'advanced',
    estimatedTime: '35 min',
    icon: '🧠',
    color: 'bg-orange-500/20 text-orange-400',
    lessons: [
      {
        id: 'psychology-basics',
        title: 'Emoções no Trading',
        content: `
# Psicologia do Trading: A Verdadeira Batalha 🧠

O maior inimigo do trader não é o mercado, é sua própria mente.

## As 4 Emoções Principais

### 😱 **MEDO (Fear)**

#### **Manifestações:**
- Stop loss muito apertado
- Não entrar em setups válidos
- Fechar lucro muito cedo
- Evitar trades após perdas

#### **Causas:**
- Position size inadequado
- Falta de confiança no setup
- Trauma de perdas anteriores
- Capital inadequado

#### **Soluções:**
- Reduzir position size até se sentir confortável
- Backtesting para ganhar confiança
- Journaling para identificar padrões
- Educação contínua

### 🤑 **GANÂNCIA (Greed)**

#### **Manifestações:**
- Position size exagerado
- Não fechar no target
- Entrar sem confirmação
- Overtrading

#### **Causas:**
- FOMO (fear of missing out)
- Pressão financeira
- Comparação com outros
- Expectativas irreais

#### **Soluções:**
- Regras rígidas de position size
- Targets pré-definidos
- Take profits parciais
- Mindset de "processo" vs "resultado"

### 😤 **RAIVA/VINGANÇA (Revenge Trading)**

#### **Manifestações:**
- Dobrar posição após perda
- Entrar contra a análise
- Abandonar o plano de trading
- Overtrading compensatório

#### **Causas:**
- Ego ferido
- Perda de capital significativa
- Pressure de recuperar
- Falta de aceitação das perdas

#### **Soluções:**
- Parar de operar após 2-3 perdas seguidas
- Aceitar perdas como custo do negócio
- Análise post-mortem das perdas
- Exercícios de mindfulness

### 😌 **EUFORIA (Euphoria)**

#### **Manifestações:**
- Overconfidence após wins
- Abandonar gestão de risco
- Position size crescente
- Entrar sem análise

#### **Causas:**
- Sequência de trades positivos
- Ganhos acima do normal
- Validação externa
- Sensação de "invencibilidade"

#### **Soluções:**
- Manter regras mesmo em sequência positiva
- Lembrar que mercado é probabilístico
- Humildade constante
- Focar no processo, não nos resultados

## Vieses Cognitivos

### **Confirmation Bias**
- **O que é**: Buscar apenas informações que confirmem sua visão
- **No Trading**: Ver apenas sinais que apoiam sua posição
- **Solução**: Procurar ativamente sinais contrários

### **Anchoring Bias**
- **O que é**: Ficar "preso" ao primeiro preço que viu
- **No Trading**: Não conseguir ajustar stop/target
- **Solução**: Análise objetiva baseada em dados atuais

### **Loss Aversion**
- **O que é**: Dor da perda é maior que prazer do ganho
- **No Trading**: Segurar perdas, cortar lucros cedo
- **Solução**: Tratar cada trade como independente

## Desenvolvimento Mental

### **Mindfulness no Trading**

#### **Práticas:**
- 5 min de meditação antes de operar
- Respiração consciente durante trades
- Body scan para detectar tensão
- Observar pensamentos sem julgamento

#### **Benefícios:**
- Maior consciência emocional
- Decisões menos impulsivas
- Redução de stress
- Clareza mental melhorada

### **Journaling Emocional**

#### **O que registrar:**
- Estado emocional antes/depois do trade
- Pensamentos durante a operação
- Reações a ganhos/perdas
- Padrões comportamentais

#### **Template:**
```
Data: ___
Setup: ___
Estado emocional (1-10): ___
Pensamentos pré-trade: ___
Sentimentos durante: ___
Reação ao resultado: ___
Lições aprendidas: ___
```

### **Visualização**

#### **Técnica:**
1. 10 min diários de visualização
2. Imaginar trades perfeitos
3. Ver-se seguindo o plano
4. Reagir calmamente a perdas

#### **Benefícios:**
- Programa mente subconsciente
- Reduz ansiedade
- Melhora confiança
- Prepara para diferentes cenários

## Rotinas de Trading

### **Pré-Market Routine**
1. **Revisão**: Plano do dia anterior
2. **Análise**: Setup atual dos mercados  
3. **Mental**: Estado emocional check
4. **Configuração**: Alerts e níveis

### **Durante o Trading**
1. **Pausas**: A cada 2-3 trades
2. **Check-in**: Como estou me sentindo?
3. **Hydração**: Água regular
4. **Postura**: Ergonomia adequada

### **Pós-Trading**
1. **Review**: O que funcionou/não funcionou
2. **Journaling**: Aspectos técnicos e emocionais
3. **Relaxamento**: Atividade não relacionada
4. **Preparação**: Para próxima sessão

## Construindo Disciplina

### **Regras Não-Negociáveis**
- Position size máximo
- Stop loss obrigatório  
- Horários de operação
- Máximo de trades por dia

### **Sistema de Consequências**
- Quebrou regra = parar por X tempo
- 3 quebras = reduzir position size
- Overtrading = tirar 1 dia off

### **Accountability**
- Mentor ou parceiro de trading
- Relatórios semanais
- Metas mensuráveis
- Feedback constante

## ⚠️ Sinais de Alerta

1. **Emocional**: Trading impulsivo, raiva, euforia
2. **Comportamental**: Overtrading, revenge trading
3. **Físico**: Tensão, insônia, problemas digestivos
4. **Social**: Isolamento, conflitos por causa do trading
        `,
        duration: '25 min',
        type: 'text',
        quiz: {
          question: 'Qual é a principal causa do "revenge trading"?',
          options: [
            'Falta de capital',
            'Análise técnica ruim',
            'Ego ferido após perdas',
            'Overtrading'
          ],
          correctAnswer: 2,
          explanation: 'O revenge trading geralmente surge quando o ego do trader é ferido por perdas, levando à tentativa emocional de "vingar" o mercado dobrando posições ou abandonando o plano.'
        }
      }
    ]
  }
];

// Função para obter progresso do curso (simulada, pode ser implementada com backend)
export function getCourseProgress(courseId: string): number {
  // Simular progresso salvo no localStorage
  const saved = localStorage.getItem(`course-progress-${courseId}`);
  return saved ? parseInt(saved) : 0;
}

// Função para salvar progresso
export function saveCourseProgress(courseId: string, lessonIndex: number): void {
  localStorage.setItem(`course-progress-${courseId}`, lessonIndex.toString());
}

// Função para marcar curso como concluído  
export function markCourseCompleted(courseId: string): void {
  const course = MINI_COURSES.find(c => c.id === courseId);
  if (course) {
    localStorage.setItem(`course-progress-${courseId}`, course.lessons.length.toString());
  }
}