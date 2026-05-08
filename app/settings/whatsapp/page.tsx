import { WhatsAppConfigForm } from './_components/whatsapp-config-form';
import { WhatsAppTest } from './_components/whatsapp-test';

export const dynamic = 'force-dynamic';

export default function WhatsAppSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">WhatsApp</h1>
        <p className="text-muted-foreground mt-1">
          Configure a integração oficial da Meta WhatsApp Cloud API por tenant.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <WhatsAppConfigForm />
        <WhatsAppTest />
      </div>
    </div>
  );
}
