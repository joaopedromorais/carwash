'use client';

import { useState } from 'react';
import { Send, FlaskConical } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export function WhatsAppTest() {
  const [to, setTo] = useState('');
  const [message, setMessage] = useState('Olá! Teste de envio via WhatsApp Cloud API.');
  const [sending, setSending] = useState(false);

  const handleTest = async () => {
    if (!to) {
      toast.error('Informe um número para teste');
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ to, message }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? 'Falha no envio do teste');

      toast.success(`Mensagem enviada com sucesso${data?.messageId ? ` (ID: ${data.messageId})` : ''}`);
    } catch (error: any) {
      toast.error(error?.message ?? 'Falha no teste de WhatsApp');
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FlaskConical className="h-5 w-5 text-primary" />
          Teste de Envio
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>Número destino (com DDD)</Label>
          <Input
            placeholder="11999999999"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Mensagem</Label>
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        <Button onClick={handleTest} disabled={sending}>
          <Send className="w-4 h-4 mr-2" />
          {sending ? 'Enviando...' : 'Enviar Mensagem de Teste'}
        </Button>
      </CardContent>
    </Card>
  );
}
