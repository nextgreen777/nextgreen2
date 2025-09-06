import { useEffect, useCallback } from 'react';
import { metaPixel, type MetaPixelEvent } from '@/services/metaPixel';
import { useLocation } from 'wouter';

// Hook para integração com Meta Pixel
export function useMetaPixel(pixelId?: string) {
  const [location] = useLocation();

  // Inicializar Meta Pixel com Pixel ID real
  useEffect(() => {
    const realPixelId = pixelId || import.meta.env.VITE_META_PIXEL_ID || '974478474805521';
    metaPixel.initialize(realPixelId);
    // Detectar ambiente de desenvolvimento de forma mais robusta
    const isDev = window.location.hostname === 'localhost' || 
                  window.location.hostname.includes('127.0.0.1') || 
                  window.location.hostname.includes('.replit.dev') ||
                  window.location.hostname.includes('replit.app');
    
    if (isDev && import.meta.env.DEV && !new URLSearchParams(window.location.search).get('meta_logs')) {
      console.log('Meta Pixel inicializado via hook com ID:', realPixelId);
    }
  }, [pixelId]);

  // Track page views automaticamente
  useEffect(() => {
    metaPixel.trackPageView(location);
  }, [location]);

  // Funções de tracking
  const trackEvent = useCallback((event: MetaPixelEvent) => {
    metaPixel.trackEvent(event);
  }, []);

  const trackSignUp = useCallback((method?: string) => {
    metaPixel.trackSignUp(method);
  }, []);

  const trackLead = useCallback((leadType?: string) => {
    metaPixel.trackLead(leadType);
  }, []);

  const trackChartAnalysis = useCallback((tradingType: 'swing' | 'scalp', signal: string) => {
    metaPixel.trackChartAnalysis(tradingType, signal);
  }, []);

  const trackChatInteraction = useCallback(() => {
    metaPixel.trackChatInteraction();
  }, []);

  const trackDashboardView = useCallback(() => {
    metaPixel.trackDashboardView();
  }, []);

  const trackPurchase = useCallback((value: number, currency?: string, planName?: string) => {
    metaPixel.trackPurchase(value, currency, planName);
  }, []);

  return {
    trackEvent,
    trackSignUp,
    trackLead,
    trackChartAnalysis,
    trackChatInteraction,
    trackDashboardView,
    trackPurchase,
    config: metaPixel.getConfig(),
  };
}

// Hook específico para tracking de conversões de trading
export function useTradingTracking() {
  const { trackChartAnalysis, trackChatInteraction, trackDashboardView } = useMetaPixel();

  const trackAnalysisCompleted = useCallback((
    tradingType: 'swing' | 'scalp', 
    signal: string, 
    confidence: number
  ) => {
    // Track análise completada
    trackChartAnalysis(tradingType, signal);

    // Se alta confiança, track como lead qualificado
    if (confidence >= 80) {
      metaPixel.trackLead('high_confidence_analysis');
    }
  }, [trackChartAnalysis]);

  const trackUserEngagement = useCallback((action: string, details?: any) => {
    metaPixel.trackEvent({
      eventName: 'ViewContent',
      eventData: {
        content_name: action,
        content_category: 'User Engagement',
      },
      customData: {
        action,
        details,
        timestamp: new Date().toISOString(),
      },
    });
  }, []);

  return {
    trackAnalysisCompleted,
    trackChatInteraction,
    trackDashboardView,
    trackUserEngagement,
  };
}