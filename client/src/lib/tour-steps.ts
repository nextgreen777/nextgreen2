import { TourStep } from '@/contexts/tour-context';

export const PLATFORM_TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Bem-vindo ao NEXTGREEN! 🚀',
    content: 'Vamos fazer um tour completo pela plataforma! Você vai aprender como usar todas as funcionalidades na prática.',
    page: '/dashboard',
    position: 'bottom'
  },
  {
    id: 'sidebar',
    title: 'Navegação Principal',
    content: 'Esta é a barra lateral com todas as funcionalidades da plataforma. Use ela para navegar entre as diferentes seções.',
    page: '/dashboard',
    target: 'nav[role="navigation"]',
    position: 'right',
    waitForElement: true
  },
  {
    id: 'dashboard-stats',
    title: 'Suas Estatísticas',
    content: 'Aqui você vê um resumo da sua performance: total de análises, taxa de acerto, P&L e outras métricas importantes.',
    page: '/dashboard',
    target: '[data-testid="stats-overview"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'recent-analyses',
    title: 'Análises Recentes',
    content: 'Esta seção mostra suas análises mais recentes com sinais, níveis de confiança e padrões identificados pela IA.',
    page: '/dashboard',
    target: '[data-testid="recent-analyses"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'swing-trading-nav',
    title: 'Análise de Swing Trading',
    content: 'Agora vamos para a seção de Swing Trading, onde você pode fazer upload de gráficos para análise da IA.',
    page: '/swing-trading',
    target: '[data-testid="upload-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'file-upload',
    title: 'Upload de Gráficos',
    content: 'Aqui você faz upload dos seus gráficos. A IA analisará automaticamente e identificará padrões, níveis e sinais.',
    page: '/swing-trading',
    target: '[data-testid="file-input"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'analysis-results',
    title: 'Resultados da Análise',
    content: 'Após o upload, os resultados aparecem aqui: sinal (BUY/SELL), confiança, padrão identificado e níveis importantes.',
    page: '/swing-trading',
    target: '[data-testid="analysis-results"]',
    position: 'top',
    waitForElement: true
  },
  {
    id: 'trade-reviews-nav',
    title: 'Revisão de Trades',
    content: 'Vamos agora para Trade Reviews, onde você pode analisar trades já executados e receber feedback educativo.',
    page: '/trade-reviews',
    target: '[data-testid="trade-form"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'trade-direction',
    title: 'Direção do Trade',
    content: 'Para Trade Reviews, você precisa informar se foi uma operação de COMPRA ou VENDA. Isso ajuda a IA a dar feedback mais preciso.',
    page: '/trade-reviews',
    target: '[data-testid="direction-select"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'trade-comment',
    title: 'Comentário do Trade',
    content: 'Adicione detalhes sobre sua operação: por que entrou, o que viu no gráfico, resultado obtido. Mais contexto = melhor feedback!',
    page: '/trade-reviews',
    target: '[data-testid="comment-textarea"]',
    position: 'top',
    waitForElement: true
  },
  {
    id: 'scalping-nav',
    title: 'Análise de Scalping',
    content: 'A seção de Scalping é similar ao Swing Trading, mas focada em operações de alta frequência e timeframes menores.',
    page: '/scalp-trading',
    target: '[data-testid="upload-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'learning-center-nav',
    title: 'Centro de Aprendizagem',
    content: 'Por último, temos o Centro de Aprendizagem com mini cursos estruturados e tópicos rápidos para seu desenvolvimento.',
    page: '/learning',
    target: '[data-testid="mini-courses-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'course-completion',
    title: 'Parabéns! Tour Completo 🎉',
    content: 'Você completou o tour pela plataforma! Agora você conhece todas as funcionalidades. O curso "Como Usar a Plataforma" foi marcado como concluído. Continue explorando e boa sorte nos seus trades!',
    page: '/learning',
    target: '[data-testid="button-start-course-0"]',
    position: 'bottom'
  }
];