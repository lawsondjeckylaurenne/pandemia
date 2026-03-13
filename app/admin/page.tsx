'use client';

import { AdminStats } from '@/components/dashboard/admin-stats';
import { CasesByDiseaseChart } from '@/components/charts/cases-by-disease-chart';
import { CasesByRegionChart } from '@/components/charts/cases-by-region-chart';
import { AdminAlertsWidget } from '@/components/dashboard/admin-alerts-widget';

export default function AdminDashboard() {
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

        {/* Recent Alerts */}
        <AdminAlertsWidget />
      </div>
    </div>
  );
}
