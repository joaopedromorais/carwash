'use client';

import { useEffect, useState, useCallback } from 'react';
import { Wrench, Plus, Pencil, Trash2, Clock, DollarSign } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface ServiceData {
  id: string;
  name: string;
  description: string | null;
  price: number;
  duration: number;
}

export function ServicesContent() {
  const [services, setServices] = useState<ServiceData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceData | null>(null);
  const [form, setForm] = useState({ name: '', description: '', price: '', duration: '' });
  const [saving, setSaving] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      const res = await fetch('/api/services');
      const data = await res?.json?.();
      setServices(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error(e);
      toast.error('Erro ao carregar serviços');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadServices(); }, [loadServices]);

  const openCreate = () => {
    setEditingService(null);
    setForm({ name: '', description: '', price: '', duration: '' });
    setDialogOpen(true);
  };

  const openEdit = (s: ServiceData) => {
    setEditingService(s);
    setForm({
      name: s?.name ?? '',
      description: s?.description ?? '',
      price: String(s?.price ?? ''),
      duration: String(s?.duration ?? ''),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form?.name || !form?.price || !form?.duration) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const url = editingService ? `/api/services/${editingService.id}` : '/api/services';
      const method = editingService ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res?.ok) {
        const err = await res?.json?.();
        throw new Error(err?.error ?? 'Erro');
      }
      toast.success(editingService ? 'Serviço atualizado!' : 'Serviço criado!');
      setDialogOpen(false);
      loadServices();
    } catch (e: any) {
      toast.error(e?.message ?? 'Erro ao salvar serviço');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente remover este serviço?')) return;
    try {
      await fetch(`/api/services/${id}`, { method: 'DELETE' });
      toast.success('Serviço removido!');
      loadServices();
    } catch (e: any) {
      toast.error('Erro ao remover serviço');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Serviços</h1>
          <p className="text-muted-foreground mt-1">Gerencie os serviços oferecidos</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Serviço
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i: number) => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : (services?.length ?? 0) === 0 ? (
        <Card style={{ boxShadow: 'var(--shadow-sm)' }}>
          <CardContent className="py-12 text-center">
            <Wrench className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum serviço cadastrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services?.map?.((s: ServiceData, i: number) => (
            <motion.div
              key={s?.id ?? i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="hover:scale-[1.02] transition-transform h-full" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-teal-500/10 flex items-center justify-center">
                        <Wrench className="w-5 h-5 text-teal-600" />
                      </div>
                      <h3 className="font-semibold">{s?.name ?? ''}</h3>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(s)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(s?.id ?? '')}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  {s?.description && (
                    <p className="text-sm text-muted-foreground mt-3 flex-1">{s.description}</p>
                  )}
                  <div className="mt-4 flex items-center gap-4 pt-3 border-t border-border">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-emerald-600" />
                      <span className="font-semibold text-emerald-600">R$ {(s?.price ?? 0)?.toFixed?.(2)}</span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{s?.duration ?? 0} min</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )) ?? []}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingService ? 'Editar Serviço' : 'Novo Serviço'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input value={form?.name ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), name: e?.target?.value ?? '' })} placeholder="Nome do serviço" />
            </div>
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea value={form?.description ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), description: e?.target?.value ?? '' })} placeholder="Descrição do serviço" rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preço (R$) *</Label>
                <Input type="number" step="0.01" min="0" value={form?.price ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), price: e?.target?.value ?? '' })} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Duração (min) *</Label>
                <Input type="number" min="1" value={form?.duration ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), duration: e?.target?.value ?? '' })} placeholder="60" />
              </div>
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
