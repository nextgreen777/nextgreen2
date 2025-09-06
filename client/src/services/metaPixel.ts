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
  private static instance: MetaPixelService | null = null;
  private pixelId: string | null = null;
  private isInitialized = false;
  private isScriptLoaded = false;
  private conversionApiEndpoint = '/api/facebook/conversions';

  private constructor() {
    // Usar Pixel ID real fornecido pelo usuário
    const userRealPixelId = '974478474805521';
    this.pixelId = import.meta.env.VITE_META_PIXEL_ID || localStorage.getItem('meta_pixel_id') || userRealPixelId;
    
    // Se não há Pixel ID configurado, usar o real do usuário
    if (!localStorage.getItem('meta_pixel_id') && userRealPixelId) {
      localStorage.setItem('meta_pixel_id', userRealPixelId);
      this.pixelId = userRealPixelId;
    }
  }

  // Singleton pattern para garantir uma única instância
  public static getInstance(): MetaPixelService {
    if (!MetaPixelService.instance) {
      MetaPixelService.instance = new MetaPixelService();
    }
    return MetaPixelService.instance;
  }

  // Inicializar Meta Pixel (proteção contra duplicação)
  initialize(pixelId?: string): void {
    if (pixelId && pixelId !== this.pixelId) {
      this.pixelId = pixelId;
      localStorage.setItem('meta_pixel_id', pixelId);
    }

    if (!this.pixelId) {
      if (this.isDevelopment()) {
        console.warn('Meta Pixel ID não configurado');
      }
      return;
    }

    // Verificar se já foi inicializado globalmente
    if (this.isInitialized && this.isScriptLoaded) {
      if (this.isDevelopment()) {
        console.log('Meta Pixel já inicializado:', this.pixelId);
      }
      return;
    }

    // Carregar script do Meta Pixel apenas uma vez
    this.loadPixelScript();
    this.isInitialized = true;
  }

  private loadPixelScript(): void {
    if (typeof window === 'undefined') return;

    // Verificar se o script já foi carregado
    if (this.isScriptLoaded || document.querySelector('script[src*="fbevents.js"]')) {
      if (this.isDevelopment()) {
        console.log('Script Meta Pixel já carregado');
      }
      return;
    }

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

    // Carregar script apenas se não existir
    if (!document.querySelector('script[src*="fbevents.js"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(script);
      this.isScriptLoaded = true;
    }

    // Inicializar pixel apenas se não foi inicializado ainda
    if (!this.isPixelInitialized()) {
      window.fbq('init', this.pixelId);
      window.fbq('track', 'PageView');

      if (this.isDevelopment()) {
        console.log('Meta Pixel inicializado:', this.pixelId);
      }
    }
  }

  // Verificar se o pixel já foi inicializado
  private isPixelInitialized(): boolean {
    if (typeof window === 'undefined' || !window.fbq) return false;
    
    // Verificação simples baseada no estado do serviço
    return this.isInitialized;
  }

  // Detectar se estamos em ambiente de desenvolvimento
  private isDevelopment(): boolean {
    if (typeof window === 'undefined') return false;
    
    // Verificar se há parâmetro específico na URL para debug
    const urlParams = new URLSearchParams(window.location.search);
    const debugMode = urlParams.get('debug') === 'true' || urlParams.get('meta_debug') === 'true';
    
    // Por padrão, não mostrar logs (modo produção)
    // Só mostrar se explicitamente solicitado via parâmetro URL
    return debugMode;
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
      if (this.isDevelopment()) {
        console.warn('Meta Pixel não inicializado');
      }
      return;
    }

    try {
      // Tracking frontend (Meta Pixel)
      this.trackPixelEvent(event);

      // Tracking backend (Conversions API)
      await this.trackConversionEvent(event);

    } catch (error) {
      if (this.isDevelopment()) {
        console.error('Erro ao rastrear evento:', error);
      }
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
    if (this.isDevelopment()) {
      console.log('Meta Pixel Event:', eventName, cleanData);
    }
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

      if (this.isDevelopment()) {
        console.log('Conversion API Event enviado');
      }
    } catch (error) {
      if (this.isDevelopment()) {
        console.error('Erro na Conversions API:', error);
      }
    }
  }

  // Eventos específicos selecionados no Facebook Business Manager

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

  // 1. Ver conteúdo - páginas importantes, análises
  trackViewContent(contentName?: string, contentCategory?: string, customData?: Record<string, any>): void {
    this.trackEvent({
      eventName: 'ViewContent',
      eventData: {
        content_name: contentName || 'Trading Content',
        content_category: contentCategory || 'Trading',
        custom_data: {
          content_type: 'page',
        },
      },
      customData: {
        action: 'view_content',
        timestamp: new Date().toISOString(),
        ...customData,
      },
    });
  }

  // 2. Pesquisar
  trackSearch(searchString?: string): void {
    this.trackEvent({
      eventName: 'Search',
      eventData: {
        search_string: searchString || '',
        content_category: 'Trading',
      },
      customData: {
        action: 'search',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 3. Adicionar à lista de desejos
  trackAddToWishlist(contentName?: string): void {
    this.trackEvent({
      eventName: 'AddToWishlist',
      eventData: {
        content_name: contentName || 'Trading Strategy',
        content_category: 'Trading',
      },
      customData: {
        action: 'add_to_wishlist',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 4. Adicionar ao carrinho
  trackAddToCart(planName?: string, value?: number): void {
    this.trackEvent({
      eventName: 'AddToCart',
      eventData: {
        content_name: planName || 'Premium Plan',
        content_category: 'Subscription',
        value: value || 0,
        currency: 'USD',
      },
      customData: {
        action: 'add_to_cart',
        plan_type: planName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 5. Iniciar finalização da compra
  trackInitiateCheckout(value?: number): void {
    this.trackEvent({
      eventName: 'InitiateCheckout',
      eventData: {
        value: value || 0,
        currency: 'USD',
        content_category: 'Subscription',
      },
      customData: {
        action: 'initiate_checkout',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 6. Adicionar informações de pagamento
  trackAddPaymentInfo(): void {
    this.trackEvent({
      eventName: 'AddPaymentInfo',
      customData: {
        action: 'add_payment_info',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 7. Comprar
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
        subscription_type: 'premium',
        plan_name: planName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 8. Assinar
  trackSubscribe(value?: number, planName?: string): void {
    this.trackEvent({
      eventName: 'Subscribe',
      eventData: {
        value: value || 0,
        currency: 'USD',
        content_name: planName || 'Premium Plan',
      },
      customData: {
        subscription_type: 'premium',
        plan_name: planName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 9. Iniciar período de avaliação
  trackStartTrial(planName?: string): void {
    this.trackEvent({
      eventName: 'StartTrial',
      eventData: {
        content_name: planName || 'Premium Trial',
        content_category: 'Trial',
      },
      customData: {
        trial_type: 'premium',
        plan_name: planName,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 10. Concluir inscrição - registro
  trackCompleteRegistration(method: string = 'email'): void {
    this.trackEvent({
      eventName: 'CompleteRegistration',
      customData: {
        registration_method: method,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 11. Contato
  trackContact(contactType: string = 'ai_chat'): void {
    this.trackEvent({
      eventName: 'Contact',
      customData: {
        contact_type: contactType,
        interaction_type: contactType,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 12. Encontrar localização
  trackFindLocation(locationType?: string): void {
    this.trackEvent({
      eventName: 'FindLocation',
      eventData: {
        content_name: 'Educational Resource',
        content_category: 'Education',
      },
      customData: {
        location_type: locationType || 'educational_content',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 13. Programar
  trackSchedule(scheduleType?: string): void {
    this.trackEvent({
      eventName: 'Schedule',
      customData: {
        schedule_type: scheduleType || 'reminder',
        timestamp: new Date().toISOString(),
      },
    });
  }

  // 14. Lead - usuário interessado
  trackLead(leadType: string = 'contact', leadValue?: number): void {
    this.trackEvent({
      eventName: 'Lead',
      eventData: {
        value: leadValue || 0,
        currency: 'USD',
      },
      customData: {
        lead_type: leadType,
        timestamp: new Date().toISOString(),
      },
    });
  }

  // Métodos de conveniência para NEXTGREEN

  // Análise de gráfico realizada
  trackChartAnalysis(tradingType: 'swing' | 'scalp', signal: string): void {
    this.trackViewContent('Chart Analysis', 'Trading Analysis', {
      trading_type: tradingType,
      signal: signal,
      action: 'chart_analysis',
    });
  }

  // Chat com IA
  trackChatInteraction(): void {
    this.trackContact('ai_chat');
  }

  // Usuário se registrou
  trackSignUp(method: string = 'email'): void {
    this.trackCompleteRegistration(method);
  }

  // Dashboard visualizado
  trackDashboardView(): void {
    this.trackViewContent('Trading Dashboard', 'Trading', {
      action: 'dashboard_view',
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
  getConfig() {
    return {
      pixelId: this.pixelId,
      isInitialized: this.isInitialized,
      isScriptLoaded: this.isScriptLoaded,
    };
  }
}

// Instância global usando Singleton
export const metaPixel = MetaPixelService.getInstance();