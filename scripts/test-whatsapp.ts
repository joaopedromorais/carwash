import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

function parseArgs() {
  const args = process.argv.slice(2);
  const payload: Record<string, string> = {};

  for (const arg of args) {
    const [key, value] = arg.split('=');
    if (key && value) payload[key.replace(/^--/, '')] = value;
  }

  return {
    tenantSlug: payload.tenant ?? 'default',
    to: payload.to,
    message: payload.message ?? 'Teste de envio via WhatsApp Cloud API',
  };
}

function normalizePhone(raw: string, ddi: string) {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (digits.startsWith(ddi)) return digits;
  return `${ddi}${digits}`;
}

async function main() {
  const { tenantSlug, to, message } = parseArgs();

  if (!to) {
    throw new Error('Uso: tsx scripts/test-whatsapp.ts --tenant=default --to=11999999999 --message="Olá"');
  }

  const tenant = await (prisma as any).tenant.findUnique({ where: { slug: tenantSlug } });
  if (!tenant) throw new Error(`Tenant não encontrado: ${tenantSlug}`);

  const config = await (prisma as any).tenantWhatsAppConfig.findUnique({
    where: { tenantId: tenant.id },
  });

  if (!config || !config.enabled) {
    throw new Error('Configuração WhatsApp não encontrada ou desativada para este tenant');
  }

  const toNormalized = normalizePhone(to, config.defaultCountryCode ?? '55');
  const url = `https://graph.facebook.com/${config.apiVersion || 'v20.0'}/${config.phoneNumberId}/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: toNormalized,
      type: 'text',
      text: { body: message },
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error('Erro no envio:', JSON.stringify(payload, null, 2));
    process.exit(1);
  }

  console.log('Mensagem enviada com sucesso!');
  console.log(JSON.stringify(payload, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
