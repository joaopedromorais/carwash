'use client';

import { useEffect, useState, useCallback } from 'react';
import { CalendarDays, Plus, Pencil, XCircle, CheckCircle, Clock, DollarSign, Car, Filter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface BookingData {
  id: string;
  date: string;
  time: string;
  status: string;
  paymentStatus: string;
  notes: string | null;
  clientId: string;
  serviceId: string;
  clientName: string;
  clientPhone: string;
  clientVehicle: string;
  clientPlate: string;
  serviceName: string;
  servicePrice: number;
  serviceDuration: number;
}

interface ClientOption {
  id: string;
  name: string;
  vehicle: string;
  plate: string;
}

interface ServiceOption {
  id: string;
  name: string;
  price: number;
  duration: number;
}

const statusOptions = [
  { value: 'ALL', label: 'Todos' },
  { value: 'SCHEDULED', label: 'Agendado' },
  { value: 'COMPLETED', label: 'Concluído' },
  { value: 'CANCELLED', label: 'Cancelado' },
];

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  SCHEDULED: { label: 'Agendado', variant: 'default' },
  COMPLETED: { label: 'Concluído', variant: 'secondary' },
  CANCELLED: { label: 'Cancelado', variant: 'destructive' },
};

const paymentMap: Record<string, { label: string; className: string }> = {
  PENDING: { label: 'Pendente', className: 'bg-amber-100 text-amber-700' },
  PAID: { label: 'Pago', className: 'bg-emerald-100 text-emerald-700' },
};

export function BookingsContent() {
  const [bookings, setBookings] = useState<BookingData[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterDate, setFilterDate] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState<BookingData | null>(null);
  const [form, setForm] = useState({
    clientId: '', serviceId: '', date: '', time: '', notes: '', status: 'SCHEDULED', paymentStatus: 'PENDING',
  });
  const [saving, setSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filterStatus && filterStatus !== 'ALL') params.set('status', filterStatus);
      if (filterDate) params.set('date', filterDate);
      const res = await fetch(`/api/bookings?${params.toString()}`);
      const data = await res?.json?.();
      setBookings(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error(e);
      toast.error('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterDate]);

  const loadOptions = useCallback(async () => {
    try {
      const [cRes, sRes] = await Promise.all([fetch('/api/clients'), fetch('/api/services')]);
      const cData = await cRes?.json?.();
      const sData = await sRes?.json?.();
      setClients(Array.isArray(cData) ? cData : []);
      setServices(Array.isArray(sData) ? sData : []);
    } catch (e: any) {
      console.error(e);
    }
  }, []);

  useEffect(() => { loadBookings(); }, [loadBookings]);
  useEffect(() => { loadOptions(); }, [loadOptions]);

  const openCreate = () => {
    setEditingBooking(null);
    const todayStr = new Date().toISOString().split('T')[0];
    setForm({ clientId: '', serviceId: '', date: todayStr ?? '', time: '09:00', notes: '', status: 'SCHEDULED', paymentStatus: 'PENDING' });
    setDialogOpen(true);
  };

  const openEdit = (b: BookingData) => {
    setEditingBooking(b);
    const dateStr = b?.date ? new Date(b.date).toISOString().split('T')[0] : '';
    setForm({
      clientId: b?.clientId ?? '',
      serviceId: b?.serviceId ?? '',
      date: dateStr ?? '',
      time: b?.time ?? '',
      notes: b?.notes ?? '',
      status: b?.status ?? 'SCHEDULED',
      paymentStatus: b?.paymentStatus ?? 'PENDING',
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form?.clientId || !form?.serviceId || !form?.date || !form?.time) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const url = editingBooking ? `/api/bookings/${editingBooking.id}` : '/api/bookings';
      const method = editingBooking ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res?.ok) {
        const err = await res?.json?.();
        throw new Error(err?.error ?? 'Erro');
      }
      toast.success(editingBooking ? 'Agendamento atualizado!' : 'Agendamento criado!');
      setDialogOpen(false);
      loadBookings();
    } catch (e: any) {
      toast.error(e?.message ?? 'Erro ao salvar agendamento');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async (id: string) => {
    if (!confirm('Deseja realmente cancelar este agendamento?')) return;
    try {
      await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
      toast.success('Agendamento cancelado!');
      loadBookings();
    } catch (e: any) {
      toast.error('Erro ao cancelar agendamento');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      toast.success('Status atualizado!');
      loadBookings();
    } catch (e: any) {
      toast.error('Erro ao atualizar status');
    }
  };

  const handlePaymentChange = async (id: string, paymentStatus: string) => {
    try {
      await fetch(`/api/bookings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus }),
      });
      toast.success('Pagamento atualizado!');
      loadBookings();
    } catch (e: any) {
      toast.error('Erro ao atualizar pagamento');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Agendamentos</h1>
          <p className="text-muted-foreground mt-1">Gerencie todos os agendamentos</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Agendamento
        </Button>
      </div>

      {/* Filters */}
      <Card style={{ boxShadow: 'var(--shadow-sm)' }}>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filtros:</span>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Status</Label>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions?.map?.((opt: any) => (
                    <SelectItem key={opt?.value ?? ''} value={opt?.value ?? ''}>{opt?.label ?? ''}</SelectItem>
                  )) ?? []}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Data</Label>
              <Input
                type="date"
                value={filterDate}
                onChange={(e: any) => setFilterDate(e?.target?.value ?? '')}
                className="w-44"
              />
            </div>
            {(filterDate || filterStatus !== 'ALL') && (
              <Button variant="ghost" size="sm" onClick={() => { setFilterDate(''); setFilterStatus('ALL'); }}>
                Limpar filtros
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i: number) => (
            <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : (bookings?.length ?? 0) === 0 ? (
        <Card style={{ boxShadow: 'var(--shadow-sm)' }}>
          <CardContent className="py-12 text-center">
            <CalendarDays className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum agendamento encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {bookings?.map?.((b: BookingData, i: number) => {
            const st = statusMap?.[b?.status ?? ''] ?? { label: b?.status ?? '', variant: 'outline' as const };
            const pm = paymentMap?.[b?.paymentStatus ?? ''] ?? { label: b?.paymentStatus ?? '', className: '' };
            const dateStr = b?.date ? new Date(b.date).toLocaleDateString('pt-BR') : '';

            return (
              <motion.div
                key={b?.id ?? i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="hover:bg-muted/30 transition-colors" style={{ boxShadow: 'var(--shadow-sm)' }}>
                  <CardContent className="p-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Car className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{b?.clientName ?? ''}</span>
                            <span className="text-xs text-muted-foreground font-mono">{b?.clientPlate ?? ''}</span>
                          </div>
                          <div className="text-xs text-muted-foreground mt-0.5">
                            {b?.serviceName ?? ''} &bull; {b?.clientVehicle ?? ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground font-mono flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" /> {dateStr} {b?.time ?? ''}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {b?.serviceDuration ?? 0}min
                        </span>
                        <Badge variant={st?.variant}>{st?.label ?? ''}</Badge>
                        <button
                          onClick={() => handlePaymentChange(b?.id ?? '', b?.paymentStatus === 'PAID' ? 'PENDING' : 'PAID')}
                          className={`text-xs px-2 py-0.5 rounded-full cursor-pointer hover:opacity-80 transition-opacity ${pm?.className ?? ''}`}
                        >
                          {pm?.label ?? ''}
                        </button>
                        <span className="text-sm font-semibold text-primary">
                          R$ {(b?.servicePrice ?? 0)?.toFixed?.(2)}
                        </span>
                      </div>

                      <div className="flex gap-1 shrink-0">
                        {b?.status === 'SCHEDULED' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Concluir"
                            onClick={() => handleStatusChange(b?.id ?? '', 'COMPLETED')}
                          >
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" title="Editar" onClick={() => openEdit(b)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        {b?.status !== 'CANCELLED' && (
                          <Button variant="ghost" size="icon" title="Cancelar" onClick={() => handleCancel(b?.id ?? '')}>
                            <XCircle className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          }) ?? []}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingBooking ? 'Editar Agendamento' : 'Novo Agendamento'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Cliente *</Label>
              <Select value={form?.clientId ?? ''} onValueChange={(v: string) => setForm({ ...(form ?? {}), clientId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients?.map?.((c: ClientOption) => (
                    <SelectItem key={c?.id ?? ''} value={c?.id ?? ''}>
                      {c?.name ?? ''} - {c?.vehicle ?? ''} ({c?.plate ?? ''})
                    </SelectItem>
                  )) ?? []}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Serviço *</Label>
              <Select value={form?.serviceId ?? ''} onValueChange={(v: string) => setForm({ ...(form ?? {}), serviceId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um serviço" />
                </SelectTrigger>
                <SelectContent>
                  {services?.map?.((s: ServiceOption) => (
                    <SelectItem key={s?.id ?? ''} value={s?.id ?? ''}>
                      {s?.name ?? ''} - R$ {(s?.price ?? 0)?.toFixed?.(2)} ({s?.duration ?? 0}min)
                    </SelectItem>
                  )) ?? []}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data *</Label>
                <Input type="date" value={form?.date ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), date: e?.target?.value ?? '' })} />
              </div>
              <div className="space-y-2">
                <Label>Hora *</Label>
                <Input type="time" value={form?.time ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), time: e?.target?.value ?? '' })} />
              </div>
            </div>
            {editingBooking && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={form?.status ?? 'SCHEDULED'} onValueChange={(v: string) => setForm({ ...(form ?? {}), status: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SCHEDULED">Agendado</SelectItem>
                      <SelectItem value="COMPLETED">Concluído</SelectItem>
                      <SelectItem value="CANCELLED">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Pagamento</Label>
                  <Select value={form?.paymentStatus ?? 'PENDING'} onValueChange={(v: string) => setForm({ ...(form ?? {}), paymentStatus: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pendente</SelectItem>
                      <SelectItem value="PAID">Pago</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Observações</Label>
              <Textarea
                value={form?.notes ?? ''}
                onChange={(e: any) => setForm({ ...(form ?? {}), notes: e?.target?.value ?? '' })}
                placeholder="Observações sobre o agendamento"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
