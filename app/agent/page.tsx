'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { AgentStats } from '@/components/dashboard/agent-stats';
import { AgentAlertsWidget } from '@/components/dashboard/agent-alerts-widget';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { Report } from '@/lib/types';
import { fetchReports } from '@/lib/report-service';
import { fetchActiveAlerts } from '@/lib/alert-service';
import { fetchLowMedicationStocks } from '@/lib/medication-stock-service';
import { fetchRegions } from '@/lib/region-service';

export default function AgentDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoadingReports, setIsLoadingReports] = useState(true);
  const [alertsCount, setAlertsCount] = useState(0);
  const [lowStocksCount, setLowStocksCount] = useState(0);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [regionName, setRegionName] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoadingReports(true);
      setStatsError(null);
      try {
        if (!user) return;
        const [reportsData, activeAlerts, lowStocks, allRegions] = await Promise.all([
          fetchReports(),
          fetchActiveAlerts(),
          fetchLowMedicationStocks(),
          fetchRegions(),
        ]);
  
        if (!cancelled) {
          setReports(reportsData);
          setAlertsCount(activeAlerts.length);
          setLowStocksCount(lowStocks.length);
  
          // Trouver le nom de la région à partir de user.regionId
          if (user.regionId) {
            const region = allRegions.find((r) => r.id === user.regionId);
            if (region) setRegionName(region.name);
          }
        }
      } catch (e: any) {
        if (!cancelled) {
          setStatsError(
            e?.response?.data?.message || e?.message || 'Erreur lors du chargement des statistiques'
          );
        }
      } finally {
        if (!cancelled) setIsLoadingReports(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const recentReports = useMemo(() => reports.slice(0, 5), [reports]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Bienvenue, {user.firstName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Région: {user.regionId}
          </p>
        </div>

        {/* Stats */}
        <AgentStats
          regionName={user.regionId || 'N/A'}
          reportsCount={reports.length}
          alertsCount={alertsCount}
          lowStocksCount={lowStocksCount}
        />

        {/* Alerts and Recent Reports */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AgentAlertsWidget region={user.regionId || ''} />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Rapports Récents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {statsError && (
                  <div className="rounded-md border border-destructive/30 bg-destructive/10 p-2 text-xs text-destructive">
                    {statsError}
                  </div>
                )}
                {isLoadingReports ? (
                  <div className="text-sm text-muted-foreground">Chargement...</div>
                ) : recentReports.length === 0 ? (
                  <div className="text-sm text-muted-foreground">Aucun rapport</div>
                ) : (
                  recentReports.slice(0, 3).map((report) => (
                    <div key={report.id} className="p-3 border rounded-lg hover:bg-accent/5 transition">
                      <p className="font-medium text-sm">{report.healthCenterName || report.healthCenterId}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {report.reportDate.toLocaleDateString('fr-FR')}
                      </p>
                      <span className="text-xs mt-2 inline-block px-2 py-1 rounded bg-primary/20 text-primary">
                        {report.confirmedCases} cas
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
