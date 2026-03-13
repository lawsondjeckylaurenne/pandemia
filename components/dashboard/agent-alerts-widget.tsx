'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ALERT_LEVELS, ROUTES } from '@/lib/constants';
import { mockAlerts } from '@/lib/mock-data';
import { AlertTriangle, ArrowRight } from 'lucide-react';

interface AgentAlertsWidgetProps {
  region: string;
}

export function AgentAlertsWidget({ region }: AgentAlertsWidgetProps) {
  const regionalAlerts = mockAlerts.filter((a) => a.region === region).slice(0, 4);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-accent" />
          Alertes de ma Région
        </CardTitle>
        <Link href={ROUTES.AGENT_ALERTS}>
          <Button variant="ghost" size="sm" className="gap-1">
            Voir Tout
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {regionalAlerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune alerte pour votre région</p>
          ) : (
            regionalAlerts.map((alert) => {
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
                    <p className="text-xs mt-1" style={{ color: level.color }}>
                      {level.label} - {alert.status}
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
