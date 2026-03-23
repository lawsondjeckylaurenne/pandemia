'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, MapPin, Building2, AlertTriangle } from 'lucide-react';
import type { DashboardSummary } from '@/lib/dashboard-service';
import { fetchDashboardSummary } from '@/lib/dashboard-service';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}

interface AdminStatsProps {
  stats?: {
    confirmed: number;
    deaths: number;
    recovered: number;
    totalReports?: number;
    healthCenters?: number;
  } | null;
}

export function AdminStats({ stats }: AdminStatsProps) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchDashboardSummary();
        if (!cancelled) setSummary(data);
      } catch (error) {
        console.error('Erreur lors du chargement du résumé du dashboard:', error);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Cas Confirmés"
        value={stats ? stats.confirmed : (summary ? summary.totalConfirmedCases : '—')}
        icon={<Users className="h-4 w-4 text-white" />}
        color="bg-primary"
      />
      <StatCard
        title="Décès"
        value={stats ? stats.deaths : (summary ? summary.totalDeaths : '—')}
        icon={<AlertTriangle className="h-4 w-4 text-white" />}
        color="bg-red-500"
      />
      <StatCard
        title="Total Rapports"
        value={stats?.totalReports !== undefined ? stats.totalReports : (summary ? summary.totalReports : '—')}
        icon={<Building2 className="h-4 w-4 text-white" />}
        color="bg-accent"
      />
      <StatCard
        title={stats ? "Rétablis" : "Centres de Santé"}
        value={stats ? stats.recovered : (summary ? summary.totalHealthCenters : '—')}
        icon={stats ? <Users className="h-4 w-4 text-white" /> : <MapPin className="h-4 w-4 text-white" />}
        color="bg-secondary"
      />
    </div>
  );
}
