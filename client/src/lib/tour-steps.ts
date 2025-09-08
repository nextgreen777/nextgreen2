import { TourStep } from '@/contexts/tour-context';

// Function to get translated tour steps
export const getPlatformTourSteps = (t: (key: string) => string, isMobile?: boolean): TourStep[] => [
  {
    id: 'welcome',
    title: t('tour.welcome.title'),
    content: t('tour.welcome.content'),
    page: '/dashboard',
    position: 'bottom'
  },
  {
    id: 'sidebar',
    title: t('tour.sidebar.title'),
    content: t('tour.sidebar.content'),
    page: '/dashboard',
    target: isMobile ? '#mobile-menu-button' : '[data-testid="desktop-sidebar"]',
    position: isMobile ? 'bottom' : 'right',
    waitForElement: true
  },
  {
    id: 'dashboard-stats',
    title: t('tour.dashboardStats.title'),
    content: t('tour.dashboardStats.content'),
    page: '/dashboard',
    target: '[data-testid="stats-overview"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'recent-analyses',
    title: t('tour.recentAnalyses.title'),
    content: t('tour.recentAnalyses.content'),
    page: '/dashboard',
    target: '[data-testid="recent-analyses"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'swing-trading-nav',
    title: t('tour.swingTradingNav.title'),
    content: t('tour.swingTradingNav.content'),
    page: '/swing-trading',
    target: '[data-testid="upload-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'file-upload',
    title: t('tour.fileUpload.title'),
    content: t('tour.fileUpload.content'),
    page: '/swing-trading',
    target: '[data-testid="input-file"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'analysis-results',
    title: t('tour.analysisResults.title'),
    content: t('tour.analysisResults.content'),
    page: '/swing-trading',
    target: '[data-testid="analysis-results"]',
    position: 'top',
    waitForElement: true
  },
  {
    id: 'trade-reviews-nav',
    title: t('tour.tradeReviewsNav.title'),
    content: t('tour.tradeReviewsNav.content'),
    page: '/trade-reviews',
    target: '[data-testid="trade-form"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'trade-direction',
    title: t('tour.tradeDirection.title'),
    content: t('tour.tradeDirection.content'),
    page: '/trade-reviews',
    target: '[data-testid="direction-select"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'trade-comment',
    title: t('tour.tradeComment.title'),
    content: t('tour.tradeComment.content'),
    page: '/trade-reviews',
    target: '[data-testid="comment-textarea"]',
    position: 'top',
    waitForElement: true
  },
  {
    id: 'scalping-nav',
    title: t('tour.scalpingNav.title'),
    content: t('tour.scalpingNav.content'),
    page: '/scalp-trading',
    target: '[data-testid="upload-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'learning-center-nav',
    title: t('tour.learningCenterNav.title'),
    content: t('tour.learningCenterNav.content'),
    page: '/learning',
    target: '[data-testid="mini-courses-section"]',
    position: 'bottom',
    waitForElement: true
  },
  {
    id: 'course-completion',
    title: t('tour.courseCompletion.title'),
    content: t('tour.courseCompletion.content'),
    page: '/learning',
    target: '[data-testid="button-start-course-0"]',
    position: 'bottom'
  }
];

// Backward compatibility - create a Portuguese version as default
export const PLATFORM_TOUR_STEPS = getPlatformTourSteps((key: string) => {
  const translations = {
    'tour.welcome.title': 'Bem-vindo ao NEXTGREEN! 🚀',
    'tour.welcome.content': 'Vamos fazer um tour completo pela plataforma! Você vai aprender como usar todas as funcionalidades na prática.',
    // Add more if needed as fallback...
  } as any;
  return translations[key] || key;
});