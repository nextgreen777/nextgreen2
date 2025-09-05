import { FacebookAdsApi, UserData, ServerEvent, EventRequest, CustomData } from 'facebook-nodejs-business-sdk';

interface ConversionEventData {
  pixelId: string;
  event: {
    eventName: string;
    eventData?: any;
    customData?: any;
  };
  utmData?: Record<string, string>;
  userAgent?: string;
  userIp?: string;
  timestamp?: number;
  userId?: string;
  userEmail?: string;
  userPhone?: string;
}

export class FacebookConversionsService {
  private accessToken: string | null = null;
  private testEventCode: string | null = null;

  constructor() {
    // Usar token real fornecido pelo usuário
    const userRealToken = 'EAANbn02rcfoBPSHy9eKgcGzOZCCfVnolA0J55ZA91mnd4IPH7UuJFtZAhOhNb72UyYt75ddwli89y5rHR92s9XIHwIhSQoFnUIMCl2ZBmp2BFZBetERenRZBBeXRD1RpNNaUFQ2OtO2FhTzCkYn1tr1RA2t2rrkYsJ1DyUiwMNESRcT3JLjf0hOgcuOmhhp2HltQZDZD';
    
    this.accessToken = process.env.META_ACCESS_TOKEN || userRealToken;
    this.testEventCode = process.env.META_TEST_EVENT_CODE || null;

    if (this.accessToken) {
      FacebookAdsApi.init(this.accessToken);
    }
  }

  // Configurar token de acesso
  setAccessToken(token: string): void {
    this.accessToken = token;
    FacebookAdsApi.init(token);
  }

  // Enviar evento para Conversions API
  async sendConversionEvent(data: ConversionEventData, userIp?: string): Promise<void> {
    if (!this.accessToken) {
      throw new Error('Meta Access Token não configurado');
    }

    try {
      const {
        pixelId,
        event,
        utmData = {},
        userAgent,
        timestamp,
        userId,
        userEmail,
        userPhone,
      } = data;

      // Criar dados do usuário
      const userData = new UserData();
      
      if (userEmail) {
        userData.setEmail(this.hashData(userEmail));
      }
      
      if (userPhone) {
        userData.setPhone(this.hashData(userPhone));
      }
      
      if (userId) {
        userData.setExternalId(this.hashData(userId));
      }

      if (userIp) {
        userData.setClientIpAddress(userIp);
      }

      if (userAgent) {
        userData.setClientUserAgent(userAgent);
      }

      // Criar dados customizados
      const customData = new CustomData();
      
      if (event.eventData?.value) {
        customData.setValue(event.eventData.value);
      }
      
      if (event.eventData?.currency) {
        customData.setCurrency(event.eventData.currency);
      }
      
      if (event.eventData?.content_name) {
        customData.setContentName(event.eventData.content_name);
      }
      
      if (event.eventData?.content_category) {
        customData.setContentCategory(event.eventData.content_category);
      }

      // Adicionar test_event_code se presente
      if (event.customData?.test_event_code) {
        customData.setCustomProperties({ test_event_code: event.customData.test_event_code });
      }

      // Adicionar apenas dados customizados e UTM (sem campos padrão já tratados)
      const allCustomData = {
        ...event.customData,
        ...utmData,
      };

      // Remover qualquer campo que já foi tratado acima
      delete allCustomData.value;
      delete allCustomData.currency;
      delete allCustomData.content_name;
      delete allCustomData.content_category;

      if (Object.keys(allCustomData).length > 0) {
        customData.setCustomProperties(allCustomData);
      }

      // Criar evento
      const serverEvent = new ServerEvent();
      serverEvent.setEventName(event.eventName);
      serverEvent.setEventTime(timestamp || Math.floor(Date.now() / 1000));
      serverEvent.setUserData(userData);
      serverEvent.setCustomData(customData);
      serverEvent.setEventSourceUrl(process.env.APP_URL || 'https://screentrade.com');
      serverEvent.setActionSource('website');

      // Criar request
      const eventRequest = new EventRequest(this.accessToken, pixelId);
      eventRequest.setEvents([serverEvent]);

      // Adicionar test event code se disponível
      if (this.testEventCode) {
        eventRequest.setTestEventCode(this.testEventCode);
      }

      // Enviar evento
      const response = await eventRequest.execute();
      
      console.log('Facebook Conversions API Response:', {
        events_received: response.events_received,
        messages: response.messages,
        fbtrace_id: response.fbtrace_id,
      });

    } catch (error) {
      console.error('Erro na Facebook Conversions API:', error);
      throw error;
    }
  }

  // Hash de dados sensíveis (SHA256)
  private hashData(data: string): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(data.toLowerCase().trim()).digest('hex');
  }

  // Eventos específicos selecionados no Facebook Business Manager

  // 1. Ver conteúdo - páginas importantes, análises de gráfico
  async trackViewContent(data: ConversionEventData, contentName?: string, contentCategory?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'ViewContent',
        eventData: {
          content_name: contentName || 'Trading Content',
          content_category: contentCategory || 'Trading',
          content_type: 'page',
          ...data.event.eventData,
        },
        customData: {
          action: 'view_content',
          ...data.event.customData,
        },
      },
    });
  }

  // 2. Pesquisar - buscas na plataforma
  async trackSearch(data: ConversionEventData, searchString?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Search',
        eventData: {
          search_string: searchString || '',
          content_category: 'Trading',
          ...data.event.eventData,
        },
        customData: {
          action: 'search',
          ...data.event.customData,
        },
      },
    });
  }

  // 3. Adicionar à lista de desejos - salvar análises, estratégias
  async trackAddToWishlist(data: ConversionEventData, contentName?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'AddToWishlist',
        eventData: {
          content_name: contentName || 'Trading Strategy',
          content_category: 'Trading',
          ...data.event.eventData,
        },
        customData: {
          action: 'add_to_wishlist',
          ...data.event.customData,
        },
      },
    });
  }

  // 4. Adicionar ao carrinho - interesse em planos premium
  async trackAddToCart(data: ConversionEventData, planName?: string, value?: number): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'AddToCart',
        eventData: {
          content_name: planName || 'Premium Plan',
          content_category: 'Subscription',
          value: value || 0,
          currency: 'USD',
          ...data.event.eventData,
        },
        customData: {
          action: 'add_to_cart',
          plan_type: planName,
          ...data.event.customData,
        },
      },
    });
  }

  // 5. Iniciar finalização da compra
  async trackInitiateCheckout(data: ConversionEventData, value?: number): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'InitiateCheckout',
        eventData: {
          value: value || 0,
          currency: 'USD',
          content_category: 'Subscription',
          ...data.event.eventData,
        },
        customData: {
          action: 'initiate_checkout',
          ...data.event.customData,
        },
      },
    });
  }

  // 6. Adicionar informações de pagamento
  async trackAddPaymentInfo(data: ConversionEventData): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'AddPaymentInfo',
        customData: {
          action: 'add_payment_info',
          ...data.event.customData,
        },
      },
    });
  }

  // 7. Comprar - conversão final
  async trackPurchase(data: ConversionEventData, value: number, currency: string = 'USD', planName?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Purchase',
        eventData: {
          value,
          currency,
          content_name: planName || 'Premium Plan',
          content_category: 'Subscription',
          ...data.event.eventData,
        },
        customData: {
          subscription_type: 'premium',
          plan_name: planName,
          ...data.event.customData,
        },
      },
    });
  }

  // 8. Assinar - início de assinatura
  async trackSubscribe(data: ConversionEventData, value?: number, planName?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Subscribe',
        eventData: {
          value: value || 0,
          currency: 'USD',
          content_name: planName || 'Premium Plan',
          ...data.event.eventData,
        },
        customData: {
          subscription_type: 'premium',
          plan_name: planName,
          ...data.event.customData,
        },
      },
    });
  }

  // 9. Iniciar período de avaliação
  async trackStartTrial(data: ConversionEventData, planName?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'StartTrial',
        eventData: {
          content_name: planName || 'Premium Trial',
          content_category: 'Trial',
          ...data.event.eventData,
        },
        customData: {
          trial_type: 'premium',
          plan_name: planName,
          ...data.event.customData,
        },
      },
    });
  }

  // 10. Concluir inscrição - registro de usuário
  async trackCompleteRegistration(data: ConversionEventData, method: string = 'email'): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'CompleteRegistration',
        customData: {
          registration_method: method,
          ...data.event.customData,
        },
      },
    });
  }

  // 11. Contato - chat IA, formulários
  async trackContact(data: ConversionEventData, contactType: string = 'ai_chat'): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Contact',
        customData: {
          contact_type: contactType,
          interaction_type: contactType,
          ...data.event.customData,
        },
      },
    });
  }

  // 12. Encontrar localização - recursos educacionais
  async trackFindLocation(data: ConversionEventData, locationType?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'FindLocation',
        eventData: {
          content_name: 'Educational Resource',
          content_category: 'Education',
          ...data.event.eventData,
        },
        customData: {
          location_type: locationType || 'educational_content',
          ...data.event.customData,
        },
      },
    });
  }

  // 13. Programar - agendamentos, lembretes
  async trackSchedule(data: ConversionEventData, scheduleType?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Schedule',
        customData: {
          schedule_type: scheduleType || 'reminder',
          ...data.event.customData,
        },
      },
    });
  }

  // 14. Lead - interesse geral
  async trackLead(data: ConversionEventData, leadValue?: number, leadType?: string): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Lead',
        eventData: {
          value: leadValue || 0,
          currency: 'USD',
          ...data.event.eventData,
        },
        customData: {
          lead_type: leadType || 'trading_interest',
          ...data.event.customData,
        },
      },
    });
  }

  // Métodos de conveniência para ScreenTrade

  // Análise de gráfico realizada
  async trackChartAnalysis(data: ConversionEventData, tradingType?: string, signal?: string): Promise<void> {
    await this.trackViewContent(data, 'Chart Analysis', 'Trading Analysis');
  }

  // Interação com chat IA
  async trackChatInteraction(data: ConversionEventData): Promise<void> {
    await this.trackContact(data, 'ai_chat');
  }

  // Usuário se registrou
  async trackRegistration(data: ConversionEventData): Promise<void> {
    await this.trackCompleteRegistration(data, 'email');
  }

  // Validar configuração
  isConfigured(): boolean {
    return Boolean(this.accessToken);
  }

  // Obter configuração atual
  getConfig(): {
    hasAccessToken: boolean;
    hasTestEventCode: boolean;
  } {
    return {
      hasAccessToken: Boolean(this.accessToken),
      hasTestEventCode: Boolean(this.testEventCode),
    };
  }
}

// Instância global
export const facebookConversions = new FacebookConversionsService();