declare module 'facebook-nodejs-business-sdk' {
  export class FacebookAdsApi {
    static init(accessToken: string): void;
  }

  export class UserData {
    setEmail(email: string): UserData;
    setPhone(phone: string): UserData;
    setExternalId(externalId: string): UserData;
    setClientIpAddress(ip: string): UserData;
    setClientUserAgent(userAgent: string): UserData;
  }

  export class CustomData {
    setValue(value: number): CustomData;
    setCurrency(currency: string): CustomData;
    setContentName(contentName: string): CustomData;
    setContentCategory(contentCategory: string): CustomData;
    setCustomProperties(properties: Record<string, any>): CustomData;
  }

  export class ServerEvent {
    setEventName(eventName: string): ServerEvent;
    setEventTime(timestamp: number): ServerEvent;
    setUserData(userData: UserData): ServerEvent;
    setCustomData(customData: CustomData): ServerEvent;
    setEventSourceUrl(url: string): ServerEvent;
    setActionSource(source: string): ServerEvent;
  }

  export class EventRequest {
    constructor(accessToken: string, pixelId: string);
    setEvents(events: ServerEvent[]): EventRequest;
    setTestEventCode(testCode: string): EventRequest;
    execute(): Promise<{
      events_received: number;
      messages: string[];
      fbtrace_id: string;
    }>;
  }
}