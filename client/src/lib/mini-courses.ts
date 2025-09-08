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
        content: `# Bem-vindo ao NEXTGREEN! 🚀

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
Use a barra lateral esquerda para acessar todas as funcionalidades. Cada seção foi projetada para ser intuitiva e fácil de usar.`,
        duration: '5 min',
        type: 'interactive'
      },
      {
        id: 'upload-analysis',
        title: 'Como Fazer Upload e Análise',
        content: `# Upload e Análise de Gráficos 📸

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
- Inclua contexto no comentário para Trade Reviews`,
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
      }
    ]
  },

  // Curso: Análise Técnica Fundamentals
  {
    id: 'technical-analysis',
    title: 'Análise Técnica Fundamentals',
    description: 'Domine os conceitos básicos e avançados de análise técnica',
    category: 'analysis',
    difficulty: 'intermediate',
    estimatedTime: '45 min',
    icon: '📈',
    color: 'bg-green-500/20 text-green-400',
    lessons: [
      {
        id: 'candlestick-basics',
        title: 'Candlesticks: A Base de Tudo',
        content: `# Candlesticks: A Linguagem dos Preços 🕯️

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

## Padrões Básicos de Reversão

### **Hammer e Hanging Man**
- **Hammer**: Reversão de baixa para alta
- **Hanging Man**: Reversão de alta para baixa
- **Confirmação**: Necessária no candle seguinte

### **Engolfing Patterns**
- **Bullish Engolfing**: Candle verde engloba o anterior
- **Bearish Engolfing**: Candle vermelho engloba o anterior
- **Força**: Quanto maior o engolfing, mais forte o sinal`,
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
        content: `# Gestão de Risco: Sua Proteção no Trading 🛡️

A gestão de risco é mais importante que encontrar entradas. Vamos entender por quê.

## Por Que Gestão de Risco?

### **Estatística Cruel**
- 80% dos traders perdem dinheiro
- Principal causa: **Falta de gestão de risco**
- Não é sobre acertar sempre, é sobre **sobreviver**

## Regras Fundamentais

### 🚫 **Regra dos 2%**
- **Nunca** arrisque mais de 2% do capital por trade
- Capital de R$ 10.000 = máximo R$ 200 por trade
- **Proteção**: Sequência de perdas não quebra a conta

### 📊 **Risk/Reward Ratio**
- **Mínimo**: 1:2 (arrisco 1, ganho 2)
- **Ideal**: 1:3 ou superior
- **Cálculo**: Target ÷ Stop Loss

## Tipos de Stop Loss

### **1. Stop Técnico**
- **Baseado em**: Suporte/resistência
- **Vantagem**: Logica técnica
- **Cuidado**: Pode ser muito largo

### **2. Stop Financeiro**  
- **Baseado em**: % do capital (2%)
- **Vantagem**: Proteção garantida
- **Cuidado**: Pode ser muito apertado`,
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
        content: `# Swing Trading: Capturando Movimentos de Médio Prazo 📈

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
- OU extensão fibonacci 1.618`,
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
        content: `# Psicologia do Trading: A Verdadeira Batalha 🧠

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
- Mindset de "processo" vs "resultado"`,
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

// Função para obter progresso do curso (isolado por usuário)
export function getCourseProgress(courseId: string, userId?: string): number {
  if (!userId) return 0;
  const saved = localStorage.getItem(`course-progress-${userId}-${courseId}`);
  return saved ? parseInt(saved) : 0;
}

// Função para salvar progresso (isolado por usuário)
export function saveCourseProgress(courseId: string, lessonIndex: number, userId?: string): void {
  if (!userId) return;
  localStorage.setItem(`course-progress-${userId}-${courseId}`, lessonIndex.toString());
}

// Função para marcar curso como concluído (isolado por usuário)
export function markCourseCompleted(courseId: string, userId?: string): void {
  if (!userId) return;
  const course = MINI_COURSES.find(c => c.id === courseId);
  if (course) {
    localStorage.setItem(`course-progress-${userId}-${courseId}`, course.lessons.length.toString());
  }
}