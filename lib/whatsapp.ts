import { prisma } from '@/lib/prisma';
import type { WhatsAppSendInput, WhatsAppSendResult } from '@/types/whatsapp';

function normalizePhoneNumber(value: string, defaultCountryCode: string) {
  const digits = (value ?? '').replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith(defaultCountryCode)) {
    return digits;
  }

  return `${defaultCountryCode}${digits}`;
}

async function getTenantWhatsAppConfig(tenantId: string) {
  const db = prisma as any;

  const config = await db.tenantWhatsAppConfig.findUnique({
    where: { tenantId },
  });

  if (!config || !config.enabled) {
    return null;
  }

  return config;
}

export async function sendWhatsAppMessage(input: WhatsAppSendInput): Promise<WhatsAppSendResult> {
  try {
    if (!input?.tenantId) {
      return { success: false, error: 'tenantId é obrigatório para enviar WhatsApp' };
    }

    if (!input?.to) {
      return { success: false, error: 'Número de destino é obrigatório' };
    }

    const config = await getTenantWhatsAppConfig(input.tenantId);
    if (!config) {
      return { success: false, error: 'Configuração de WhatsApp não encontrada ou desativada' };
    }

    const to = normalizePhoneNumber(input.to, config.defaultCountryCode ?? '55');
    if (!to) {
      return { success: false, error: 'Número de destino inválido' };
    }

    const apiVersion = config.apiVersion || 'v20.0';
    const url = `https://graph.facebook.com/${apiVersion}/${config.phoneNumberId}/messages`;

    const payload: Record<string, unknown> = {
      messaging_product: 'whatsapp',
      to,
    };

    if (input.template) {
      payload.type = 'template';
      payload.template = {
        name: input.template.name,
        language: {
          code: input.template.languageCode ?? 'pt_BR',
        },
        components: input.template.components ?? [],
      };
    } else {
      payload.type = 'text';
      payload.text = {
        body: input.message ?? '',
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const raw = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        raw,
        error: raw?.error?.message ?? 'Falha ao enviar mensagem para WhatsApp Cloud API',
      };
    }

    const messageId = Array.isArray(raw?.messages) ? raw.messages[0]?.id : undefined;

    return {
      success: true,
      messageId,
      raw,
    };
  } catch (error: any) {
    return {
      success: false,
      error: error?.message ?? 'Erro inesperado ao enviar mensagem',
    };
  }
}
