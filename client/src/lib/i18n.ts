export type Language = "en" | "pt" | "es";

interface Translations {
  [key: string]: {
    [lang in Language]: string;
  };
}

export const translations: Translations = {
  // Navigation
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
  "dashboard.commandCenter": {
    en: "Your trading command center",
    pt: "Seu centro de comando de trading",
    es: "Tu centro de comando de trading"
  },
  "dashboard.tradesAnalyzed": {
    en: "Trades Analyzed",
    pt: "Trades Analisados",
    es: "Operaciones Analizadas"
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
