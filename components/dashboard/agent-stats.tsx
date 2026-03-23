'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, AlertTriangle, Package, TrendingUp } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
  href?: string;
  subValue?: string; // Pour afficher les noms des médicaments par exemple
}

function StatCard({ title, value, icon, color, trend, href, subValue }: StatCardProps) {
  const content = (
    <Card className={`hover:shadow-lg transition-shadow h-full ${href ? 'hover:border-primary/50 cursor-pointer' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subValue && (
          <p className="text-xs font-medium text-destructive mt-1 truncate" title={subValue}>
            {subValue}
          </p>
        )}
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block w-full h-full">
        {content}
      </Link>
    );
  }

  return content;
}

interface AgentStatsProps {
  regionName: string;
  reportsCount: number;
  alertsCount: number;
  lowStocksCount: number;
  lowStockMeds?: string[];
}

export function AgentStats({ regionName, reportsCount, alertsCount, lowStocksCount, lowStockMeds }: AgentStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Mes Rapports"
        value={reportsCount}
        icon={<FileText className="h-4 w-4 text-white" />}
        color="bg-primary"
        href="/agent/my-reports"
      />
      <StatCard
        title="Alertes Régionales actives"
        value={alertsCount}
        icon={<AlertTriangle className="h-4 w-4 text-white" />}
        color="bg-accent"
        href="/agent/alerts"
      />
      <StatCard
        title="Stocks de medicaments Bas "
        value={lowStocksCount}
        subValue={lowStockMeds && lowStockMeds.length > 0 ? lowStockMeds.join(', ') : undefined}
        icon={<Package className="h-4 w-4 text-white" />}
        color="bg-yellow-500"
        href="/agent/stocks"
      />
      <StatCard
        title="Région"
        value={regionName || '—'}
        icon={<FileText className="h-4 w-4 text-white" />}
        color="bg-secondary"
      />
    </div>
  );
}
