'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, AlertTriangle, Package, TrendingUp } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}

function StatCard({ title, value, icon, color, trend }: StatCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <TrendingUp className="h-3 w-3" />
            {trend}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface AgentStatsProps {
  regionName: string;
  reportsCount: number;
  alertsCount: number;
  lowStocksCount: number;
}

export function AgentStats({ regionName, reportsCount, alertsCount, lowStocksCount }: AgentStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Mes Rapports"
        value={reportsCount}
        icon={<FileText className="h-4 w-4 text-white" />}
        color="bg-primary"
      />
      <StatCard
        title="Alertes Régionales"
        value={alertsCount}
        icon={<AlertTriangle className="h-4 w-4 text-white" />}
        color="bg-accent"
      />
      <StatCard
        title="Stocks Bas"
        value={lowStocksCount}
        icon={<Package className="h-4 w-4 text-white" />}
        color="bg-yellow-500"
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
