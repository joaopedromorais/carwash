import { AdminShell } from '@/components/admin-shell';

export default function BookingsLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
