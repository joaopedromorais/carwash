import { AdminShell } from '@/components/admin-shell';

export default function ClientsLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
