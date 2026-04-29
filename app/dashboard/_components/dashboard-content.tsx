'use client';

import { useEffect, useState } from 'react';
import { Users, CalendarDays, Clock, DollarSign, Car, Wrench, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import Link from 'next/link';

interface DashboardData {
  totalClients: number;
  todayBookings: number;
  pendingBookings: number;
  upcomingBookings: any[];
}

function AnimatedCounter({ value, duration = 1000 }: { value: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value ?? 0;
    if (end === 0) return;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);

  return <span className="font-mono">{count}</span>;
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  SCHEDULED: { label: 'Agendado', variant: 'default' },
  COMPLETED: { label: 'Concluído', variant: 'secondary' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

const paymentMap: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pendente', className: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'Pago', className: 'bg-emerald-100 text-emerald-700' },
};

export function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r?.json?.())
      .then((d: any) => setData(d ?? null))
      .catch((e: any) => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i: number) => (
            <div key={i} className="h-32 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    { label: 'Total de Clientes', value: data?.totalClients ?? 0, icon: Users, color: 'bg-sky-500' },
    { label: 'Agendamentos Hoje', value: data?.todayBookings ?? 0, icon: CalendarDays, color: 'bg-teal-500' },
    { label: 'Agendamentos Pendentes', value: data?.pendingBookings ?? 0, icon: Clock, color: 'bg-amber-500' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral do seu negócio de lavagem</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats?.map?.((stat: any, i: number) => {
          const Icon = stat?.icon;
          return (
            <motion.div
              key={stat?.label ?? i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              <Card style={{ boxShadow: 'var(--shadow-md)' }} className="hover:scale-[1.02] transition-transform">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat?.label ?? ''}</p>
                      <p className="text-3xl font-bold mt-1">
                        <AnimatedCounter value={stat?.value ?? 0} />
                      </p>
                    </div>
                    <div className={`w-12 h-12 rounded-xl ${stat?.color ?? 'bg-primary'} flex items-center justify-center`}>
                      {Icon && <Icon className="w-6 h-6 text-white" />}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        }) ?? []}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
      >
        <Card style={{ boxShadow: 'var(--shadow-md)' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="font-display text-xl">Próximos Agendamentos</CardTitle>
            <Link
              href="/bookings"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {(data?.upcomingBookings?.length ?? 0) === 0 ? (
              <p className="text-muted-foreground text-center py-8">Nenhum agendamento pendente</p>
            ) : (
              <div className="space-y-3">
                {data?.upcomingBookings?.map?.((booking: any, i: number) => {
                  const st = statusMap?.[booking?.status ?? ''] ?? { label: booking?.status ?? '', variant: 'outline' as const };
                  const pm = paymentMap?.[booking?.paymentStatus ?? ''] ?? { label: booking?.paymentStatus ?? '', className: '' };
                  const dateStr = booking?.date ? new Date(booking.date).toLocaleDateString('pt-BR') : '';

                  return (
                    <motion.div
                      key={booking?.id ?? i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + i * 0.08 }}
                      className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Car className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{booking?.clientName ?? 'Cliente'}</p>
                          <p className="text-xs text-muted-foreground">
                            {booking?.serviceName ?? ''} &bull; {booking?.clientVehicle ?? ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mt-2 sm:mt-0">
                        <span className="text-xs text-muted-foreground font-mono">
                          {dateStr} {booking?.time ?? ''}
                        </span>
                        <Badge variant={st?.variant}>{st?.label ?? ''}</Badge>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${pm?.className ?? ''}`}>
                          {pm?.label ?? ''}
                        </span>
                        <span className="text-sm font-semibold text-primary">
                          R$ {(booking?.servicePrice ?? 0)?.toFixed?.(2)}
                        </span>
                      </div>
                    </motion.div>
                  );
                }) ?? []}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
