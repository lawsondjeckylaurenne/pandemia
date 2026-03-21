'use client';

import { AdminStats } from '@/components/dashboard/admin-stats';
import { CasesByDiseaseChart } from '@/components/charts/cases-by-disease-chart';
import { CasesByRegionChart } from '@/components/charts/cases-by-region-chart';
import { AdminAlertsWidget } from '@/components/dashboard/admin-alerts-widget';
import { TogoMap } from '@/components/ui/togo-map';
import { useState, useEffect } from 'react';
import type { Alert } from '@/lib/types';
import { fetchActiveAlerts } from '@/lib/alert-service';

export default function AdminDashboard() {
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetchActiveAlerts().then(data => {
      if (!cancelled) setActiveAlerts(data);
    }).catch(console.error);
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tableau de Bord</h1>
          <p className="text-muted-foreground mt-1">Bienvenue sur PANDEMIA - Vue d'ensemble du système</p>
        </div>

        {/* Stats */}
        <AdminStats />

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <CasesByDiseaseChart />
          <CasesByRegionChart />
        </div>

        {/* Alerts & Map */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AdminAlertsWidget />
          </div>
          <div className="lg:col-span-1">
            <TogoMap alerts={activeAlerts} />
          </div>
        </div>
      </div>
    </div>
  );
}
