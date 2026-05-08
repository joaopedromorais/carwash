'use client';

import { useEffect, useState } from 'react';
import { Save, MessageCircleMore } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

type ConfigForm = {
  phoneNumberId: string;
  businessAccountId: string;
  accessToken: string;
  verifyToken: string;
  appSecret: string;
  apiVersion: string;
  webhookUrl: string;
  defaultCountryCode: string;
  enabled: boolean;
};

const initialForm: ConfigForm = {
  phoneNumberId: '',
  businessAccountId: '',
  accessToken: '',
  verifyToken: '',
  appSecret: '',
  apiVersion: 'v20.0',
  webhookUrl: '',
  defaultCountryCode: '55',
  enabled: true,
};

export function WhatsAppConfigForm() {
  const [form, setForm] = useState<ConfigForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadConfig = async () => {
      try {
        const res = await fetch('/api/whatsapp/config');
        if (!res.ok) throw new Error('Falha ao carregar configuração');

        const data = await res.json();
        if (!data?.configured) return;

        setForm({
          phoneNumberId: data.phoneNumberId ?? '',
          businessAccountId: data.businessAccountId ?? '',
          accessToken: '',
          verifyToken: data.verifyToken ?? '',
          appSecret: data.appSecret ?? '',
          apiVersion: data.apiVersion ?? 'v20.0',
          webhookUrl: data.webhookUrl ?? '',
          defaultCountryCode: data.defaultCountryCode ?? '55',
          enabled: data.enabled ?? true,
        });
      } catch (error: any) {
        toast.error(error?.message ?? 'Erro ao carregar configuração');
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, []);

  const handleChange = (key: keyof ConfigForm, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!form.phoneNumberId) {
      toast.error('phoneNumberId é obrigatório');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/whatsapp/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Erro ao salvar configuração');

      toast.success('Configuração de WhatsApp salva com sucesso');
      setForm((prev) => ({ ...prev, accessToken: '' }));
    } catch (error: any) {
      toast.error(error?.message ?? 'Erro ao salvar configuração');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-lg bg-muted animate-pulse" />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircleMore className="h-5 w-5 text-primary" />
          Configuração da API
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Phone Number ID *</Label>
          <Input
            value={form.phoneNumberId}
            onChange={(e) => handleChange('phoneNumberId', e.target.value)}
            placeholder="ex: 123456789012345"
          />
        </div>

        <div className="space-y-2">
          <Label>Business Account ID</Label>
          <Input
            value={form.businessAccountId}
            onChange={(e) => handleChange('businessAccountId', e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Access Token {`(preencher apenas para atualizar)`}</Label>
          <Input
            value={form.accessToken}
            type="password"
            onChange={(e) => handleChange('accessToken', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>Verify Token</Label>
            <Input
              value={form.verifyToken}
              onChange={(e) => handleChange('verifyToken', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>App Secret</Label>
            <Input
              value={form.appSecret}
              type="password"
              onChange={(e) => handleChange('appSecret', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label>API Version</Label>
            <Input
              value={form.apiVersion}
              onChange={(e) => handleChange('apiVersion', e.target.value)}
              placeholder="v20.0"
            />
          </div>
          <div className="space-y-2">
            <Label>DDI Padrão</Label>
            <Input
              value={form.defaultCountryCode}
              onChange={(e) => handleChange('defaultCountryCode', e.target.value)}
              placeholder="55"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Webhook URL</Label>
          <Input
            value={form.webhookUrl}
            onChange={(e) => handleChange('webhookUrl', e.target.value)}
            placeholder="https://seu-dominio.com/api/whatsapp/webhook"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.enabled}
            onChange={(e) => handleChange('enabled', e.target.checked)}
          />
          Habilitar envio de mensagens
        </label>

        <Button onClick={handleSave} disabled={saving}>
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Salvando...' : 'Salvar Configuração'}
        </Button>
      </CardContent>
    </Card>
  );
}
