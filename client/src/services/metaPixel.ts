// Meta Pixel Service para tracking de eventos
export interface MetaPixelEvent {
  eventName: string;
  eventData?: {
    value?: number;
    currency?: string;
    content_name?: string;
    content_category?: string;
    content_ids?: string[];
    contents?: Array<{
      id: string;
      quantity: number;
      item_price: number;
    }>;
    num_items?: number;
    search_string?: string;
    custom_data?: Record<string, any>;
  };
  customData?: Record<string, any>;
}

export interface UtmData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  fbclid?: string;
}

interface FbqFunction {
  (...args: any[]): void;
  callMethod?: (...args: any[]) => void;
  queue: any[];
  push: (...args: any[]) => void;
  loaded?: boolean;
  version?: string;
}

declare global {
  interface Window {
    fbq: FbqFunction;
  }
}

export class MetaPixelService {
  private pixelId: string | null = null;
  private isInitialized = false;
  private conversionApiEndpoint = '/api/facebook/conversions';

  constructor() {
    // Tentar obter pixel ID do ambiente ou localStorage
    this.pixelId = import.meta.env.VITE_META_PIXEL_ID || localStorage.getItem('meta_pixel_id');
  }

  // Inicializar Meta Pixel
  initialize(pixelId?: string): void {
    if (pixelId) {
      this.pixelId = pixelId;
      localStorage.setItem('meta_pixel_id', pixelId);
    }

    if (!this.pixelId) {
      console.warn('Meta Pixel ID não configurado');
      return;
    }

    if (this.isInitialized) {
      return;
    }

    // Carregar script do Meta Pixel
    this.loadPixelScript();
    this.isInitialized = true;
  }

  private loadPixelScript(): void {
    if (typeof window === 'undefined') return;

    // Função fbq
    if (!window.fbq) {
      const fbq = window.fbq = Object.assign(function(...args: any[]) {
        fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args);
      }, {
        queue: [] as any[],
        push: function(...args: any[]) { return args; },
        loaded: true,
        version: '2.0'
      }) as FbqFunction;
    }

    // Carregar script
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);

    // Inicializar pixel
    window.fbq('init', this.pixelId);
    window.fbq('track', 'PageView');

    console.log('Meta Pixel inicializado:', this.pixelId);
  }

  // Capturar parâmetros UTM da URL
  getUtmParameters(): UtmData {
    if (typeof window === 'undefined') return {};

    const urlParams = new URLSearchParams(window.location.search);
    return {
      utm_source: urlParams.get('utm_source') || undefined,
      utm_medium: urlParams.get('utm_medium') || undefined,
      utm_campaign: urlParams.get('utm_campaign') || undefined,
      utm_term: urlParams.get('utm_term') || undefined,
      utm_content: urlParams.get('utm_content') || undefined,
      gclid: urlParams.get('gclid') || undefined,
      fbclid: urlParams.get('fbclid') || undefined,
    };
  }

  // Enviar evento para Meta Pixel e Conversions API
  async trackEvent(event: MetaPixelEvent): Promise<void> {
    if (!this.pixelId) {
      console.warn('Meta Pixel não inicializado');
      return;
    }

    try {
      // Tracking frontend (Meta Pixel)
      this.trackPixelEvent(event);

      // Tracking backend (Conversions API)
      await this.trackConversionEvent(event);

    } catch (error) {
      console.error('Erro ao rastrear evento:', error);
    }
  }

  // Tracking no frontend via Meta Pixel
  private trackPixelEvent(event: MetaPixelEvent): void {
    if (typeof window === 'undefined' || !window.fbq) return;

    const { eventName, eventData, customData } = event;
    const utmData = this.getUtmParameters();

    // Combinar dados do evento com UTM
    const combinedData = {
      ...eventData,
      ...customData,
      ...utmData,
    };

    // Remover campos undefined
    const cleanData = Object.fromEntries(
      Object.entries(combinedData).filter(([, value]) => value !== undefined)
    );

    window.fbq('track', eventName, cleanData);
    console.log('Meta Pixel Event:', eventName, cleanData);
  }

  // Tracking no backend via Conversions API
  private async trackConversionEvent(event: MetaPixelEvent): Promise<void> {
    try {
      const response = await fetch(this.conversionApiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pixelId: this.pixelId,
          event,
          utmData: this.getUtmParameters(),
          userAgent: navigator.userAgent,
          userIp: '', // Será capturado no servidor
          timestamp: Math.floor(Date.now() / 1000),
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro na Conversions API: ${response.status}`);
      }

      console.log('Conversion API Event enviado');
    } catch (error) {
      console.error('Erro na Conversions API:', error);
    }
  }

  // Eventos pré-definidos para ScreenTrade
  
  // Page View
  trackPageView(pageName?: string): void {
    this.trackEvent({
      eventName: 'PageView',
      customData: {
        page_name: pageName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Usuário se registrou
  trackSignUp(method: string = 'email'): void {
    this.trackEvent({
      eventName: 'CompleteRegistration',
      customData: {
        registration_method: method,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Lead - usuário interessado
  trackLead(leadType: string = 'contact'): void {
    this.trackEvent({
      eventName: 'Lead',
      customData: {
        lead_type: leadType,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Análise de gráfico realizada
  trackChartAnalysis(tradingType: 'swing' | 'scalp', signal: string): void {
    this.trackEvent({
      eventName: 'ViewContent',
      eventData: {
        content_name: 'Chart Analysis',
        content_category: 'Trading',
        custom_data: {
          trading_type: tradingType,
          signal: signal,
        },
      },
      customData: {
        action: 'chart_analysis',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Usuário iniciou chat com IA
  trackChatInteraction(): void {
    this.trackEvent({
      eventName: 'Contact',
      customData: {
        interaction_type: 'ai_chat',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Usuário visualizou painel de trading
  trackDashboardView(): void {
    this.trackEvent({
      eventName: 'ViewContent',
      eventData: {
        content_name: 'Trading Dashboard',
        content_category: 'Trading',
      },
      customData: {
        action: 'dashboard_view',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Purchase - conversão premium (se implementado)
  trackPurchase(value: number, currency: string = 'USD', planName?: string): void {
    this.trackEvent({
      eventName: 'Purchase',
      eventData: {
        value,
        currency,
        content_name: planName || 'Premium Plan',
        content_category: 'Subscription',
      },
      customData: {
        plan_name: planName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Configurar Pixel ID dinamicamente
  setPixelId(pixelId: string): void {
    this.pixelId = pixelId;
    localStorage.setItem('meta_pixel_id', pixelId);
    
    if (this.isInitialized) {
      // Reinicializar com novo ID
      this.isInitialized = false;
      this.initialize();
    }
  }

  // Obter configuração atual
  getConfig(): { pixelId: string | null; isInitialized: boolean } {
    return {
      pixelId: this.pixelId,
      isInitialized: this.isInitialized,
    };
  }
}

// Instância global
export const metaPixel = new MetaPixelService();