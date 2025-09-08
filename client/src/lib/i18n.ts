export type Language = "en" | "pt" | "es";

interface Translations {
  [key: string]: {
    [lang in Language]: string;
  };
}

export const translations: Translations = {
  // Navigation & Menu
  "nav.dashboard": {
    en: "Dashboard",
    pt: "Painel",
    es: "Panel"
  },
  "nav.swingTrading": {
    en: "Swing Trading", 
    pt: "Swing Trading",
    es: "Swing Trading"
  },
  "nav.scalpTrading": {
    en: "Scalp Trading",
    pt: "Scalp Trading", 
    es: "Scalp Trading"
  },
  "nav.tradeReviews": {
    en: "Trade Reviews",
    pt: "Análise de Trades",
    es: "Análisis de Operaciones"
  },
  "nav.learning": {
    en: "Learning",
    pt: "Aprendizado",
    es: "Aprendizaje"
  },
  "nav.journal": {
    en: "Journal",
    pt: "Diário",
    es: "Diario"
  },
  "nav.plans": {
    en: "Plans",
    pt: "Planos",
    es: "Planes"
  },
  "nav.settings": {
    en: "Settings",
    pt: "Configurações", 
    es: "Configuración"
  },
  "nav.financialManager": {
    en: "Financial Management",
    pt: "Gestão Financeira",
    es: "Gestión Financiera"
  },
  "nav.logout": {
    en: "Logout",
    pt: "Sair",
    es: "Cerrar Sesión"
  },
  "nav.tradingJournal": {
    en: "Trading Journal",
    pt: "Diário de Trading",
    es: "Diario de Trading"
  },
  "nav.pricing": {
    en: "Pricing",
    pt: "Preços",
    es: "Precios"
  },
  "nav.faq": {
    en: "FAQ",
    pt: "FAQ",
    es: "FAQ"
  },
  "nav.tradingTools": {
    en: "Trading Tools",
    pt: "Ferramentas de Trading",
    es: "Herramientas de Trading"
  },
  "nav.analysisLearning": {
    en: "Analysis & Learning",
    pt: "Análise e Aprendizado",
    es: "Análisis y Aprendizaje"
  },
  "nav.account": {
    en: "Account",
    pt: "Conta",
    es: "Cuenta"
  },

  // Landing Page
  "landing.heroTitle": {
    en: "Trade like a pro, without the guru",
    pt: "Negocie como um profissional, sem o guru",
    es: "Opera como un profesional, sin el gurú"
  },
  "landing.howItWorks": {
    en: "How It Works",
    pt: "Como Funciona",
    es: "Cómo Funciona"
  },
  "landing.powerfulFeatures": {
    en: "Powerful Features",
    pt: "Recursos Poderosos",
    es: "Características Poderosas"
  },
  "landing.whatTradersSay": {
    en: "What Traders Say",
    pt: "O que os Traders Dizem",
    es: "Lo que Dicen los Traders"
  },
  "landing.simplePricing": {
    en: "Simple Pricing",
    pt: "Preço Simples",
    es: "Precios Simples"
  },
  "landing.faq": {
    en: "Frequently Asked Questions",
    pt: "Perguntas Frequentes",
    es: "Preguntas Frecuentes"
  },
  "landing.heroSubtitle": {
    en: "AI-powered chart analysis that delivers actionable trade plans. Upload your charts and get instant insights for better trading decisions.",
    pt: "Análise de gráficos com IA que oferece planos de negociação acionáveis. Envie seus gráficos e obtenha insights instantâneos para melhores decisões de trading.",
    es: "Análisis de gráficos con IA que entrega planes de trading accionables. Sube tus gráficos y obtén insights instantáneos para mejores decisiones de trading."
  },
  "landing.analyzeChart": {
    en: "Analyze a Chart",
    pt: "Analisar Gráfico",
    es: "Analizar Gráfico"
  },
  "landing.viewPricing": {
    en: "View Pricing",
    pt: "Ver Preços",
    es: "Ver Precios"
  },

  "landing.trustedBy": {
    en: "Trusted by traders from",
    pt: "Confiado por traders de",
    es: "Confiado por traders de"
  },
  "landing.uploadStep": {
    en: "1. Upload Chart",
    pt: "1. Enviar Gráfico",
    es: "1. Subir Gráfico"
  },
  "landing.analysisStep": {
    en: "2. AI Analysis",
    pt: "2. Análise por IA",
    es: "2. Análisis de IA"
  },
  "landing.tradePlanStep": {
    en: "3. Trade Plan",
    pt: "3. Plano de Trade",
    es: "3. Plan de Trading"
  },
  "landing.uploadDesc": {
    en: "Upload your trading chart screenshot or image from any platform",
    pt: "Envie a captura de tela do seu gráfico de qualquer plataforma",
    es: "Sube tu captura de pantalla del gráfico de cualquier plataforma"
  },
  "landing.analysisDesc": {
    en: "Our AI analyzes patterns, levels, and market structure instantly",
    pt: "Nossa IA analisa padrões, níveis e estrutura de mercado instantaneamente",
    es: "Nuestra IA analiza patrones, niveles y estructura del mercado al instante"
  },
  "landing.tradePlanDesc": {
    en: "Get actionable insights with entry, stop loss, and take profit levels",
    pt: "Obtenha insights acionáveis com entrada, stop loss e níveis de take profit",
    es: "Obtén insights accionables con entrada, stop loss y niveles de take profit"
  },
  "landing.featuresSubtitle": {
    en: "Everything you need for successful trading analysis",
    pt: "Tudo o que você precisa para análise de trading bem-sucedida",
    es: "Todo lo que necesitas para un análisis de trading exitoso"
  },
  "landing.stepsSubtitle": {
    en: "Simple, fast, and powerful chart analysis in three steps",
    pt: "Análise de gráfico simples, rápida e poderosa em três passos",
    es: "Análisis de gráficos simple, rápido y potente en tres pasos"
  },

  // Authentication
  "auth.login": {
    en: "Login",
    pt: "Entrar",
    es: "Iniciar Sesión"
  },
  "auth.signup": {
    en: "Sign Up",
    pt: "Registrar",
    es: "Registrarse"
  },
  "auth.welcomeBack": {
    en: "Welcome Back",
    pt: "Bem-vindo de volta",
    es: "Bienvenido de vuelta"
  },
  "auth.getStarted": {
    en: "Get Started",
    pt: "Começar",
    es: "Empezar"
  },
  "auth.email": {
    en: "Email",
    pt: "Email",
    es: "Correo"
  },
  "auth.password": {
    en: "Password",
    pt: "Senha",
    es: "Contraseña"
  },
  "auth.name": {
    en: "Full Name",
    pt: "Nome Completo",
    es: "Nombre Completo"
  },

  // Trading
  "trading.uploadChart": {
    en: "Upload Chart Image",
    pt: "Enviar Imagem do Gráfico",
    es: "Subir Imagen del Gráfico"
  },
  "trading.dragDrop": {
    en: "Drag & drop your trading chart screenshot here, or click to browse",
    pt: "Arraste e solte a captura de tela do seu gráfico aqui, ou clique para navegar",
    es: "Arrastra y suelta tu captura de pantalla del gráfico aquí, o haz clic para buscar"
  },
  "trading.selectImage": {
    en: "Select Image",
    pt: "Selecionar Imagem", 
    es: "Seleccionar Imagen"
  },
  "trading.analyzing": {
    en: "Analyzing...",
    pt: "Analisando...",
    es: "Analizando..."
  },
  "trading.riskCalculator": {
    en: "Risk Calculator",
    pt: "Calculadora de Risco",
    es: "Calculadora de Riesgo"
  },

  // Dashboard
  "dashboard.goodAfternoon": {
    en: "Good afternoon",
    pt: "Boa tarde",
    es: "Buenas tardes"
  },
  "dashboard.swingTradingDesc": {
    en: "Multi-day to multi-week opportunities",
    pt: "Oportunidades de vários dias a semanas",
    es: "Oportunidades de varios días a semanas"
  },
  "dashboard.scalpTradingDesc": {
    en: "Ultra-short term trading opportunities",
    pt: "Oportunidades de negociação de curtíssimo prazo",
    es: "Oportunidades de trading ultra corto plazo"
  },
  "dashboard.swingActive": {
    en: "72% active",
    pt: "72% ativo",
    es: "72% activo"
  },
  "dashboard.scalpActive": {
    en: "1.9% active",
    pt: "1.9% ativo",
    es: "1.9% activo"
  },
  "dashboard.popular": {
    en: "Popular",
    pt: "Popular",
    es: "Popular"
  },
  "dashboard.new": {
    en: "New",
    pt: "Novo",
    es: "Nuevo"
  },
  "dashboard.technical": {
    en: "Technical",
    pt: "Técnico",
    es: "Técnico"
  },
  "dashboard.fundamentals": {
    en: "Fundamentals",
    pt: "Fundamentos",
    es: "Fundamentos"
  },
  "dashboard.analyzeCharts": {
    en: "Analyze Charts",
    pt: "Analisar Gráficos",
    es: "Analizar Gráficos"
  },
  "dashboard.commandCenter": {
    en: "Your trading command center",
    pt: "Seu centro de comando de trading",
    es: "Tu centro de comando de trading"
  },
  "dashboard.tradesAnalyzed": {
    en: "Scalp/Swing",
    pt: "Scalp/Swing",
    es: "Scalp/Swing"
  },
  "dashboard.winRate": {
    en: "Win Rate",
    pt: "Taxa de Acerto",
    es: "Tasa de Acierto"
  },
  "dashboard.profitFactor": {
    en: "Profit Factor",
    pt: "Fator de Lucro", 
    es: "Factor de Beneficio"
  },
  "dashboard.lessonsCompleted": {
    en: "Lessons Completed",
    pt: "Lições Concluídas",
    es: "Lecciones Completadas"
  },

  // Journal
  "journal.addTrade": {
    en: "Add Trade",
    pt: "Adicionar Trade",
    es: "Agregar Trade"
  },
  "journal.trackAnalyze": {
    en: "Track and analyze your trades to improve performance over time",
    pt: "Acompanhe e analise seus trades para melhorar o desempenho ao longo do tempo",
    es: "Rastrea y analiza tus operaciones para mejorar el rendimiento con el tiempo"
  },
  "journal.totalTrades": {
    en: "Total Trades",
    pt: "Total de Trades",
    es: "Total de Operaciones"
  },
  "journal.winRate": {
    en: "Win Rate",
    pt: "Taxa de Acerto",
    es: "Tasa de Acierto"
  },
  "journal.avgRR": {
    en: "Avg R:R",
    pt: "R:R Médio",
    es: "R:R Promedio"
  },
  "journal.totalPnL": {
    en: "Total P&L",
    pt: "P&L Total",
    es: "P&L Total"
  },
  "journal.recentTrades": {
    en: "Recent Trades",
    pt: "Trades Recentes",
    es: "Operaciones Recientes"
  },
  "journal.addNewTrade": {
    en: "Add New Trade",
    pt: "Adicionar Novo Trade",
    es: "Agregar Nueva Operación"
  },
  "journal.loadingTrades": {
    en: "Loading trades...",
    pt: "Carregando trades...",
    es: "Cargando operaciones..."
  },
  "journal.noTradesYet": {
    en: "No trades yet. Add your first trade to get started!",
    pt: "Nenhum trade ainda. Adicione seu primeiro trade para começar!",
    es: "Aún no hay operaciones. ¡Agrega tu primera operación para empezar!"
  },
  "journal.date": {
    en: "Date",
    pt: "Data",
    es: "Fecha"
  },
  "journal.asset": {
    en: "Asset",
    pt: "Ativo",
    es: "Activo"
  },
  "journal.type": {
    en: "Type",
    pt: "Tipo",
    es: "Tipo"
  },
  "journal.setup": {
    en: "Setup",
    pt: "Setup",
    es: "Configuración"
  },
  "journal.risk": {
    en: "Risk",
    pt: "Risco",
    es: "Riesgo"
  },
  "journal.result": {
    en: "Result",
    pt: "Resultado",
    es: "Resultado"
  },
  "journal.rr": {
    en: "R:R",
    pt: "R:R",
    es: "R:R"
  },
  "journal.actions": {
    en: "Actions",
    pt: "Ações",
    es: "Acciones"
  },
  "journal.delete": {
    en: "Delete",
    pt: "Excluir",
    es: "Eliminar"
  },

  // Features
  "features.aiAnalysis": {
    en: "AI Trade Analysis",
    pt: "Análise de Trade com IA",
    es: "Análisis de Trading con IA"
  },
  "features.aiAnalysisDesc": {
    en: "Advanced pattern recognition and market structure analysis",
    pt: "Reconhecimento avançado de padrões e análise de estrutura de mercado",
    es: "Reconocimiento avanzado de patrones y análisis de estructura de mercado"
  },
  "features.swingTrading": {
    en: "Swing Trading",
    pt: "Swing Trading",
    es: "Swing Trading"
  },
  "features.swingTradingDesc": {
    en: "Multi-day to multi-week trading opportunities analysis",
    pt: "Análise de oportunidades de negociação de vários dias a semanas",
    es: "Análisis de oportunidades de trading de varios días a semanas"
  },
  "features.scalpTrading": {
    en: "Scalp Trading",
    pt: "Scalp Trading",
    es: "Scalp Trading"
  },
  "features.scalpTradingDesc": {
    en: "Ultra-short term trading opportunities for quick profits",
    pt: "Oportunidades de negociação de curtíssimo prazo para lucros rápidos",
    es: "Oportunidades de trading ultra corto plazo para ganancias rápidas"
  },
  "features.priceAction": {
    en: "Price Action Analysis",
    pt: "Análise de Price Action",
    es: "Análisis de Price Action"
  },
  "features.priceActionDesc": {
    en: "Deep analysis of price movements and market psychology",
    pt: "Análise profunda dos movimentos de preços e psicologia do mercado",
    es: "Análisis profundo de movimientos de precios y psicología del mercado"
  },
  "features.riskManagement": {
    en: "Risk Management",
    pt: "Gerenciamento de Risco",
    es: "Gestión de Riesgo"
  },
  "features.riskManagementDesc": {
    en: "Advanced position sizing and risk calculation tools",
    pt: "Ferramentas avançadas de dimensionamento de posição e cálculo de risco",
    es: "Herramientas avanzadas de dimensionamiento de posición y cálculo de riesgo"
  },
  "features.journaling": {
    en: "Trade Journaling",
    pt: "Diário de Trading",
    es: "Diario de Trading"
  },
  "features.journalingDesc": {
    en: "Track and analyze your trading performance over time",
    pt: "Acompanhe e analise sua performance de trading ao longo do tempo",
    es: "Rastrea y analiza tu rendimiento de trading a lo largo del tiempo"
  },

  // Pricing
  "pricing.monthly": {
    en: "Monthly",
    pt: "Mensal",
    es: "Mensual"
  },
  "pricing.annually": {
    en: "Annually",
    pt: "Anual",
    es: "Anual"
  },
  "pricing.save": {
    en: "Save 20%",
    pt: "Economize 20%",
    es: "Ahorra 20%"
  },
  "pricing.getStarted": {
    en: "Get Started",
    pt: "Começar",
    es: "Empezar"
  },
  "pricing.popularPlan": {
    en: "Most Popular",
    pt: "Mais Popular",
    es: "Más Popular"
  },

  // Buttons & Actions
  "buttons.analyze": {
    en: "Analyze",
    pt: "Analisar",
    es: "Analizar"
  },
  "buttons.upload": {
    en: "Upload",
    pt: "Enviar",
    es: "Subir"
  },
  "buttons.calculate": {
    en: "Calculate",
    pt: "Calcular",
    es: "Calcular"
  },
  "buttons.viewDetails": {
    en: "View Details",
    pt: "Ver Detalhes",
    es: "Ver Detalles"
  },
  "buttons.exportJson": {
    en: "Export JSON",
    pt: "Exportar JSON",
    es: "Exportar JSON"
  },
  "buttons.addTrade": {
    en: "Add Trade",
    pt: "Adicionar Trade",
    es: "Agregar Trade"
  },
  "buttons.saveTrade": {
    en: "Save Trade",
    pt: "Salvar Trade",
    es: "Guardar Trade"
  },
  "buttons.deleteTrade": {
    en: "Delete Trade",
    pt: "Excluir Trade",
    es: "Eliminar Trade"
  },

  // Forms & Labels
  "forms.asset": {
    en: "Asset",
    pt: "Ativo",
    es: "Activo"
  },
  "forms.type": {
    en: "Type",
    pt: "Tipo",
    es: "Tipo"
  },
  "forms.setup": {
    en: "Setup",
    pt: "Configuração",
    es: "Configuración"
  },
  "forms.risk": {
    en: "Risk",
    pt: "Risco",
    es: "Riesgo"
  },
  "forms.result": {
    en: "Result",
    pt: "Resultado",
    es: "Resultado"
  },
  "forms.notes": {
    en: "Notes",
    pt: "Observações",
    es: "Notas"
  },
  "forms.date": {
    en: "Date",
    pt: "Data",
    es: "Fecha"
  },
  "forms.outcome": {
    en: "Outcome",
    pt: "Resultado",
    es: "Resultado"
  },
  "forms.accountBalance": {
    en: "Account Balance ($)",
    pt: "Saldo da Conta ($)",
    es: "Saldo de la Cuenta ($)"
  },
  "forms.riskPerTrade": {
    en: "Risk Per Trade (%)",
    pt: "Risco por Trade (%)",
    es: "Riesgo por Trade (%)"
  },
  "forms.stopLoss": {
    en: "Stop Loss (Points)",
    pt: "Stop Loss (Pontos)",
    es: "Stop Loss (Puntos)"
  },
  "forms.takeProfit": {
    en: "Take Profit (Points)",
    pt: "Take Profit (Pontos)",
    es: "Take Profit (Puntos)"
  },

  // Common
  "common.save": {
    en: "Save",
    pt: "Salvar",
    es: "Guardar"
  },
  "common.cancel": {
    en: "Cancel",
    pt: "Cancelar",
    es: "Cancelar"
  },
  "common.delete": {
    en: "Delete",
    pt: "Excluir",
    es: "Eliminar"
  },
  "common.edit": {
    en: "Edit",
    pt: "Editar",
    es: "Editar"
  },
  "common.loading": {
    en: "Loading...",
    pt: "Carregando...",
    es: "Cargando..."
  },
  "common.error": {
    en: "Error",
    pt: "Erro", 
    es: "Error"
  },
  "common.success": {
    en: "Success",
    pt: "Sucesso",
    es: "Éxito"
  },
  "common.yes": {
    en: "Yes",
    pt: "Sim",
    es: "Sí"
  },
  "common.no": {
    en: "No",
    pt: "Não",
    es: "No"
  },
  "common.win": {
    en: "Win",
    pt: "Ganho",
    es: "Ganancia"
  },
  "common.loss": {
    en: "Loss",
    pt: "Perda",
    es: "Pérdida"
  },
  "common.breakeven": {
    en: "Breakeven",
    pt: "Empate",
    es: "Empate"
  },

  // FAQ Questions
  "faq.q1": {
    en: "How accurate is the AI analysis?",
    pt: "Quão precisa é a análise por IA?",
    es: "¿Qué tan preciso es el análisis de IA?"
  },
  "faq.a1": {
    en: "Our AI model has been trained on millions of chart patterns and achieves 85%+ accuracy in pattern recognition. However, all analysis should be combined with your own research and risk management.",
    pt: "Nosso modelo de IA foi treinado em milhões de padrões de gráficos e atinge 85%+ de precisão no reconhecimento de padrões. No entanto, toda análise deve ser combinada com sua própria pesquisa e gerenciamento de risco.",
    es: "Nuestro modelo de IA ha sido entrenado en millones de patrones de gráficos y logra una precisión del 85%+ en el reconocimiento de patrones. Sin embargo, todo análisis debe combinarse con tu propia investigación y gestión de riesgo."
  },
  "faq.q2": {
    en: "Does it work for different trading styles?",
    pt: "Funciona para diferentes estilos de trading?",
    es: "¿Funciona para diferentes estilos de trading?"
  },
  "faq.a2": {
    en: "Yes! NEXTGREEN supports both swing trading (multi-day holds) and scalp trading (short-term moves). Our AI adapts its analysis based on the timeframe and style you specify.",
    pt: "Sim! O NEXTGREEN suporta tanto swing trading (posições de vários dias) quanto scalp trading (movimentos de curto prazo). Nossa IA adapta sua análise com base no timeframe e estilo que você especificar.",
    es: "¡Sí! NEXTGREEN soporta tanto swing trading (posiciones de varios días) como scalp trading (movimientos a corto plazo). Nuestra IA adapta su análisis según el marco temporal y estilo que especifiques."
  },
  "faq.q3": {
    en: "What markets are supported?",
    pt: "Quais mercados são suportados?",
    es: "¿Qué mercados son compatibles?"
  },
  "faq.a3": {
    en: "NEXTGREEN works with all markets including stocks, forex, crypto, commodities, and indices. Our AI recognizes universal chart patterns across all asset classes.",
    pt: "O NEXTGREEN funciona com todos os mercados incluindo ações, forex, crypto, commodities e índices. Nossa IA reconhece padrões universais de gráficos em todas as classes de ativos.",
    es: "NEXTGREEN funciona con todos los mercados incluyendo acciones, forex, crypto, materias primas e índices. Nuestra IA reconoce patrones universales de gráficos en todas las clases de activos."
  },

  // Trading Pages
  "trading.swingTrading": {
    en: "Swing Trading",
    pt: "Swing Trading",
    es: "Swing Trading"
  },
  "trading.scalpTrading": {
    en: "Scalp Trading", 
    pt: "Scalp Trading",
    es: "Scalp Trading"
  },
  "trading.notFinancialAdvice": {
    en: "Important: Not Financial Advice",
    pt: "Importante: Não é Consultoria Financeira",
    es: "Importante: No es Asesoría Financiera"
  },
  "trading.preTradeSetup": {
    en: "Pre-Trade Setup Calculator",
    pt: "Calculadora de Configuração Pré-Trade",
    es: "Calculadora de Configuración Pre-Trade"
  },
  "trading.chartAnalysisGuide": {
    en: "Chart Analysis Guide",
    pt: "Guia de Análise de Gráfico",
    es: "Guía de Análisis de Gráfico"
  },
  "trading.tradeSetup": {
    en: "Trade Setup",
    pt: "Configuração de Trade",
    es: "Configuración de Trade"
  },
  "trading.history": {
    en: "History",
    pt: "Histórico",
    es: "Historial"
  },
  "trading.recommended": {
    en: "Recommended",
    pt: "Recomendado",
    es: "Recomendado"
  },

  // Dashboard Specific
  "dashboard.tradingCommandCenter": {
    en: "Your trading command center",
    pt: "Seu centro de comando de trading",
    es: "Tu centro de comando de trading"
  },
  "dashboard.tradingTools": {
    en: "Trading Tools",
    pt: "Ferramentas de Trading",
    es: "Herramientas de Trading"
  },
  "dashboard.journalEntries": {
    en: "Journal Entries",
    pt: "Entradas do Diário",
    es: "Entradas del Diario"
  },
  "dashboard.learningCenter": {
    en: "Learning Center",
    pt: "Centro de Aprendizado",
    es: "Centro de Aprendizaje"
  },
  "dashboard.reviewTrades": {
    en: "Review Trades",
    pt: "Revisar Trades",
    es: "Revisar Trades"
  },
  "dashboard.tradingCommunity": {
    en: "Trading Community",
    pt: "Comunidade de Trading",
    es: "Comunidad de Trading"
  },
  "dashboard.weeklyAnalysis": {
    en: "Weekly Analysis",
    pt: "Análise Semanal",
    es: "Análisis Semanal"
  },
  "dashboard.newContent": {
    en: "New Content",
    pt: "Novo Conteúdo",
    es: "Nuevo Contenido"
  },
  "dashboard.tradingTips": {
    en: "Trading Tips",
    pt: "Dicas de Trading",
    es: "Consejos de Trading"
  },
  "dashboard.marketSentiment": {
    en: "Market sentiment analysis and weekly trends overview for informed trading decisions.",
    pt: "Análise de sentimento do mercado e visão geral das tendências semanais para decisões de trading informadas.",
    es: "Análisis del sentimiento del mercado y resumen de tendencias semanales para decisiones de trading informadas."
  },
  "dashboard.patternGuide": {
    en: "Latest pattern recognition guides and trading strategies to improve your analysis skills.",
    pt: "Guias mais recentes de reconhecimento de padrões e estratégias de trading para melhorar suas habilidades de análise.",
    es: "Guías más recientes de reconocimiento de patrones y estrategias de trading para mejorar tus habilidades de análisis."
  },

  // Testimonials
  "testimonials.quote1": {
    en: "NEXTGREEN's AI analysis has improved my win rate by 30%. The pattern recognition is incredibly accurate and saves me hours of manual analysis.",
    pt: "A análise por IA do NEXTGREEN melhorou minha taxa de acerto em 30%. O reconhecimento de padrões é incrivelmente preciso e me economiza horas de análise manual.",
    es: "El análisis de IA de NEXTGREEN ha mejorado mi tasa de acierto en un 30%. El reconocimiento de patrones es increíblemente preciso y me ahorra horas de análisis manual."
  },
  "testimonials.quote2": {
    en: "The risk management tools are game-changing. I never enter a trade without using NEXTGREEN's position calculator first.",
    pt: "As ferramentas de gerenciamento de risco são revolucionárias. Nunca entro em um trade sem usar primeiro a calculadora de posição do NEXTGREEN.",
    es: "Las herramientas de gestión de riesgo son revolucionarias. Nunca entro en una operación sin usar primero la calculadora de posición de NEXTGREEN."
  },
  "testimonials.name1": {
    en: "Marcus Johnson",
    pt: "Marcus Johnson",
    es: "Marcus Johnson"
  },
  "testimonials.role1": {
    en: "Day Trader",
    pt: "Day Trader",
    es: "Day Trader"
  },
  "testimonials.name2": {
    en: "Sarah Chen",
    pt: "Sarah Chen",
    es: "Sarah Chen"
  },
  "testimonials.role2": {
    en: "Swing Trader",
    pt: "Swing Trader",
    es: "Swing Trader"
  },
  "testimonials.verified": {
    en: "Verified",
    pt: "Verificado",
    es: "Verificado"
  },

  // Pricing Section
  "pricing.onePlan": {
    en: "One plan, unlimited possibilities",
    pt: "Um plano, possibilidades ilimitadas",
    es: "Un plan, posibilidades ilimitadas"
  },
  "pricing.proPlan": {
    en: "Pro Plan",
    pt: "Plano Pro",
    es: "Plan Pro"
  },
  "pricing.perMonth": {
    en: "/month",
    pt: "/mês",
    es: "/mes"
  },
  "pricing.tradeAsAPro": {
    en: "Everything you need to trade like a pro",
    pt: "Tudo o que você precisa para negociar como um profissional",
    es: "Todo lo que necesitas para operar como un profesional"
  },
  "pricing.startFreeTrial": {
    en: "Start Free Trial",
    pt: "Iniciar Teste Grátis",
    es: "Iniciar Prueba Gratis"
  },
  "pricing.feature1": {
    en: "Unlimited AI chart analysis",
    pt: "Análise ilimitada de gráficos por IA",
    es: "Análisis ilimitado de gráficos con IA"
  },
  "pricing.feature2": {
    en: "Swing & scalp trading patterns",
    pt: "Padrões de swing e scalp trading",
    es: "Patrones de swing y scalp trading"
  },
  "pricing.feature3": {
    en: "Advanced risk management",
    pt: "Gerenciamento de risco avançado",
    es: "Gestión de riesgo avanzada"
  },
  "pricing.feature4": {
    en: "Trade journaling system",
    pt: "Sistema de diário de trading",
    es: "Sistema de diario de trading"
  },
  "pricing.feature5": {
    en: "Learning center access",
    pt: "Acesso ao centro de aprendizado",
    es: "Acceso al centro de aprendizaje"
  },
  "pricing.feature6": {
    en: "Real-time market insights",
    pt: "Insights de mercado em tempo real",
    es: "Insights de mercado en tiempo real"
  },
  "pricing.feature7": {
    en: "Position calculator",
    pt: "Calculadora de posição",
    es: "Calculadora de posición"
  },
  "pricing.feature8": {
    en: "AI performance reviews",
    pt: "Avaliações de performance por IA",
    es: "Evaluaciones de rendimiento con IA"
  },

  // Footer
  "footer.tagline": {
    en: "AI mentorship. No gurus—just data.",
    pt: "Mentoria por IA. Sem gurus—apenas dados.",
    es: "Mentoría con IA. Sin gurús—solo datos."
  },
  "footer.links": {
    en: "Links",
    pt: "Links",
    es: "Enlaces"
  },
  "footer.home": {
    en: "Home",
    pt: "Início",
    es: "Inicio"
  },
  "footer.dashboard": {
    en: "Dashboard",
    pt: "Painel",
    es: "Panel"
  },
  "footer.terms": {
    en: "Terms",
    pt: "Termos",
    es: "Términos"
  },
  "footer.privacy": {
    en: "Privacy",
    pt: "Privacidade",
    es: "Privacidad"
  },
  "footer.connect": {
    en: "Connect",
    pt: "Conecte-se",
    es: "Conectar"
  },
  "footer.language": {
    en: "Language",
    pt: "Idioma",
    es: "Idioma"
  },
  "footer.copyright": {
    en: "© 2025 NEXTGREEN. All rights reserved.",
    pt: "© 2025 NEXTGREEN. Todos os direitos reservados.",
    es: "© 2025 NEXTGREEN. Todos los derechos reservados."
  },

  // Additional dashboard translations
  "dashboard.currentDate": {
    en: "Thursday, September 4",
    pt: "Quinta-feira, 4 de Setembro", 
    es: "Jueves, 4 de Septiembre"
  },
  "dashboard.tradersOnline": {
    en: "Traders Online",
    pt: "Traders Online",
    es: "Traders En Línea"
  },

  // Settings additional translations  
  "settings.accountCreatedDate": {
    en: "March 2024",
    pt: "Março 2024",
    es: "Marzo 2024"
  },
  "settings.journalEntries": {
    en: "Journal Entries",
    pt: "Entradas do Diário",
    es: "Entradas del Diario"
  },
  "settings.easternTime": {
    en: "UTC-5 (Eastern Time)",
    pt: "UTC-5 (Horário do Leste)",
    es: "UTC-5 (Hora del Este)"
  },
  "settings.pacificTime": {
    en: "UTC-8 (Pacific Time)", 
    pt: "UTC-8 (Horário do Pacífico)",
    es: "UTC-8 (Hora del Pacífico)"
  },
  "settings.greenwich": {
    en: "UTC+0 (Greenwich Mean Time)",
    pt: "UTC+0 (Horário de Greenwich)",
    es: "UTC+0 (Hora de Greenwich)"
  },
  "settings.centralEuropean": {
    en: "UTC+1 (Central European Time)",
    pt: "UTC+1 (Horário da Europa Central)",
    es: "UTC+1 (Hora de Europa Central)"
  },
  "settings.userPreferences": {
    en: "User Preferences",
    pt: "Preferências do Usuário",
    es: "Preferencias del Usuario"
  },
  "settings.language": {
    en: "Language",
    pt: "Idioma",
    es: "Idioma"
  },
  "settings.timezone": {
    en: "Timezone",
    pt: "Fuso Horário",
    es: "Zona Horaria"
  },
  "settings.displayCurrency": {
    en: "Display Currency",
    pt: "Moeda de Exibição",
    es: "Moneda de Visualización"
  },
  "settings.accountInfo": {
    en: "Account Information",
    pt: "Informações da Conta",
    es: "Información de la Cuenta"
  },
  "settings.accountCreated": {
    en: "Account Created",
    pt: "Conta Criada",
    es: "Cuenta Creada"
  },
  "settings.email": {
    en: "Email",
    pt: "Email",
    es: "Correo Electrónico"
  },
  "settings.name": {
    en: "Name",
    pt: "Nome",
    es: "Nombre"
  },
  "settings.currentMonth": {
    en: "This Month",
    pt: "Este Mês",
    es: "Este Mes"
  },
  "settings.dataManagement": {
    en: "Data Management",
    pt: "Gerenciamento de Dados",
    es: "Gestión de Datos"
  },
  "settings.clearLocalData": {
    en: "Clear Local Data",
    pt: "Limpar Dados Locais",
    es: "Limpiar Datos Locales"
  },
  "settings.clearDataDesc": {
    en: "Remove all locally stored analysis data and preferences.",
    pt: "Remover todos os dados de análise e preferências armazenados localmente.",
    es: "Eliminar todos los datos de análisis y preferencias almacenados localmente."
  },
  "settings.clearData": {
    en: "Clear Data",
    pt: "Limpar Dados",
    es: "Limpiar Datos"
  },
  "settings.exportData": {
    en: "Export Data",
    pt: "Exportar Dados",
    es: "Exportar Datos"
  },
  "settings.exportDataDesc": {
    en: "Download all your trading data and analysis history as JSON.",
    pt: "Baixar todos os seus dados de trading e histórico de análise como JSON.",
    es: "Descargar todos tus datos de trading e historial de análisis como JSON."
  },
  "settings.exportJSON": {
    en: "Export as JSON",
    pt: "Exportar como JSON",
    es: "Exportar como JSON"
  },
  "settings.manageAccount": {
    en: "Manage your account settings, preferences, and security options.",
    pt: "Gerencie as configurações, preferências e opções de segurança da sua conta.",
    es: "Gestiona la configuración, preferencias y opciones de seguridad de tu cuenta."
  },
  "settings.profileInfo": {
    en: "Profile Information",
    pt: "Informações do Perfil",
    es: "Información del Perfil"
  },
  "settings.enterName": {
    en: "Enter your full name",
    pt: "Digite seu nome completo",
    es: "Ingresa tu nombre completo"
  },
  "settings.enterEmail": {
    en: "Enter your email address",
    pt: "Digite seu endereço de email",
    es: "Ingresa tu dirección de email"
  },
  "settings.phone": {
    en: "Phone",
    pt: "Telefone",
    es: "Teléfono"
  },
  "settings.enterPhone": {
    en: "Enter your phone number",
    pt: "Digite seu número de telefone",
    es: "Ingresa tu número de teléfono"
  },
  "settings.saveProfile": {
    en: "Save Profile",
    pt: "Salvar Perfil",
    es: "Guardar Perfil"
  },
  "settings.savePreferences": {
    en: "Save Preferences",
    pt: "Salvar Preferências",
    es: "Guardar Preferencias"
  },
  "settings.tradingSettings": {
    en: "Trading Settings",
    pt: "Configurações de Trading",
    es: "Configuraciones de Trading"
  },
  "settings.riskPercentage": {
    en: "Percentage of account balance to risk per trade",
    pt: "Porcentagem do saldo da conta para arriscar por trade",
    es: "Porcentaje del saldo de la cuenta para arriesgar por operación"
  },
  "settings.balanceInfo": {
    en: "Your account balance for position sizing calculations",
    pt: "Saldo da sua conta para cálculos de tamanho de posição",
    es: "Saldo de tu cuenta para cálculos de tamaño de posición"
  },
  "settings.defaultTradingType": {
    en: "Default trading style for analysis",
    pt: "Estilo de trading padrão para análise",
    es: "Estilo de trading predeterminado para análisis"
  },
  "settings.saveTradingSettings": {
    en: "Save Trading Settings",
    pt: "Salvar Configurações de Trading",
    es: "Guardar Configuraciones de Trading"
  },
  "settings.changePassword": {
    en: "Change Password",
    pt: "Alterar Senha",
    es: "Cambiar Contraseña"
  },
  "settings.currentPassword": {
    en: "Current Password",
    pt: "Senha Atual",
    es: "Contraseña Actual"
  },
  "settings.newPassword": {
    en: "New Password",
    pt: "Nova Senha",
    es: "Nueva Contraseña"
  },
  "settings.confirmPassword": {
    en: "Confirm Password",
    pt: "Confirmar Senha",
    es: "Confirmar Contraseña"
  },
  "settings.enterCurrentPassword": {
    en: "Enter your current password",
    pt: "Digite sua senha atual",
    es: "Ingresa tu contraseña actual"
  },
  "settings.enterNewPassword": {
    en: "Enter your new password",
    pt: "Digite sua nova senha",
    es: "Ingresa tu nueva contraseña"
  },
  "settings.confirmNewPassword": {
    en: "Confirm your new password",
    pt: "Confirme sua nova senha",
    es: "Confirma tu nueva contraseña"
  },
  "settings.passwordMinLength": {
    en: "Minimum 6 characters required",
    pt: "Mínimo de 6 caracteres obrigatório",
    es: "Mínimo de 6 caracteres requerido"
  },
  "settings.updatePassword": {
    en: "Update Password",
    pt: "Atualizar Senha",
    es: "Actualizar Contraseña"
  },
  "settings.userId": {
    en: "User ID",
    pt: "ID do Usuário",
    es: "ID del Usuario"
  },
  "settings.accountRole": {
    en: "Account Role",
    pt: "Função da Conta",
    es: "Rol de la Cuenta"
  },
  "settings.accountStatus": {
    en: "Account Status",
    pt: "Status da Conta",
    es: "Estado de la Cuenta"
  },
  "settings.admin": {
    en: "Administrator",
    pt: "Administrador",
    es: "Administrador"
  },
  "settings.user": {
    en: "User",
    pt: "Usuário",
    es: "Usuario"
  },
  "settings.active": {
    en: "Active",
    pt: "Ativo",
    es: "Activo"
  },
  "settings.inactive": {
    en: "Inactive",
    pt: "Inativo",
    es: "Inactivo"
  },
  "settings.profileUpdated": {
    en: "Profile Updated",
    pt: "Perfil Atualizado",
    es: "Perfil Actualizado"
  },
  "settings.profileUpdatedDesc": {
    en: "Your profile information has been updated successfully.",
    pt: "Suas informações de perfil foram atualizadas com sucesso.",
    es: "Tu información de perfil ha sido actualizada exitosamente."
  },
  "settings.preferencesUpdated": {
    en: "Preferences Updated",
    pt: "Preferências Atualizadas",
    es: "Preferencias Actualizadas"
  },
  "settings.preferencesUpdatedDesc": {
    en: "Your preferences have been updated successfully.",
    pt: "Suas preferências foram atualizadas com sucesso.",
    es: "Tus preferencias han sido actualizadas exitosamente."
  },
  "settings.tradingSettingsUpdated": {
    en: "Trading Settings Updated",
    pt: "Configurações de Trading Atualizadas",
    es: "Configuraciones de Trading Actualizadas"
  },
  "settings.tradingSettingsUpdatedDesc": {
    en: "Your trading settings have been updated successfully.",
    pt: "Suas configurações de trading foram atualizadas com sucesso.",
    es: "Tus configuraciones de trading han sido actualizadas exitosamente."
  },
  "settings.passwordUpdated": {
    en: "Password Updated",
    pt: "Senha Atualizada",
    es: "Contraseña Actualizada"
  },
  "settings.passwordUpdatedDesc": {
    en: "Your password has been changed successfully.",
    pt: "Sua senha foi alterada com sucesso.",
    es: "Tu contraseña ha sido cambiada exitosamente."
  },
  "settings.updateError": {
    en: "Failed to update settings. Please try again.",
    pt: "Falha ao atualizar configurações. Tente novamente.",
    es: "Error al actualizar configuraciones. Inténtalo de nuevo."
  },
  "settings.passwordMismatch": {
    en: "Password confirmation does not match.",
    pt: "A confirmação da senha não confere.",
    es: "La confirmación de contraseña no coincide."
  },
  "settings.passwordTooShort": {
    en: "Password must be at least 6 characters long.",
    pt: "A senha deve ter pelo menos 6 caracteres.",
    es: "La contraseña debe tener al menos 6 caracteres."
  },
  "settings.passwordUpdateError": {
    en: "Failed to update password. Please try again.",
    pt: "Falha ao atualizar senha. Tente novamente.",
    es: "Error al actualizar contraseña. Inténtalo de nuevo."
  },
  "common.saving": {
    en: "Saving...",
    pt: "Salvando...",
    es: "Guardando..."
  },

  // Plans additional translations
  "plans.nextBillingDate": {
    en: "April 15, 2024",
    pt: "15 de Abril, 2024",
    es: "15 de Abril, 2024"
  },
  "plans.subscriptionPlans": {
    en: "Subscription Plans",
    pt: "Planos de Assinatura",
    es: "Planes de Suscripción"
  },
  "plans.manageSubscription": {
    en: "Manage Subscription",
    pt: "Gerenciar Assinatura",
    es: "Gestionar Suscripción"
  },
  "plans.currentPlan": {
    en: "Current Plan",
    pt: "Plano Atual",
    es: "Plan Actual"
  },
  "plans.currentlyOnPro": {
    en: "You're currently on the Pro plan",
    pt: "Você está atualmente no plano Pro",
    es: "Actualmente estás en el plan Pro"
  },
  "plans.proPlan": {
    en: "Pro Plan",
    pt: "Plano Pro",
    es: "Plan Pro"
  },
  "plans.nextBilling": {
    en: "Next Billing",
    pt: "Próxima Cobrança",
    es: "Próxima Facturación"
  },
  "plans.amount": {
    en: "Amount",
    pt: "Valor",
    es: "Cantidad"
  },
  "plans.status": {
    en: "Status",
    pt: "Status",
    es: "Estado"
  },
  "plans.active": {
    en: "Active",
    pt: "Ativo",
    es: "Activo"
  },
  "plans.upgradeAnnual": {
    en: "Upgrade to Annual",
    pt: "Atualizar para Anual",
    es: "Actualizar a Anual"
  },
  "plans.cancelSubscription": {
    en: "Cancel Subscription",
    pt: "Cancelar Assinatura",
    es: "Cancelar Suscripción"
  },
  "plans.tradesAnalyzed": {
    en: "Trades Analyzed",
    pt: "Trades Analisados",
    es: "Operaciones Analizadas"
  },
  "plans.unlimited": {
    en: "Unlimited",
    pt: "Ilimitado",
    es: "Ilimitado"
  },
  "plans.lessonsCompleted": {
    en: "Lessons Completed",
    pt: "Lições Concluídas",
    es: "Lecciones Completadas"
  },
  "plans.proPlanFeatures": {
    en: "Pro Plan Features",
    pt: "Recursos do Plano Pro",
    es: "Características del Plan Pro"
  },
  "plans.feature1": {
    en: "Unlimited chart analysis",
    pt: "Análise ilimitada de gráficos",
    es: "Análisis ilimitado de gráficos"
  },
  "plans.feature2": {
    en: "Advanced pattern recognition",
    pt: "Reconhecimento avançado de padrões",
    es: "Reconocimiento avanzado de patrones"
  },
  "plans.feature3": {
    en: "Real-time trading signals",
    pt: "Sinais de trading em tempo real",
    es: "Señales de trading en tiempo real"
  },
  "plans.feature4": {
    en: "Personalized risk management",
    pt: "Gestão de risco personalizada",
    es: "Gestión de riesgo personalizada"
  },
  "plans.feature5": {
    en: "Trading journal with analytics",
    pt: "Diário de trading com análises",
    es: "Diario de trading con análisis"
  },
  "plans.feature6": {
    en: "Educational content library",
    pt: "Biblioteca de conteúdo educacional",
    es: "Biblioteca de contenido educativo"
  },
  "plans.feature7": {
    en: "Priority customer support",
    pt: "Suporte prioritário ao cliente",
    es: "Soporte prioritario al cliente"
  },
  "plans.feature8": {
    en: "Mobile app access",
    pt: "Acesso ao aplicativo móvel",
    es: "Acceso a la aplicación móvil"
  },
  
  // Complete Plans Pricing
  "plans.freePlan": {
    en: "Free Plan",
    pt: "Plano Grátis",
    es: "Plan Gratuito"
  },
  "plans.freeDescription": {
    en: "Perfect to start your trading journey",
    pt: "Perfeito para começar sua jornada no trading",
    es: "Perfecto para comenzar tu viaje en trading"
  },
  "plans.freeFeature1": {
    en: "5 chart analyses per month",
    pt: "5 análises de gráfico por mês",
    es: "5 análisis de gráficos por mes"
  },
  "plans.freeFeature2": {
    en: "Basic trading signals",
    pt: "Sinais básicos de trading",
    es: "Señales básicas de trading"
  },
  "plans.freeFeature3": {
    en: "Educational content access",
    pt: "Acesso a conteúdo educacional",
    es: "Acceso a contenido educativo"
  },
  "plans.freeFeature4": {
    en: "Trade journal (limited)",
    pt: "Diário de trading (limitado)",
    es: "Diario de trading (limitado)"
  },
  "plans.mostPopular": {
    en: "Most Popular",
    pt: "Mais Popular",
    es: "Más Popular"
  },
  "plans.proDescription": {
    en: "Advanced tools for serious traders",
    pt: "Ferramentas avançadas para traders sérios",
    es: "Herramientas avanzadas para traders serios"
  },
  "plans.proFeature1": {
    en: "Unlimited chart analyses",
    pt: "Análises de gráfico ilimitadas",
    es: "Análisis de gráficos ilimitados"
  },
  "plans.proFeature2": {
    en: "Advanced AI pattern recognition",
    pt: "Reconhecimento de padrões IA avançado",
    es: "Reconocimiento de patrones IA avanzado"
  },
  "plans.proFeature3": {
    en: "Real-time market signals",
    pt: "Sinais de mercado em tempo real",
    es: "Señales de mercado en tiempo real"
  },
  "plans.proFeature4": {
    en: "Risk management calculator",
    pt: "Calculadora de gestão de risco",
    es: "Calculadora de gestión de riesgo"
  },
  "plans.proFeature5": {
    en: "Complete trading journal",
    pt: "Diário de trading completo",
    es: "Diario de trading completo"
  },
  "plans.proFeature6": {
    en: "Priority email support",
    pt: "Suporte prioritário por email",
    es: "Soporte prioritario por email"
  },
  "plans.upgradeToPro": {
    en: "Upgrade to Pro",
    pt: "Atualizar para Pro",
    es: "Actualizar a Pro"
  },
  "plans.premiumPlan": {
    en: "Premium Plan",
    pt: "Plano Premium",
    es: "Plan Premium"
  },
  "plans.premiumDescription": {
    en: "Everything you need for professional trading",
    pt: "Tudo que você precisa para trading profissional",
    es: "Todo lo que necesitas para trading profesional"
  },
  "plans.premiumFeature1": {
    en: "All Pro features included",
    pt: "Todos os recursos Pro incluídos",
    es: "Todas las características Pro incluidas"
  },
  "plans.premiumFeature2": {
    en: "Custom trading strategies",
    pt: "Estratégias de trading personalizadas",
    es: "Estrategias de trading personalizadas"
  },
  "plans.premiumFeature3": {
    en: "1-on-1 trading mentorship",
    pt: "Mentoria individual de trading",
    es: "Mentoría individual de trading"
  },
  "plans.premiumFeature4": {
    en: "Advanced market analytics",
    pt: "Analytics avançado de mercado",
    es: "Análisis avanzado de mercado"
  },
  "plans.premiumFeature5": {
    en: "Exclusive webinars & courses",
    pt: "Webinars e cursos exclusivos",
    es: "Webinars y cursos exclusivos"
  },
  "plans.premiumFeature6": {
    en: "WhatsApp support group",
    pt: "Grupo de suporte no WhatsApp",
    es: "Grupo de soporte en WhatsApp"
  },
  "plans.premiumFeature7": {
    en: "Custom indicators & tools",
    pt: "Indicadores e ferramentas personalizados",
    es: "Indicadores y herramientas personalizados"
  },
  "plans.premiumFeature8": {
    en: "API access for automation",
    pt: "Acesso API para automação",
    es: "Acceso API para automatización"
  },
  "plans.upgradeToPremium": {
    en: "Upgrade to Premium",
    pt: "Atualizar para Premium",
    es: "Actualizar a Premium"
  },
  "plans.annualDiscount": {
    en: "💰 Save 20% with Annual Plans",
    pt: "💰 Economize 20% com Planos Anuais",
    es: "💰 Ahorra 20% con Planes Anuales"
  },
  "plans.annualDiscountDescription": {
    en: "Get 2 months free when you choose annual billing for any plan",
    pt: "Ganhe 2 meses grátis ao escolher cobrança anual para qualquer plano",
    es: "Obtén 2 meses gratis al elegir facturación anual para cualquier plan"
  },
  "plans.viewAnnualPlans": {
    en: "View Annual Plans",
    pt: "Ver Planos Anuais",
    es: "Ver Planes Anuales"
  },

  // Trade Reviews
  "tradeReview.missingInfo": {
    en: "Missing Information",
    pt: "Informações Faltando",
    es: "Información Faltante"
  },
  "tradeReview.uploadAndDescribe": {
    en: "Please upload a chart image and describe your trade.",
    pt: "Por favor, faça upload de uma imagem do gráfico e descreva seu trade.",
    es: "Por favor, sube una imagen del gráfico y describe tu operación."
  },
  "tradeReview.analysisComplete": {
    en: "Trade Analysis Complete!",
    pt: "Análise de Trade Completa!",
    es: "¡Análisis de Operación Completo!"
  },
  "tradeReview.analysisCompletedDesc": {
    en: "Your trade review has been analyzed. Check the insights below.",
    pt: "Sua revisão de trade foi analisada. Confira os insights abaixo.",
    es: "Tu revisión de operación ha sido analizada. Revisa los insights a continuación."
  },
  "tradeReview.patternRecognition": {
    en: "Pattern Recognition",
    pt: "Reconhecimento de Padrões",
    es: "Reconocimiento de Patrones"
  },
  "tradeReview.identifyPatterns": {
    en: "Identify chart patterns",
    pt: "Identificar padrões de gráfico",
    es: "Identificar patrones de gráfico"
  },
  "tradeReview.personalizedAdvice": {
    en: "Personalized Advice",
    pt: "Conselhos Personalizados",
    es: "Consejos Personalizados"
  },
  "tradeReview.tailoredRecommendations": {
    en: "Get tailored recommendations",
    pt: "Obtenha recomendações personalizadas",
    es: "Obtén recomendaciones personalizadas"
  },
  "tradeReview.riskAnalysis": {
    en: "Risk Analysis",
    pt: "Análise de Risco",
    es: "Análisis de Riesgo"
  },
  "tradeReview.optimizeRisk": {
    en: "Optimize your risk/reward",
    pt: "Otimize seu risco/recompensa",
    es: "Optimiza tu riesgo/recompensa"
  },
  "tradeReview.uploadDesc": {
    en: "Upload your trade data or screenshots to get personalized feedback, performance metrics, and educational insights to improve your trading",
    pt: "Faça upload dos seus dados de trade ou capturas de tela para obter feedback personalizado, métricas de desempenho e insights educacionais para melhorar seu trading",
    es: "Sube tus datos de operación o capturas de pantalla para obtener feedback personalizado, métricas de rendimiento y insights educacionales para mejorar tu trading"
  },
  "tradeReview.tradeAnalysis": {
    en: "Trade Analysis",
    pt: "Análise de Trade",
    es: "Análisis de Operación"
  },
  "tradeReview.submitDesc": {
    en: "Submit your completed trade for AI-powered review and personalized improvement tips",
    pt: "Envie seu trade completo para revisão com IA e dicas de melhoria personalizadas",
    es: "Envía tu operación completa para revisión con IA y consejos de mejora personalizados"
  },
  "tradeReview.uploadImage": {
    en: "Upload Trade Image",
    pt: "Fazer Upload da Imagem do Trade",
    es: "Subir Imagen de la Operación"
  },
  "tradeReview.describeTrade": {
    en: "Describe Your Trade",
    pt: "Descreva Seu Trade",
    es: "Describe Tu Operación"
  },
  "tradeReview.placeholderDesc": {
    en: "Tell us about your trade setup, what you were thinking, and what happened...",
    pt: "Conte-nos sobre a configuração do seu trade, o que você estava pensando e o que aconteceu...",
    es: "Cuéntanos sobre la configuración de tu operación, qué estabas pensando y qué pasó..."
  },
  "tradeReview.outcome": {
    en: "Outcome",
    pt: "Resultado",
    es: "Resultado"
  },
  "tradeReview.win": {
    en: "Win",
    pt: "Ganho",
    es: "Ganancia"
  },
  "tradeReview.loss": {
    en: "Loss",
    pt: "Perda",
    es: "Pérdida"
  },
  "tradeReview.breakeven": {
    en: "Break Even",
    pt: "Empate",
    es: "Punto de Equilibrio"
  },
  "tradeReview.analyzing": {
    en: "Analyzing...",
    pt: "Analisando...",
    es: "Analizando..."
  },
  "tradeReview.analyzeMyTrade": {
    en: "Analyze My Trade",
    pt: "Analisar Meu Trade",
    es: "Analizar Mi Operación"
  },

  // Learning Center
  "learning.creatingLesson": {
    en: "Creating Custom Lesson",
    pt: "Criando Lição Personalizada",
    es: "Creando Lección Personalizada"
  },
  "learning.lessonReady": {
    en: "Lesson Ready!",
    pt: "Lição Pronta!",
    es: "¡Lección Lista!"
  },
  "learning.enterTopic": {
    en: "Enter a topic",
    pt: "Digite um tópico",
    es: "Ingresa un tema"
  },
  "learning.describeTopic": {
    en: "Please describe what you'd like to learn about.",
    pt: "Por favor, descreva sobre o que gostaria de aprender.",
    es: "Por favor, describe sobre qué te gustaría aprender."
  },
  "learning.generatingLesson": {
    en: "Generating personalized lesson",
    pt: "Gerando lição personalizada",
    es: "Generando lección personalizada"
  },
  "learning.lessonCreated": {
    en: "Your personalized trading lesson has been created.",
    pt: "Sua lição de trading personalizada foi criada.",
    es: "Tu lección de trading personalizada ha sido creada."
  },
  "learning.description": {
    en: "Personalized trading education and resources to enhance your trading skills",
    pt: "Educação de trading personalizada e recursos para aprimorar suas habilidades de trading",
    es: "Educación de trading personalizada y recursos para mejorar tus habilidades de trading"
  },
  "learning.aiMentor": {
    en: "AI Trading Mentor",
    pt: "Mentor de Trading com IA",
    es: "Mentor de Trading con IA"
  },
  "learning.mentorDesc": {
    en: "Get a custom lesson on any trading topic - just ask what you want to learn",
    pt: "Obtenha uma lição personalizada sobre qualquer tópico de trading - apenas pergunte o que deseja aprender",
    es: "Obtén una lección personalizada sobre cualquier tema de trading - solo pregunta qué quieres aprender"
  },
  "learning.placeholderExample": {
    en: "E.g., How to identify trend reversals, or RSI indicator strategy",
    pt: "Ex.: Como identificar reversões de tendência, ou estratégia do indicador RSI",
    es: "Ej.: Cómo identificar reversiones de tendencia, o estrategia del indicador RSI"
  },
  "learning.createLesson": {
    en: "Create Lesson",
    pt: "Criar Lição",
    es: "Crear Lección"
  },
  "learning.browseTopics": {
    en: "Browse Topics",
    pt: "Navegar Tópicos",
    es: "Explorar Temas"
  },
  "learning.categories": {
    en: "Categories",
    pt: "Categorias",
    es: "Categorías"
  },
  "learning.learnThisTopic": {
    en: "Learn This Topic",
    pt: "Aprender Este Tópico",
    es: "Aprender Este Tema"
  },
  "learning.startingLesson": {
    en: "Starting Lesson",
    pt: "Iniciando Lição",
    es: "Iniciando Lección"
  },
  "learning.openingLesson": {
    en: "Opening lesson",
    pt: "Abrindo lição",
    es: "Abriendo lección"
  },
  // Learning Topics - Categories
  "learning.category.technical": {
    en: "Technical",
    pt: "Técnico",
    es: "Técnico"
  },
  "learning.category.fundamentals": {
    en: "Fundamentals",
    pt: "Fundamentos",
    es: "Fundamentos"
  },
  "learning.category.psychology": {
    en: "Psychology",
    pt: "Psicologia",
    es: "Psicología"
  },
  "learning.difficulty.popular": {
    en: "Popular",
    pt: "Popular",
    es: "Popular"
  },
  // Learning Topics - Titles
  "learning.topic.technicalAnalysis": {
    en: "Introduction to Technical Analysis",
    pt: "Introdução à Análise Técnica",
    es: "Introducción al Análisis Técnico"
  },
  "learning.topic.candlestickPatterns": {
    en: "Candlestick Patterns Mastery",
    pt: "Domínio dos Padrões de Candlestick",
    es: "Dominio de Patrones de Velas"
  },
  "learning.topic.riskManagement": {
    en: "Risk Management Strategies",
    pt: "Estratégias de Gestão de Risco",
    es: "Estrategias de Gestión de Riesgo"
  },
  "learning.topic.tradingPsychology": {
    en: "Trading Psychology: Mastering Your Mind",
    pt: "Psicologia do Trading: Dominando Sua Mente",
    es: "Psicología del Trading: Dominando Tu Mente"
  },
  "learning.topic.supportResistance": {
    en: "Support and Resistance Trading Strategies",
    pt: "Estratégias de Trading com Suporte e Resistência",
    es: "Estrategias de Trading con Soporte y Resistencia"
  },
  "learning.topic.movingAverages": {
    en: "Moving Averages: Complete Trading Guide",
    pt: "Médias Móveis: Guia Completo de Trading",
    es: "Medias Móviles: Guía Completa de Trading"
  },
  "learning.topic.marketCycles": {
    en: "Understanding Market Cycles",
    pt: "Entendendo os Ciclos de Mercado",
    es: "Entendiendo los Ciclos del Mercado"
  },
  "learning.topic.volumeAnalysis": {
    en: "Volume Analysis for Traders",
    pt: "Análise de Volume para Traders",
    es: "Análisis de Volumen para Traders"
  },
  "learning.topic.tradingPlan": {
    en: "Developing a Profitable Trading Plan",
    pt: "Desenvolvendo um Plano de Trading Lucrativo",
    es: "Desarrollando un Plan de Trading Rentable"
  },
  "learning.topic.priceAction": {
    en: "Advanced Price Action Patterns",
    pt: "Padrões Avançados de Price Action",
    es: "Patrones Avanzados de Acción del Precio"
  },
  // Learning Topics - Descriptions
  "learning.desc.technicalAnalysis": {
    en: "Learn the fundamentals of chart patterns, indicators, and technical analysis principles for trading.",
    pt: "Aprenda os fundamentos dos padrões de gráficos, indicadores e princípios de análise técnica para trading.",
    es: "Aprende los fundamentos de patrones de gráficos, indicadores y principios de análisis técnico para trading."
  },
  "learning.desc.candlestickPatterns": {
    en: "Comprehensive guide to identifying and trading based on candlestick patterns.",
    pt: "Guia abrangente para identificar e negociar com base em padrões de candlestick.",
    es: "Guía completa para identificar y operar basándose en patrones de velas."
  },
  "learning.desc.riskManagement": {
    en: "Essential risk management principles to protect your capital and maximize returns.",
    pt: "Princípios essenciais de gestão de risco para proteger seu capital e maximizar retornos.",
    es: "Principios esenciales de gestión de riesgo para proteger tu capital y maximizar retornos."
  },
  "learning.desc.tradingPsychology": {
    en: "Overcome emotional trading and develop a disciplined trading mindset.",
    pt: "Supere o trading emocional e desenvolva uma mentalidade disciplinada de trading.",
    es: "Supera el trading emocional y desarrolla una mentalidad disciplinada de trading."
  },
  "learning.desc.supportResistance": {
    en: "Learn to identify and trade using support and resistance levels effectively.",
    pt: "Aprenda a identificar e negociar usando níveis de suporte e resistência efetivamente.",
    es: "Aprende a identificar y operar usando niveles de soporte y resistencia efectivamente."
  },
  "learning.desc.movingAverages": {
    en: "Master moving averages and learn powerful trading strategies using these indicators.",
    pt: "Domine as médias móveis e aprenda estratégias poderosas de trading usando esses indicadores.",
    es: "Domina las medias móviles y aprende estrategias poderosas de trading usando estos indicadores."
  },
  "learning.desc.marketCycles": {
    en: "Learn to identify and profit from market cycles in any financial market.",
    pt: "Aprenda a identificar e lucrar com ciclos de mercado em qualquer mercado financeiro.",
    es: "Aprende a identificar y obtener ganancias de los ciclos del mercado en cualquier mercado financiero."
  },
  "learning.desc.volumeAnalysis": {
    en: "How to use volume to confirm trends, reversals, and potential market moves.",
    pt: "Como usar volume para confirmar tendências, reversões e potenciais movimentos do mercado.",
    es: "Cómo usar el volumen para confirmar tendencias, reversiones y movimientos potenciales del mercado."
  },
  "learning.desc.tradingPlan": {
    en: "Step-by-step guide to creating and following a successful trading plan.",
    pt: "Guia passo a passo para criar e seguir um plano de trading bem-sucedido.",
    es: "Guía paso a paso para crear y seguir un plan de trading exitoso."
  },
  "learning.desc.priceAction": {
    en: "Master high-probability patterns that signal high-probability trades.",
    pt: "Domine padrões de alta probabilidade que sinalizam negociações de alta probabilidade.",
    es: "Domina patrones de alta probabilidad que señalan operaciones de alta probabilidad."
  },

  // Not Found page
  "notFound.title": {
    en: "404 Page Not Found",
    pt: "404 Página Não Encontrada",
    es: "404 Página No Encontrada"
  },
  "notFound.description": {
    en: "Did you forget to add the page to the router?",
    pt: "Você esqueceu de adicionar a página ao roteador?",
    es: "¿Olvidaste agregar la página al enrutador?"
  },

  // Trading page translations
  "trading.analysisComplete": {
    en: "Analysis Complete",
    pt: "Análise Completa",
    es: "Análisis Completo"
  },
  "trading.analysisResult": {
    en: "Your chart analysis has been completed successfully",
    pt: "Sua análise de gráfico foi concluída com sucesso",
    es: "Tu análisis de gráfico se ha completado exitosamente"
  },
  "trading.analysisFailed": {
    en: "Analysis Failed",
    pt: "Análise Falhou",
    es: "Análisis Falló"
  },
  "trading.analysisError": {
    en: "There was an error analyzing your chart. Please try again.",
    pt: "Houve um erro ao analisar seu gráfico. Tente novamente.",
    es: "Hubo un error al analizar tu gráfico. Intenta de nuevo."
  },
  "trading.swingDescription": {
    en: "Analyze swing trading opportunities with AI-powered pattern recognition for medium-term position trades lasting days to weeks",
    pt: "Analise oportunidades de swing trading com reconhecimento de padrões com IA para trades de posição de médio prazo durando dias a semanas",
    es: "Analiza oportunidades de swing trading con reconocimiento de patrones con IA para operaciones de posición a medio plazo que duran días a semanas"
  },
  "trading.chartAnalysisInfo": {
    en: "Chart Analysis Information",
    pt: "Informações de Análise de Gráfico",
    es: "Información de Análisis de Gráfico"
  },
  "trading.chartAnalysisDesc": {
    en: "Upload your charts for AI-powered technical analysis, pattern recognition, and trade recommendations based on proven swing trading strategies",
    pt: "Faça upload dos seus gráficos para análise técnica com IA, reconhecimento de padrões e recomendações de trade baseadas em estratégias comprovadas de swing trading",
    es: "Sube tus gráficos para análisis técnico con IA, reconocimiento de patrones y recomendaciones de operación basadas en estrategias probadas de swing trading"
  },
  "trading.noHistoryYet": {
    en: "No trading history yet. Start analyzing charts to build your trading record.",
    pt: "Ainda não há histórico de trading. Comece a analisar gráficos para construir seu registro de trading.",
    es: "Aún no hay historial de trading. Comienza a analizar gráficos para construir tu registro de trading."
  },
  "trading.startAnalyzing": {
    en: "Start analyzing charts to build your trading record.",
    pt: "Comece a analisar gráficos para construir seu registro de trading.",
    es: "Comienza a analizar gráficos para construir tu registro de trading."
  },
  "trading.analysisHistory": {
    en: "Analysis History",
    pt: "Histórico de Análises",
    es: "Historial de Análisis"
  },
  "trading.swingTips": {
    en: "Swing Trading Tips",
    pt: "Dicas de Swing Trading",
    es: "Consejos de Swing Trading"
  },
  "trading.swingTip1": {
    en: "Focus on daily and 4-hour timeframes for better swing opportunities",
    pt: "Foque nos timeframes diário e de 4 horas para melhores oportunidades de swing",
    es: "Enfócate en marcos temporales diarios y de 4 horas para mejores oportunidades de swing"
  },
  "trading.swingTip2": {
    en: "Use support and resistance levels to plan entry and exit points",
    pt: "Use níveis de suporte e resistência para planejar pontos de entrada e saída",
    es: "Usa niveles de soporte y resistencia para planificar puntos de entrada y salida"
  },
  "trading.swingTip3": {
    en: "Set stop-losses at 2-3% below key support levels for risk management",
    pt: "Defina stop-losses de 2-3% abaixo dos níveis de suporte principais para gestão de risco",
    es: "Establece stop-losses del 2-3% por debajo de los niveles clave de soporte para gestión de riesgo"
  },
  "trading.scalpDescription": {
    en: "Fast-paced scalping opportunities with AI-powered pattern recognition for short-term trades lasting minutes to hours",
    pt: "Oportunidades de scalping de ritmo acelerado com reconhecimento de padrões com IA para trades de curto prazo durando minutos a horas",
    es: "Oportunidades de scalping de ritmo acelerado con reconocimiento de patrones con IA para operaciones a corto plazo que duran minutos a horas"
  },
  "trading.scalpTips": {
    en: "Scalping Tips", 
    pt: "Dicas de Scalping",
    es: "Consejos de Scalping"
  },
  "trading.scalpTip1": {
    en: "Focus on 1-minute and 5-minute timeframes for quick scalping opportunities",
    pt: "Foque nos timeframes de 1 minuto e 5 minutos para oportunidades rápidas de scalping",
    es: "Enfócate en marcos temporales de 1 minuto y 5 minutos para oportunidades rápidas de scalping"
  },
  "trading.scalpTip2": {
    en: "Use tight stop-losses and quick profit-taking for effective risk management",
    pt: "Use stop-losses apertados e tomada rápida de lucros para gestão eficaz de risco",
    es: "Usa stop-losses ajustados y toma rápida de ganancias para gestión efectiva del riesgo"
  },
  "trading.scalpTip3": {
    en: "Monitor volume and price action closely for high-probability entry points",
    pt: "Monitore volume e ação de preço de perto para pontos de entrada de alta probabilidade",
    es: "Monitorea el volumen y la acción del precio de cerca para puntos de entrada de alta probabilidad"
  },

  // Financial Disclaimer
  "disclaimer.title": {
    en: "Important: Not Financial Advice",
    pt: "Importante: Não é Aconselhamento Financeiro",
    es: "Importante: No es Asesoramiento Financiero"
  },
  "disclaimer.description": {
    en: "All analysis provided is for educational and informational purposes only. Trading involves risk. Always conduct your own research and consider consulting a financial advisor before making investment decisions.",
    pt: "Todas as análises fornecidas são apenas para fins educacionais e informativos. Trading envolve risco. Sempre conduza sua própria pesquisa e considere consultar um consultor financeiro antes de tomar decisões de investimento.",
    es: "Todos los análisis proporcionados son solo para fines educativos e informativos. El trading involucra riesgo. Siempre realiza tu propia investigación y considera consultar a un asesor financiero antes de tomar decisiones de inversión."
  },

  // Risk Calculator
  "riskCalc.title": {
    en: "Pre-Trade Setup Calculator",
    pt: "Calculadora de Configuração Pré-Trade",
    es: "Calculadora de Configuración Pre-Operación"
  },
  "riskCalc.description": {
    en: "Set your risk parameters for trade analysis",
    pt: "Configure seus parâmetros de risco para análise de trade",
    es: "Configura tus parámetros de riesgo para análisis de operación"
  },
  "riskCalc.accountBalance": {
    en: "Account Balance ($)",
    pt: "Saldo da Conta ($)",
    es: "Saldo de la Cuenta ($)"
  },
  "riskCalc.riskPerTrade": {
    en: "Risk Per Trade (%)",
    pt: "Risco Por Trade (%)",
    es: "Riesgo Por Operación (%)"
  },
  "riskCalc.recommended": {
    en: "Recommended",
    pt: "Recomendado",
    es: "Recomendado"
  },
  "riskCalc.swingRecommended": {
    en: "1.5% for 4-hour",
    pt: "1,5% para 4 horas",
    es: "1.5% para 4 horas"
  },
  "riskCalc.scalpRecommended": {
    en: "0.25% for 1-min scalping",
    pt: "0,25% para scalping de 1 min",
    es: "0.25% para scalping de 1 min"
  },
  "riskCalc.stopLoss": {
    en: "Stop Loss (Points)",
    pt: "Stop Loss (Pontos)",
    es: "Stop Loss (Puntos)"
  },
  "riskCalc.swingStopLoss": {
    en: "15 points (1.5×ATR for 4-hour)",
    pt: "15 pontos (1,5×ATR para 4 horas)",
    es: "15 puntos (1.5×ATR para 4 horas)"
  },
  "riskCalc.scalpStopLoss": {
    en: "5 points (0.5×ATR for 1-min)",
    pt: "5 pontos (0,5×ATR para 1 min)",
    es: "5 puntos (0.5×ATR para 1 min)"
  },
  "riskCalc.takeProfit": {
    en: "Take Profit (Points)",
    pt: "Take Profit (Pontos)",
    es: "Take Profit (Puntos)"
  },
  "riskCalc.autoCalculated": {
    en: "Auto-calculated at 2:1 risk-reward",
    pt: "Auto-calculado em 2:1 risco-recompensa",
    es: "Auto-calculado en 2:1 riesgo-recompensa"
  },
  "riskCalc.positionSize": {
    en: "Position Size",
    pt: "Tamanho da Posição",
    es: "Tamaño de Posición"
  },
  "riskCalc.shares": {
    en: "shares",
    pt: "ações",
    es: "acciones"
  },
  "riskCalc.riskAmount": {
    en: "Risk Amount",
    pt: "Valor do Risco",
    es: "Cantidad de Riesgo"
  },

  // Chart Upload
  "chartUpload.selectImageFile": {
    en: "Please select an image file",
    pt: "Por favor, selecione um arquivo de imagem",
    es: "Por favor, selecciona un archivo de imagen"
  },
  "chartUpload.fileSizeLimit": {
    en: "File size must be less than 5MB",
    pt: "O tamanho do arquivo deve ser menor que 5MB",
    es: "El tamaño del archivo debe ser menor a 5MB"
  },
  "chartUpload.chartPreview": {
    en: "Chart preview",
    pt: "Visualização do gráfico",
    es: "Vista previa del gráfico"
  },
  "chartUpload.title": {
    en: "Upload Chart Image",
    pt: "Fazer Upload da Imagem do Gráfico",
    es: "Subir Imagen del Gráfico"
  },
  "chartUpload.dragDrop": {
    en: "Drag & drop your trading chart screenshot here, or click to browse",
    pt: "Arraste e solte sua captura de tela do gráfico de trading aqui, ou clique para navegar",
    es: "Arrastra y suelta tu captura de pantalla del gráfico de trading aquí, o haz clic para explorar"
  },
  "chartUpload.selectImage": {
    en: "Select Image",
    pt: "Selecionar Imagem",
    es: "Seleccionar Imagen"
  },
  "chartUpload.supportedFormats": {
    en: "Supported formats: JPG, PNG, GIF • Max size: 5MB",
    pt: "Formatos suportados: JPG, PNG, GIF • Tamanho máximo: 5MB",
    es: "Formatos soportados: JPG, PNG, GIF • Tamaño máximo: 5MB"
  },
  "chartUpload.file": {
    en: "File",
    pt: "Arquivo",
    es: "Archivo"
  },
  "chartUpload.size": {
    en: "Size",
    pt: "Tamanho",
    es: "Tamaño"
  },
  "chartUpload.analyzing": {
    en: "Analyzing...",
    pt: "Analisando...",
    es: "Analizando..."
  },
  "chartUpload.analyzeChart": {
    en: "Analyze Chart",
    pt: "Analisar Gráfico",
    es: "Analizar Gráfico"
  },
  "chartUpload.pasteTip": {
    en: "💡 Tip: You can also paste (Ctrl+V) a copied image!",
    pt: "💡 Dica: Você também pode colar (Ctrl+V) uma imagem copiada!",
    es: "💡 Consejo: ¡También puedes pegar (Ctrl+V) una imagen copiada!"
  },

  // Tour translations
  "tour.welcome.title": {
    en: "Welcome to NEXTGREEN! 🚀",
    pt: "Bem-vindo ao NEXTGREEN! 🚀",
    es: "¡Bienvenido a NEXTGREEN! 🚀"
  },
  "tour.welcome.content": {
    en: "Let's take a complete tour of the platform! You'll learn how to use all the features in practice.",
    pt: "Vamos fazer um tour completo pela plataforma! Você vai aprender como usar todas as funcionalidades na prática.",
    es: "¡Hagamos un recorrido completo por la plataforma! Aprenderás cómo usar todas las funcionalidades en la práctica."
  },
  "tour.sidebar.title": {
    en: "Main Navigation",
    pt: "Navegação Principal",
    es: "Navegación Principal"
  },
  "tour.sidebar.content": {
    en: "This is the sidebar with all platform functionalities. Use it to navigate between different sections.",
    pt: "Esta é a barra lateral com todas as funcionalidades da plataforma. Use ela para navegar entre as diferentes seções.",
    es: "Esta es la barra lateral con todas las funcionalidades de la plataforma. Úsala para navegar entre las diferentes secciones."
  },
  "tour.dashboardStats.title": {
    en: "Your Statistics",
    pt: "Suas Estatísticas",
    es: "Tus Estadísticas"
  },
  "tour.dashboardStats.content": {
    en: "Here you see a summary of your performance: total analyses, win rate, P&L and other important metrics.",
    pt: "Aqui você vê um resumo da sua performance: total de análises, taxa de acerto, P&L e outras métricas importantes.",
    es: "Aquí ves un resumen de tu rendimiento: total de análisis, tasa de aciertos, P&L y otras métricas importantes."
  },
  "tour.recentAnalyses.title": {
    en: "Recent Analyses",
    pt: "Análises Recentes",
    es: "Análisis Recientes"
  },
  "tour.recentAnalyses.content": {
    en: "This section shows your most recent analyses with signals, confidence levels and patterns identified by AI.",
    pt: "Esta seção mostra suas análises mais recentes com sinais, níveis de confiança e padrões identificados pela IA.",
    es: "Esta sección muestra tus análisis más recientes con señales, niveles de confianza y patrones identificados por IA."
  },
  "tour.swingTradingNav.title": {
    en: "Swing Trading Analysis",
    pt: "Análise de Swing Trading",
    es: "Análisis de Swing Trading"
  },
  "tour.swingTradingNav.content": {
    en: "Now let's go to the Swing Trading section, where you can upload charts for AI analysis.",
    pt: "Agora vamos para a seção de Swing Trading, onde você pode fazer upload de gráficos para análise da IA.",
    es: "Ahora vamos a la sección de Swing Trading, donde puedes subir gráficos para análisis de IA."
  },
  "tour.fileUpload.title": {
    en: "Chart Upload",
    pt: "Upload de Gráficos",
    es: "Subida de Gráficos"
  },
  "tour.fileUpload.content": {
    en: "Here you upload your charts. AI will automatically analyze and identify patterns, levels and signals.",
    pt: "Aqui você faz upload dos seus gráficos. A IA analisará automaticamente e identificará padrões, níveis e sinais.",
    es: "Aquí subes tus gráficos. La IA analizará automáticamente e identificará patrones, niveles y señales."
  },
  "tour.courseCompletion.title": {
    en: "Congratulations! Tour Complete 🎉",
    pt: "Parabéns! Tour Completo 🎉",
    es: "¡Felicitaciones! Tour Completo 🎉"
  },
  "tour.courseCompletion.content": {
    en: "You completed the platform tour! Now you know all the functionalities. The course 'How to Use the Platform' has been marked as completed. Keep exploring and good luck with your trades!",
    pt: "Você completou o tour pela plataforma! Agora você conhece todas as funcionalidades. O curso 'Como Usar a Plataforma' foi marcado como concluído. Continue explorando e boa sorte nos seus trades!",
    es: "¡Completaste el recorrido por la plataforma! Ahora conoces todas las funcionalidades. El curso 'Cómo Usar la Plataforma' ha sido marcado como completado. ¡Sigue explorando y buena suerte con tus operaciones!"
  },
  "tour.buttons.previous": {
    en: "Prev",
    pt: "Ant",
    es: "Ant"
  },
  "tour.buttons.next": {
    en: "Next",
    pt: "Próx",
    es: "Sig"
  },
  "tour.buttons.finish": {
    en: "Finish",
    pt: "Fim",
    es: "Fin"
  },
  "tour.analysisResults.title": {
    en: "Analysis Results",
    pt: "Resultados da Análise",
    es: "Resultados del Análisis"
  },
  "tour.analysisResults.content": {
    en: "After upload, results appear here: signal (BUY/SELL), confidence, identified pattern and important levels.",
    pt: "Após o upload, os resultados aparecem aqui: sinal (BUY/SELL), confiança, padrão identificado e níveis importantes.",
    es: "Después de subir, los resultados aparecen aquí: señal (BUY/SELL), confianza, patrón identificado y niveles importantes."
  },
  "tour.tradeReviewsNav.title": {
    en: "Trade Reviews",
    pt: "Revisão de Trades",
    es: "Revisión de Operaciones"
  },
  "tour.tradeReviewsNav.content": {
    en: "Let's now go to Trade Reviews, where you can analyze executed trades and receive educational feedback.",
    pt: "Vamos agora para Trade Reviews, onde você pode analisar trades já executados e receber feedback educativo.",
    es: "Vamos ahora a Revisión de Operaciones, donde puedes analizar operaciones ejecutadas y recibir retroalimentación educativa."
  },
  "tour.tradeDirection.title": {
    en: "Trade Direction",
    pt: "Direção do Trade",
    es: "Dirección de la Operación"
  },
  "tour.tradeDirection.content": {
    en: "For Trade Reviews, you need to inform if it was a BUY or SELL operation. This helps AI give more accurate feedback.",
    pt: "Para Trade Reviews, você precisa informar se foi uma operação de COMPRA ou VENDA. Isso ajuda a IA a dar feedback mais preciso.",
    es: "Para Revisión de Operaciones, necesitas informar si fue una operación de COMPRA o VENTA. Esto ayuda a la IA a dar retroalimentación más precisa."
  },
  "tour.tradeComment.title": {
    en: "Trade Comment",
    pt: "Comentário do Trade",
    es: "Comentario de la Operación"
  },
  "tour.tradeComment.content": {
    en: "Add details about your trade: why you entered, what you saw on the chart, result obtained. More context = better feedback!",
    pt: "Adicione detalhes sobre sua operação: por que entrou, o que viu no gráfico, resultado obtido. Mais contexto = melhor feedback!",
    es: "Agrega detalles sobre tu operación: por qué entraste, qué viste en el gráfico, resultado obtenido. ¡Más contexto = mejor retroalimentación!"
  },
  "tour.scalpingNav.title": {
    en: "Scalping Analysis",
    pt: "Análise de Scalping",
    es: "Análisis de Scalping"
  },
  "tour.scalpingNav.content": {
    en: "The Scalping section is similar to Swing Trading, but focused on high-frequency operations and smaller timeframes.",
    pt: "A seção de Scalping é similar ao Swing Trading, mas focada em operações de alta frequência e timeframes menores.",
    es: "La sección de Scalping es similar al Swing Trading, pero enfocada en operaciones de alta frecuencia y marcos de tiempo más pequeños."
  },
  "tour.learningCenterNav.title": {
    en: "Learning Center",
    pt: "Centro de Aprendizagem",
    es: "Centro de Aprendizaje"
  },
  "tour.learningCenterNav.content": {
    en: "Finally, we have the Learning Center with structured mini courses and quick topics for your development.",
    pt: "Por último, temos o Centro de Aprendizagem com mini cursos estruturados e tópicos rápidos para seu desenvolvimento.",
    es: "Finalmente, tenemos el Centro de Aprendizaje con mini cursos estructurados y temas rápidos para tu desarrollo."
  }
};

export function translate(key: string, language: Language): string {
  return translations[key]?.[language] || key;
}

export function getLanguageLabel(lang: Language): string {
  const labels = {
    en: "English",
    pt: "Português", 
    es: "Español"
  };
  return labels[lang];
}

export function getCurrencySymbol(currency: string): string {
  const symbols = {
    USD: "$",
    BRL: "R$",
    EUR: "€"
  };
  return symbols[currency as keyof typeof symbols] || currency;
}

export function formatCurrency(amount: number, currency: string): string {
  const symbol = getCurrencySymbol(currency);
  return `${symbol}${amount.toFixed(2)}`;
}
