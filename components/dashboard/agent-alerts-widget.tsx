'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ALERT_LEVELS, ROUTES } from '@/lib/constants';
import type { Alert } from '@/lib/types';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { AlertDetailsDialog } from './alert-details-dialog';

interface AgentAlertsWidgetProps {
  alerts: Alert[];
}

export function AgentAlertsWidget({ alerts }: AgentAlertsWidgetProps) {
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const displayAlerts = alerts.slice(0, 4);

  return (
    <>
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <div className="w-5 h-5 flex items-center justify-center bg-accent/20 rounded-full text-accent">!</div>
          Alertes actives de ma Région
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
          {displayAlerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune alerte active pour votre région</p>
          ) : (
            displayAlerts.map((alert) => {
              const level = ALERT_LEVELS[alert.level];
              return (
                <div
                  key={alert.id}
                  className="flex items-start gap-3 p-3 rounded-lg border cursor-pointer hover:opacity-80 transition-opacity"
                  style={{ borderColor: level.borderColor, backgroundColor: level.bgColor }}
                  onClick={() => setSelectedAlert(alert)}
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
    <AlertDetailsDialog 
      alert={selectedAlert} 
      open={!!selectedAlert} 
      onOpenChange={(open) => !open && setSelectedAlert(null)} 
    />
    </>
  );
}
