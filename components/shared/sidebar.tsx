'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { ROUTES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  MapPin,
  Building2,
  Microscope,
  AlertTriangle,
  FileText,
  Package,
  LogOut,
  Menu,
  X,
  UserCog,
} from 'lucide-react';
import { useState } from 'react';

const adminMenu = [
  { icon: LayoutDashboard, label: 'Tableau de Bord', href: ROUTES.ADMIN_DASHBOARD },
  { icon: Users, label: 'Utilisateurs', href: ROUTES.ADMIN_USERS },
  { icon: MapPin, label: 'Régions', href: ROUTES.ADMIN_REGIONS },
  { icon: Building2, label: 'Centres de Santé', href: ROUTES.ADMIN_HEALTH_CENTERS },
  { icon: Microscope, label: 'Maladies', href: ROUTES.ADMIN_DISEASES },
  { icon: AlertTriangle, label: 'Alertes', href: ROUTES.ADMIN_ALERTS },
  { icon: FileText, label: 'Rapports', href: ROUTES.ADMIN_REPORTS },
  { icon: Package, label: 'Stocks de Médicaments', href: ROUTES.ADMIN_STOCKS },
];

const agentMenu = [
  { icon: LayoutDashboard, label: 'Tableau de Bord', href: ROUTES.AGENT_DASHBOARD },
  { icon: FileText, label: 'Soumettre un Rapport', href: ROUTES.AGENT_SUBMIT_REPORT },
  { icon: FileText, label: 'Mes Rapports', href: ROUTES.AGENT_MY_REPORTS },
  { icon: AlertTriangle, label: 'Alertes', href: ROUTES.AGENT_ALERTS },
  { icon: Package, label: 'Stocks', href: ROUTES.AGENT_STOCKS },
];

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menu = user?.role === 'admin' ? adminMenu : agentMenu;

  const handleLogout = () => {
    logout();
    router.push(ROUTES.LOGIN);
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <Link href={user?.role === 'admin' ? ROUTES.ADMIN_DASHBOARD : ROUTES.AGENT_DASHBOARD}>
          <h1 className="text-2xl font-bold text-primary">PANDEMIA</h1>
          <p className="text-xs text-muted-foreground mt-1">
            {user?.role === 'admin' ? 'Administration' : 'Agent'}
          </p>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
        {menu.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant={isActive ? 'default' : 'ghost'}
                className={cn(
                  'w-full justify-start',
                  isActive && 'bg-primary text-white hover:bg-primary/90'
                )}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.label}
              </Button>
            </Link>
          );
        })}
        
        {/* Profile Button */}
        <div className="my-4 pt-4 border-t border-border">
          <Link href={user?.role === 'admin' ? ROUTES.ADMIN_PROFILE : ROUTES.AGENT_PROFILE}>
            <Button
              variant={
                pathname === (user?.role === 'admin' ? ROUTES.ADMIN_PROFILE : ROUTES.AGENT_PROFILE)
                  ? 'default'
                  : 'ghost'
              }
              className={cn(
                'w-full justify-start',
                (pathname === (user?.role === 'admin' ? ROUTES.ADMIN_PROFILE : ROUTES.AGENT_PROFILE)) &&
                  'bg-primary text-white hover:bg-primary/90'
              )}
              onClick={() => setMobileOpen(false)}
            >
              <UserCog className="mr-3 h-5 w-5" />
              Mon Profil
            </Button>
          </Link>
        </div>
      </nav>

      <div className="p-4 border-t border-border space-y-2">
        <div className="text-sm">
          <p className="text-muted-foreground text-xs">Connecté en tant que</p>
          <p className="font-medium text-foreground">{user?.firstName} {user?.lastName}</p>
          {user?.region && <p className="text-xs text-muted-foreground">{user.region}</p>}
        </div>
        <Button
          variant="outline"
          className="w-full justify-start text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="mr-3 h-4 w-4" />
          Déconnexion
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col w-64 bg-card border-r border-border',
          className
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Navbar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border flex items-center px-4 z-50">
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
        >
          {mobileOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
        <h1 className="ml-3 text-xl font-bold text-primary">PANDEMIA</h1>
      </div>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setMobileOpen(false)} />
      )}
      <aside
        className={cn(
          'md:hidden fixed left-0 top-0 h-screen w-64 bg-card border-r border-border z-40 transform transition-transform duration-300 pt-16',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <SidebarContent />
      </aside>
    </>
  );
}
