'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ALERT_LEVELS, ROUTES } from '@/lib/constants';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { fetchAlerts } from '@/lib/alert-service';
import type { Alert } from '@/lib/types';

export function AdminAlertsWidget() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const all = await fetchAlerts();
        if (!cancelled) setAlerts(all.slice(0, 5));
      } catch (error) {
        console.error('Erreur lors du chargement des alertes récentes:', error);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-accent" />
          Alertes Récentes
        </CardTitle>
        <Link href={ROUTES.ADMIN_ALERTS}>
          <Button variant="ghost" size="sm" className="gap-1">
            Voir Tout
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune alerte récente</p>
          ) : (
            alerts.map((alert) => {
              const level = ALERT_LEVELS[alert.level];
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 rounded-lg border"
                  style={{ borderColor: level.borderColor, backgroundColor: level.bgColor }}
                >
                  <div
                    className="w-3 h-3 rounded-full mt-1"
                    style={{ backgroundColor: level.color }}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.region}</p>
                    <p className="text-xs mt-1" style={{ color: level.color }}>
                      Status: {alert.status}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
