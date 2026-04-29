'use client';

import { useEffect, useState, useCallback } from 'react';
import { Users, Plus, Search, Pencil, Trash2, Phone, Mail, Car } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface ClientData {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  vehicle: string;
  plate: string;
}

export function ClientsContent() {
  const [clients, setClients] = useState<ClientData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientData | null>(null);
  const [form, setForm] = useState({ name: '', phone: '', email: '', vehicle: '', plate: '' });
  const [saving, setSaving] = useState(false);

  const loadClients = useCallback(async (searchTerm?: string) => {
    try {
      const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
      const res = await fetch(`/api/clients${params}`);
      const data = await res?.json?.();
      setClients(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error(e);
      toast.error('Erro ao carregar clientes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadClients(); }, [loadClients]);

  useEffect(() => {
    const t = setTimeout(() => loadClients(search), 300);
    return () => clearTimeout(t);
  }, [search, loadClients]);

  const openCreate = () => {
    setEditingClient(null);
    setForm({ name: '', phone: '', email: '', vehicle: '', plate: '' });
    setDialogOpen(true);
  };

  const openEdit = (c: ClientData) => {
    setEditingClient(c);
    setForm({ name: c?.name ?? '', phone: c?.phone ?? '', email: c?.email ?? '', vehicle: c?.vehicle ?? '', plate: c?.plate ?? '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form?.name || !form?.phone || !form?.vehicle || !form?.plate) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }
    setSaving(true);
    try {
      const url = editingClient ? `/api/clients/${editingClient.id}` : '/api/clients';
      const method = editingClient ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res?.ok) {
        const err = await res?.json?.();
        throw new Error(err?.error ?? 'Erro');
      }
      toast.success(editingClient ? 'Cliente atualizado!' : 'Cliente criado!');
      setDialogOpen(false);
      loadClients(search);
    } catch (e: any) {
      toast.error(e?.message ?? 'Erro ao salvar cliente');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente remover este cliente?')) return;
    try {
      await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      toast.success('Cliente removido!');
      loadClients(search);
    } catch (e: any) {
      toast.error('Erro ao remover cliente');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground mt-1">Gerencie sua base de clientes</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Novo Cliente
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome ou telefone..."
          className="pl-10"
          value={search}
          onChange={(e: any) => setSearch(e?.target?.value ?? '')}
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i: number) => (
            <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />
          ))}
        </div>
      ) : (clients?.length ?? 0) === 0 ? (
        <Card style={{ boxShadow: 'var(--shadow-sm)' }}>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum cliente encontrado</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clients?.map?.((c: ClientData, i: number) => (
            <motion.div
              key={c?.id ?? i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="hover:scale-[1.01] transition-transform" style={{ boxShadow: 'var(--shadow-sm)' }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{c?.name ?? ''}</h3>
                        <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {c?.phone ?? ''}</span>
                          {c?.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {c?.email}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(c)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(c?.id ?? '')}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                    <Car className="w-4 h-4" />
                    <span>{c?.vehicle ?? ''}</span>
                    <span className="font-mono bg-muted px-2 py-0.5 rounded text-xs">{c?.plate ?? ''}</span>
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
              {editingClient ? 'Editar Cliente' : 'Novo Cliente'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Nome *</Label>
              <Input value={form?.name ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), name: e?.target?.value ?? '' })} placeholder="Nome completo" />
            </div>
            <div className="space-y-2">
              <Label>Telefone *</Label>
              <Input value={form?.phone ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), phone: e?.target?.value ?? '' })} placeholder="(11) 99999-9999" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={form?.email ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), email: e?.target?.value ?? '' })} placeholder="email@exemplo.com" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Veículo *</Label>
                <Input value={form?.vehicle ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), vehicle: e?.target?.value ?? '' })} placeholder="Marca/Modelo Ano" />
              </div>
              <div className="space-y-2">
                <Label>Placa *</Label>
                <Input value={form?.plate ?? ''} onChange={(e: any) => setForm({ ...(form ?? {}), plate: e?.target?.value ?? '' })} placeholder="ABC-1234" />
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
