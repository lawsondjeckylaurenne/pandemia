'use client';

import { useEffect, useState } from 'react';
import { fetchAlertForecast } from '@/lib/alert-service';
import type { Alert, AlertForecast } from '@/lib/types';
import { ALERT_LEVELS } from '@/lib/constants';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Loader2, TrendingUp, Skull, ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '../ui/card';

interface AlertDetailsDialogProps {
  alert: Alert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AlertDetailsDialog({ alert, open, onOpenChange }: AlertDetailsDialogProps) {
  const [forecast, setForecast] = useState<AlertForecast | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && alert?.regionId && alert?.diseaseId) {
      setLoading(true);
      setError('');
      setForecast(null);
      console.log('Fetching forecast for:', { regionId: alert.regionId, diseaseId: alert.diseaseId });

      fetchAlertForecast(alert.regionId, alert.diseaseId, 14)
        .then(data => setForecast(data))
        .catch(err => {
          // Extraire l'erreur de manière plus robuste pour éviter le `{}` dans la console
          const status = err?.response?.status;
          const data = err?.response?.data;
          const msg = data?.message || data || err.message || "Erreur réseau ou interne";

          console.error("Erreur détaillée de l'API Prévision:", {
            message: err.message,
            status,
            data,
            params_sent: { regionId: alert.regionId, diseaseId: alert.diseaseId }
          });

          setError(`Erreur HTTP ${status || 'Inconnu'} : ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
        })
        .finally(() => setLoading(false));
    }
  }, [open, alert]);

  if (!alert) return null;

  const levelColor = ALERT_LEVELS[alert.level]?.color || '#000';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: levelColor }} />
            {alert.title}
          </DialogTitle>
          <DialogDescription className="text-sm">
            Statut: <span className="font-semibold capitalize">{alert.status}</span> • Région: {alert.region}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="p-4 bg-muted/30 rounded-lg">
            <h4 className="font-medium mb-1">Résumé de l'alerte</h4>
            <p className="text-sm text-foreground/80">{alert.description}</p>
          </div>

          {loading && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin mb-2 text-primary" />
              <p>L'IA analyse les données en cours...</p>
            </div>
          )}

          {!loading && error && (
            <div className="p-3 bg-red-100 text-red-800 rounded text-sm">
              {error}
            </div>
          )}

          {!loading && forecast && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">Score d'alerte global</span>
                  <span className="text-sm font-bold" style={{ color: levelColor }}>
                    {forecast.compositeScore.toFixed(1)} / 100
                  </span>
                </div>
                <Progress value={forecast.compositeScore} className="h-2" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                    <TrendingUp className="h-6 w-6 text-orange-500 mb-2" />
                    <p className="text-2xl font-bold text-foreground">
                      {forecast.reproductionNumber ? forecast.reproductionNumber.toFixed(2) : "N/A"}
                    </p>
                    <p className="text-xs text-muted-foreground">Taux de reproduction (R0)</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                    <Skull className="h-6 w-6 text-red-500 mb-2" />
                    <p className="text-2xl font-bold text-foreground">
                      {forecast.mortalityRate ? forecast.mortalityRate.toFixed(1) + '%' : "N/A"}
                    </p>
                    <p className="text-xs text-muted-foreground">Taux de mortalité estimé</p>
                  </CardContent>
                </Card>
              </div>

              {forecast.recommendations && forecast.recommendations.length > 0 && (
                <div>
                  <h4 className="font-semibold flex items-center gap-2 mb-2 text-foreground">
                    <ShieldCheck className="h-5 w-5 text-green-600" />
                    Recommandations de l'IA
                  </h4>
                  <ul className="list-disc pl-5 text-sm space-y-1 text-muted-foreground">
                    {forecast.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {forecast.predictions && forecast.predictions.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2 text-foreground">Prévisions (14 prochains jours)</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-sm">
                    {forecast.predictions.map((p, i) => (
                      <div key={i} className="bg-muted rounded p-2">
                        <div className="font-medium text-xs text-muted-foreground">Jour {p.day}</div>
                        <div className="text-orange-600 font-bold">{p.predictedCases} cas</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
