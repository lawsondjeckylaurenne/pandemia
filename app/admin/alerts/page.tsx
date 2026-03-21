'use client';

import { useState, useEffect } from 'react';
import type { Alert } from '@/lib/types';
import { fetchAlerts, resolveAlert } from '@/lib/alert-service';
import { ALERT_LEVELS } from '@/lib/constants';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle } from 'lucide-react';
import { AlertDetailsDialog } from '@/components/dashboard/alert-details-dialog';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [regionFilter, setRegionFilter] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [viewingAlert, setViewingAlert] = useState<Alert | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAlerts();
        setAlerts(data);
      } catch (error) {
        console.error('Erreur lors du chargement des alertes:', error);
        alert('Erreur lors du chargement des alertes');
      }
    };
    load();
  }, []);

  // Liste des régions disponibles pour le filtre (dérivée des alertes chargées)
  const availableRegions = Array.from(new Set(alerts.map((a) => a.region)));

  const filtered = alerts.filter((alert) => {
    if (regionFilter && regionFilter !== 'all' && alert.region !== regionFilter) return false;
    if (levelFilter && levelFilter !== 'all' && alert.level !== levelFilter) return false;
    if (statusFilter && statusFilter !== 'all' && alert.status !== statusFilter) return false;
    return true;
  });

  const handleResolve = async (alertId: string) => {
    try {
      // Appel réel à l'API pour marquer l'alerte comme résolue
      await resolveAlert(alertId);
      // Mise à jour locale de l'état pour refléter la résolution
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId ? { ...a, status: 'resolved', updatedAt: new Date() } : a
        )
      );
    } catch (error) {
      console.error("Erreur lors de la résolution de l'alerte:", error);
      alert("Erreur lors de la résolution de l'alerte");
    } finally {
      setSelectedAlert(null);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Alertes</h1>
          <p className="text-muted-foreground mt-1">Surveillez et gérez les alertes sanitaires</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Toutes les régions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les régions</SelectItem>
                {availableRegions.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                    
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les niveaux" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les niveaux</SelectItem>
                  <SelectItem value="low">Faible</SelectItem>
                  <SelectItem value="moderate">Modéré</SelectItem>
                  <SelectItem value="high">Élevé</SelectItem>
                  <SelectItem value="critical">Critique</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Tous les statuts" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tous les statuts</SelectItem>
                  <SelectItem value="active">Actif</SelectItem>
                  <SelectItem value="acknowledged">Reconnu</SelectItem>
                  <SelectItem value="resolved">Résolu</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Aucune alerte trouvée
              </CardContent>
            </Card>
          ) : (
            filtered.map((alert) => {
              const level = ALERT_LEVELS[alert.level];
              return (
                <Card 
                  key={alert.id} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => setViewingAlert(alert)}
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div
                          className="w-3 h-3 rounded-full mt-1"
                          style={{ backgroundColor: level.color }}
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground">{alert.title}</h3>
                          <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
                          <div className="flex gap-4 mt-3 text-xs text-muted-foreground">
                            <span>Région: {alert.region}</span>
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
                      {alert.status === 'active' && (
                        <Button
                          size="sm"
                          className="bg-primary hover:bg-primary/90"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAlert(alert);
                          }}
                        >
                          Résoudre
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        <AlertDialog open={!!selectedAlert} onOpenChange={(open) => !open && setSelectedAlert(null)}>
          <AlertDialogContent>
            <AlertDialogTitle>Résoudre l'alerte</AlertDialogTitle>
            <AlertDialogDescription>
              Êtes-vous sûr de vouloir marquer cette alerte comme résolue ?
            </AlertDialogDescription>
            <div className="flex gap-3 justify-end">
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                className="bg-primary hover:bg-primary/90"
                onClick={() => {
                  if (selectedAlert) handleResolve(selectedAlert.id);
                }}
              >
                Marquer comme Résolu
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDetailsDialog 
          alert={viewingAlert} 
          open={!!viewingAlert} 
          onOpenChange={(open) => !open && setViewingAlert(null)} 
        />
      </div>
    </div>
  );
}
