'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Settings, Upload, Palette, Building2, Save, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import NextImage from 'next/image';

interface SettingsData {
  companyName: string;
  primaryColor: string;
  logoPath: string | null;
  logoIsPublic: boolean;
  logoUrl: string | null;
}

const colorOptions = [
  { label: 'Azul Céu', value: '#0EA5E9' },
  { label: 'Teal', value: '#14B8A6' },
  { label: 'Azul', value: '#3B82F6' },
  { label: 'Verde', value: '#22C55E' },
  { label: 'Roxo', value: '#8B5CF6' },
  { label: 'Laranja', value: '#F97316' },
];

export function SettingsContent() {
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({ companyName: '', primaryColor: '#0EA5E9' });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const loadSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      const data = await res?.json?.();
      setSettings(data ?? null);
      setForm({
        companyName: data?.companyName ?? 'AutoWash Pro',
        primaryColor: data?.primaryColor ?? '#0EA5E9',
      });
    } catch (e: any) {
      console.error(e);
      toast.error('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res?.ok) throw new Error('Erro ao salvar');
      const data = await res?.json?.();
      setSettings(data ?? null);
      toast.success('Configurações salvas!');
      // Notify sidebar/login to refresh
      window.dispatchEvent(new Event('settings-updated'));
    } catch (e: any) {
      toast.error(e?.message ?? 'Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const uploadLocalFallback = async (file: File): Promise<boolean> => {
    const formData = new FormData();
    formData.append('file', file);

    const uploadRes = await fetch('/api/upload/local', {
      method: 'POST',
      body: formData,
    });

    if (!uploadRes?.ok) throw new Error('Erro ao fazer upload local');

    const uploadData = await uploadRes?.json?.();
    if (!uploadData?.url) throw new Error('Erro ao processar upload');

    // Save logo URL to settings
    const settingsRes = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ logoUrl: uploadData.url }),
    });
    const settingsData = await settingsRes?.json?.();
    setSettings(settingsData ?? null);
    return true;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e?.target?.files?.[0];
    if (!file) return;

    if ((file?.size ?? 0) > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB');
      return;
    }

    setUploading(true);
    try {
      let uploaded = false;

      // Try S3 presigned upload first
      try {
        const presignRes = await fetch('/api/upload/presigned', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file?.name ?? 'logo.png',
            contentType: file?.type ?? 'image/png',
            isPublic: true,
          }),
        });
        const presignData = await presignRes?.json?.();
        const { uploadUrl, cloud_storage_path } = presignData ?? {};

        if (uploadUrl && cloud_storage_path) {
          const url = new URL(uploadUrl);
          const signedHeaders = url?.searchParams?.get?.('X-Amz-SignedHeaders') ?? '';
          const headers: Record<string, string> = {
            'Content-Type': file?.type ?? 'image/png',
          };
          if (signedHeaders?.includes?.('content-disposition')) {
            headers['Content-Disposition'] = 'attachment';
          }

          const uploadRes = await fetch(uploadUrl, {
            method: 'PUT',
            headers,
            body: file,
          });

          if (uploadRes?.ok) {
            const settingsRes = await fetch('/api/settings', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ logoPath: cloud_storage_path, logoIsPublic: true }),
            });
            const settingsData = await settingsRes?.json?.();
            setSettings(settingsData ?? null);
            uploaded = true;
          }
        }
      } catch {
        // S3 not configured, fall through to local upload
      }

      // Fallback to local upload
      if (!uploaded) {
        await uploadLocalFallback(file);
      }

      toast.success('Logo atualizado!');
      window.dispatchEvent(new Event('settings-updated'));
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message ?? 'Erro ao fazer upload do logo');
    } finally {
      setUploading(false);
      if (fileInputRef?.current) fileInputRef.current.value = '';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted animate-pulse rounded" />
        <div className="h-64 bg-muted animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground mt-1">Personalize seu sistema</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Info */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card style={{ boxShadow: 'var(--shadow-md)' }}>
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" />
                Informações da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome da Empresa</Label>
                <Input
                  value={form?.companyName ?? ''}
                  onChange={(e: any) => setForm({ ...(form ?? {}), companyName: e?.target?.value ?? '' })}
                  placeholder="Nome da empresa"
                />
              </div>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Salvando...' : 'Salvar'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card style={{ boxShadow: 'var(--shadow-md)' }}>
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                Logo da Empresa
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="w-32 h-32 rounded-xl bg-muted flex items-center justify-center overflow-hidden relative">
                {settings?.logoUrl ? (
                  <NextImage src={settings.logoUrl} alt="Logo da empresa" fill className="object-contain" />
                ) : (
                  <Upload className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
                <Button
                  variant="outline"
                  onClick={() => fileInputRef?.current?.click?.()}
                  disabled={uploading}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {uploading ? 'Enviando...' : 'Enviar Logo'}
                </Button>
                <p className="text-xs text-muted-foreground mt-2">PNG, JPG ou SVG. Máximo 5MB.</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Theme Color */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card style={{ boxShadow: 'var(--shadow-md)' }}>
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Palette className="w-5 h-5 text-primary" />
                Cor Principal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {colorOptions?.map?.((color: any) => (
                  <button
                    key={color?.value ?? ''}
                    onClick={() => setForm({ ...(form ?? {}), primaryColor: color?.value ?? '' })}
                    className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                      form?.primaryColor === color?.value ? 'border-foreground' : 'border-transparent bg-muted/50 hover:bg-muted'
                    }`}
                  >
                    <div className="w-6 h-6 rounded-full" style={{ backgroundColor: color?.value ?? '#0EA5E9' }} />
                    <span className="text-xs font-medium">{color?.label ?? ''}</span>
                  </button>
                )) ?? []}
              </div>
              <div className="flex items-center gap-3">
                <Label className="text-xs">Personalizada:</Label>
                <input
                  type="color"
                  value={form?.primaryColor ?? '#0EA5E9'}
                  onChange={(e: any) => setForm({ ...(form ?? {}), primaryColor: e?.target?.value ?? '#0EA5E9' })}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <span className="text-xs font-mono text-muted-foreground">{form?.primaryColor ?? ''}</span>
              </div>
              <Button onClick={handleSave} disabled={saving}>
                <Save className="w-4 h-4 mr-2" />
                {saving ? 'Salvando...' : 'Salvar Cor'}
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
