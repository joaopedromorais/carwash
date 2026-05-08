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
    slug: payload.slug,
    name: payload.name,
    domain: payload.domain,
  };
}

async function main() {
  const { slug, name, domain } = parseArgs();

  if (!slug) {
    throw new Error('Uso: tsx scripts/create-tenant.ts --slug=nome --name="Nome Tenant" [--domain=dominio.com]');
  }

  const normalizedSlug = slug.trim().toLowerCase();

  const tenant = await (prisma as any).tenant.upsert({
    where: { slug: normalizedSlug },
    update: {
      name: name ?? normalizedSlug,
      domain: domain ?? null,
      isActive: true,
    },
    create: {
      slug: normalizedSlug,
      name: name ?? normalizedSlug,
      domain: domain ?? null,
      isActive: true,
    },
  });

  console.log('Tenant criado/atualizado com sucesso!');
  console.log(JSON.stringify(tenant, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
