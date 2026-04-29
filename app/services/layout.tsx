import { AdminShell } from '@/components/admin-shell';

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
