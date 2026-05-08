'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { LayoutDashboard, Users, Wrench, CalendarDays, Settings, LogOut, Droplets, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import NextImage from 'next/image';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/clients', label: 'Clientes', icon: Users },
  { href: '/services', label: 'Serviços', icon: Wrench },
  { href: '/bookings', label: 'Agendamentos', icon: CalendarDays },
  { href: '/settings', label: 'Configurações', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [companyName, setCompanyName] = useState('AutoWash');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const loadCompanyInfo = () => {
    fetch('/api/settings')
      .then((res) => res?.json?.())
      .then((data) => {
        if (data?.companyName) setCompanyName(data.companyName);
        if (data?.logoUrl) setLogoUrl(data.logoUrl);
        else setLogoUrl(null);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadCompanyInfo();
    // Listen for settings updates from the settings page
    const handler = () => loadCompanyInfo();
    window.addEventListener('settings-updated', handler);
    return () => window.removeEventListener('settings-updated', handler);
  }, []);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-primary text-white p-2 rounded-lg"
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full w-64 bg-card border-r border-border z-40 flex flex-col transition-transform duration-300',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
        style={{ boxShadow: 'var(--shadow-md)' }}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <div className="w-10 h-10 rounded-xl overflow-hidden relative flex-shrink-0">
                <NextImage src={logoUrl} alt="Logo" fill className="object-contain" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center flex-shrink-0">
                <Droplets className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display font-bold text-lg tracking-tight truncate">{companyName}</h2>
              <p className="text-xs text-muted-foreground">Gestão</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems?.map?.((item: any) => {
            const Icon = item?.icon;
            const isActive = pathname?.startsWith?.(item?.href);
            return (
              <Link
                key={item?.href}
                href={item?.href ?? '/dashboard'}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary text-white'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{item?.label ?? ''}</span>
              </Link>
            );
          }) ?? []}
        </nav>

        <div className="p-4 border-t border-border">
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-destructive"
            onClick={() => signOut?.({ callbackUrl: '/login' })}
          >
            <LogOut className="w-4 h-4 mr-3" />
            Sair
          </Button>
        </div>
      </aside>
    </>
  );
}
