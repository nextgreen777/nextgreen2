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
    this.accessToken = process.env.META_ACCESS_TOKEN || null;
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

      // Adicionar dados UTM e custom
      const allCustomData = {
        ...event.eventData,
        ...event.customData,
        ...utmData,
      };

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

  // Eventos específicos para ScreenTrade

  // Usuário se registrou
  async trackRegistration(data: ConversionEventData): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'CompleteRegistration',
        customData: {
          registration_method: 'email',
          ...data.event.customData,
        },
      },
    });
  }

  // Lead gerado
  async trackLead(data: ConversionEventData, leadValue?: number): Promise<void> {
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
          lead_type: 'trading_interest',
          ...data.event.customData,
        },
      },
    });
  }

  // Análise de gráfico (micro-conversão)
  async trackChartAnalysis(data: ConversionEventData): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'ViewContent',
        eventData: {
          content_type: 'chart_analysis',
          content_name: 'Trading Chart Analysis',
          ...data.event.eventData,
        },
        customData: {
          action: 'chart_analysis',
          ...data.event.customData,
        },
      },
    });
  }

  // Interação com chat IA
  async trackChatInteraction(data: ConversionEventData): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Contact',
        customData: {
          interaction_type: 'ai_chat',
          ...data.event.customData,
        },
      },
    });
  }

  // Purchase/Assinatura
  async trackPurchase(data: ConversionEventData, value: number, currency: string = 'USD'): Promise<void> {
    await this.sendConversionEvent({
      ...data,
      event: {
        eventName: 'Purchase',
        eventData: {
          value,
          currency,
          content_type: 'subscription',
          ...data.event.eventData,
        },
        customData: {
          subscription_type: 'premium',
          ...data.event.customData,
        },
      },
    });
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