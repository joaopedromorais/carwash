export interface WhatsAppTemplateComponent {
  type: 'header' | 'body' | 'button';
  parameters?: Array<{
    type: 'text' | 'currency' | 'date_time';
    text?: string;
  }>;
}

export interface WhatsAppTemplatePayload {
  name: string;
  languageCode?: string;
  components?: WhatsAppTemplateComponent[];
}

export interface WhatsAppSendInput {
  to: string;
  message?: string;
  template?: WhatsAppTemplatePayload;
  tenantId?: string;
}

export interface WhatsAppSendResult {
  success: boolean;
  messageId?: string;
  raw?: unknown;
  error?: string;
}

export interface WhatsAppConfigInput {
  phoneNumberId: string;
  businessAccountId?: string;
  accessToken: string;
  verifyToken?: string;
  appSecret?: string;
  apiVersion?: string;
  webhookUrl?: string;
  defaultCountryCode?: string;
  enabled?: boolean;
}

export interface WhatsAppConfigResponse extends WhatsAppConfigInput {
  id: string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}
