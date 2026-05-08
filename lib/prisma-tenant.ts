import { prisma } from '@/lib/prisma';

function withTenantWhere(where: Record<string, unknown> | undefined, tenantId: string) {
  if (!where || Object.keys(where).length === 0) {
    return { tenantId };
  }

  return {
    AND: [{ tenantId }, where],
  };
}

function createScopedModel(modelName: string, tenantId: string) {
  const db = prisma as any;
  const model = db[modelName];

  if (!model) {
    throw new Error(`Model Prisma inválido para escopo de tenant: ${modelName}`);
  }

  return {
    findMany(args: any = {}) {
      return model.findMany({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    findFirst(args: any = {}) {
      return model.findFirst({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    findUnique(args: any = {}) {
      // findUnique não aceita filtros AND; fazemos fallback para findFirst
      return model.findFirst({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    create(args: any) {
      return model.create({
        ...args,
        data: {
          ...(args?.data ?? {}),
          tenantId,
        },
      });
    },
    createMany(args: any) {
      const data = Array.isArray(args?.data)
        ? args.data.map((item: any) => ({ ...item, tenantId }))
        : [{ ...(args?.data ?? {}), tenantId }];

      return model.createMany({
        ...args,
        data,
      });
    },
    update(args: any) {
      return model.updateMany({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    updateMany(args: any = {}) {
      return model.updateMany({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    upsert(args: any) {
      return model.upsert({
        ...args,
        create: {
          ...(args?.create ?? {}),
          tenantId,
        },
      });
    },
    delete(args: any) {
      return model.deleteMany({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    deleteMany(args: any = {}) {
      return model.deleteMany({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
    count(args: any = {}) {
      return model.count({
        ...args,
        where: withTenantWhere(args?.where, tenantId),
      });
    },
  };
}

export function getTenantPrisma(tenantId: string) {
  if (!tenantId) {
    throw new Error('tenantId é obrigatório para criar Prisma tenant-aware');
  }

  return {
    booking: createScopedModel('booking', tenantId),
    client: createScopedModel('client', tenantId),
    service: createScopedModel('service', tenantId),
    settings: createScopedModel('settings', tenantId),
    tenantWhatsAppConfig: createScopedModel('tenantWhatsAppConfig', tenantId),
    user: createScopedModel('user', tenantId),
    account: createScopedModel('account', tenantId),
    session: createScopedModel('session', tenantId),
  };
}
