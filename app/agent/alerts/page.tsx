'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { ALERT_LEVELS } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import type { Alert, Disease } from '@/lib/types';
import { fetchAlerts } from '@/lib/alert-service';
import { fetchRegions } from '@/lib/region-service';
import { fetchDiseases } from '@/lib/disease-service';

export default function AgentAlertsPage() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [regionName, setRegionName] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const load = async () => {
      try {
        const [allAlerts, allRegions, allDiseases] = await Promise.all([
          fetchAlerts(),
          fetchRegions(),
          fetchDiseases(),
        ]);

        if (cancelled) return;

        if (user.regionId) {
          const region = allRegions.find((r) => r.id === user.regionId);
          if (region) setRegionName(region.name);
        }

        setAlerts(allAlerts);
        setDiseases(allDiseases);
      } catch (error) {
        console.error('Erreur lors du chargement des alertes agent:', error);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const regionalAlerts = useMemo(() => {
    let filtered = regionName ? alerts.filter((a) => a.region === regionName) : [];

    if (statusFilter !== 'all') {
      filtered = filtered.filter((a) => a.status === statusFilter);
    }

    if (levelFilter !== 'all') {
      filtered = filtered.filter((a) => a.level === levelFilter);
    }

    return filtered;
  }, [alerts, regionName, statusFilter, levelFilter]);

  const getDiseaseName = (id: string) =>
    diseases.find((d) => d.id === id)?.name || 'Inconnue';

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Alertes de ma Région</h1>
          <p className="text-muted-foreground mt-1">
            {regionName || 'Région non assignée'}
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 bg-accent/5 p-4 rounded-lg border border-accent/10">
          <div className="w-full md:w-48">
            <label className="text-xs font-medium mb-1 block">Statut</label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tous les statuts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="active">Actives</SelectItem>
                <SelectItem value="resolved">Résolues</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-48">
            <label className="text-xs font-medium mb-1 block">Niveau d'alerte</label>
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tous les niveaux" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les niveaux</SelectItem>
                <SelectItem value="low">Faible</SelectItem>
                <SelectItem value="medium">Moyen</SelectItem>
                <SelectItem value="high">Élevé</SelectItem>
                <SelectItem value="critical">Critique</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-3">
          {regionalAlerts.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Aucune alerte active pour votre région
              </CardContent>
            </Card>
          ) : (
            regionalAlerts.map((alert) => {
              const level = ALERT_LEVELS[alert.level];
              return (
                <Card key={alert.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div
                        className="w-3 h-3 rounded-full mt-1"
                        style={{ backgroundColor: level.color }}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{alert.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {alert.description}
                        </p>
                        <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                          <span>Maladie: {getDiseaseName(alert.diseaseId)}</span>
                          <span>
                            Niveau:{' '}
                            <span
                              style={{ color: level.color }}
                              className="font-medium"
                            >
                              {level.label}
                            </span>
                          </span>
                          <span>
                            Status:{' '}
                            <span className="font-medium capitalize">{alert.status}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
