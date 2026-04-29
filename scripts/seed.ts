import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Admin user
  const hashedPassword = await bcrypt.hash('johndoe123', 10);
  await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      name: 'Administrador',
      password: hashedPassword,
      role: 'admin',
    },
  });

  // Services
  const services = [
    { id: 'srv-lavagem-simples', name: 'Lavagem Simples', description: 'Lavagem externa com shampoo automotivo', price: 40.0, duration: 30 },
    { id: 'srv-lavagem-completa', name: 'Lavagem Completa', description: 'Lavagem interna e externa com aspiração', price: 80.0, duration: 60 },
    { id: 'srv-polimento', name: 'Polimento', description: 'Polimento técnico com correção de pintura', price: 200.0, duration: 120 },
    { id: 'srv-higienizacao', name: 'Higienização Interna', description: 'Limpeza profunda de estofados e painéis', price: 150.0, duration: 90 },
    { id: 'srv-enceramento', name: 'Enceramento', description: 'Aplicação de cera protetora cristalizada', price: 120.0, duration: 60 },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { id: s.id },
      update: { name: s.name, description: s.description, price: s.price, duration: s.duration },
      create: s,
    });
  }

  // Clients
  const clients = [
    { id: 'cli-01', name: 'Carlos Silva', phone: '(11) 99876-5432', email: 'carlos@email.com', vehicle: 'Honda Civic 2022', plate: 'ABC-1234' },
    { id: 'cli-02', name: 'Maria Oliveira', phone: '(11) 98765-4321', email: 'maria@email.com', vehicle: 'Toyota Corolla 2023', plate: 'DEF-5678' },
    { id: 'cli-03', name: 'João Santos', phone: '(11) 97654-3210', email: 'joao@email.com', vehicle: 'VW Golf 2021', plate: 'GHI-9012' },
    { id: 'cli-04', name: 'Ana Costa', phone: '(11) 96543-2109', email: 'ana@email.com', vehicle: 'Hyundai HB20 2023', plate: 'JKL-3456' },
    { id: 'cli-05', name: 'Pedro Almeida', phone: '(11) 95432-1098', email: 'pedro@email.com', vehicle: 'Fiat Argo 2022', plate: 'MNO-7890' },
  ];

  for (const c of clients) {
    await prisma.client.upsert({
      where: { id: c.id },
      update: { name: c.name, phone: c.phone, email: c.email, vehicle: c.vehicle, plate: c.plate },
      create: c,
    });
  }

  // Bookings - today and upcoming
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const bookings = [
    { id: 'bk-01', clientId: 'cli-01', serviceId: 'srv-lavagem-completa', date: today, time: '09:00', status: 'SCHEDULED', paymentStatus: 'PENDING' },
    { id: 'bk-02', clientId: 'cli-02', serviceId: 'srv-polimento', date: today, time: '10:00', status: 'SCHEDULED', paymentStatus: 'PENDING' },
    { id: 'bk-03', clientId: 'cli-03', serviceId: 'srv-lavagem-simples', date: today, time: '14:00', status: 'COMPLETED', paymentStatus: 'PAID' },
    { id: 'bk-04', clientId: 'cli-04', serviceId: 'srv-higienizacao', date: tomorrow, time: '08:30', status: 'SCHEDULED', paymentStatus: 'PENDING' },
    { id: 'bk-05', clientId: 'cli-05', serviceId: 'srv-enceramento', date: tomorrow, time: '11:00', status: 'SCHEDULED', paymentStatus: 'PENDING' },
    { id: 'bk-06', clientId: 'cli-01', serviceId: 'srv-lavagem-simples', date: dayAfter, time: '09:00', status: 'SCHEDULED', paymentStatus: 'PENDING' },
  ];

  for (const b of bookings) {
    await prisma.booking.upsert({
      where: { id: b.id },
      update: { date: b.date, time: b.time, status: b.status, paymentStatus: b.paymentStatus },
      create: b,
    });
  }

  // Settings
  await prisma.settings.upsert({
    where: { id: 'main' },
    update: {},
    create: {
      id: 'main',
      companyName: 'AutoWash Pro',
      primaryColor: '#0EA5E9',
    },
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
