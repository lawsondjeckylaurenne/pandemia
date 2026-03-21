'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import type { Report } from '@/lib/types';
import { Separator } from '@/components/ui/separator';

interface ReportDetailsDialogProps {
  report: Report | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReportDetailsDialog({ report, open, onOpenChange }: ReportDetailsDialogProps) {
  if (!report) return null;

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    reviewed: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between mt-2 mr-6 text-xl">
            <span>Détails du Rapport</span>
            <Badge className={statusColors[report.status] || 'bg-gray-100 text-gray-800'}>
              {report.status.toUpperCase()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Centre de Santé</p>
              <p className="font-medium">{report.healthCenterName || report.healthCenterId}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Maladie</p>
              <p className="font-medium">{report.diseaseName || report.diseaseId}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Date du rapport</p>
              <p className="font-medium">{report.reportDate.toLocaleDateString('fr-FR')}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Soumis par</p>
              <p className="font-medium">{report.submittedByName || 'Utilisateur inconnu'}</p>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-semibold mb-3 text-secondary-foreground">Bilan Cas & Décès</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-accent/10 rounded-lg">
                <p className="text-xs text-muted-foreground">Confirmés</p>
                <p className="text-xl font-bold text-accent">{report.confirmedCases}</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Suspects</p>
                <p className="text-xl font-bold text-orange-600">{report.suspectedCases}</p>
              </div>
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Décès</p>
                <p className="text-xl font-bold text-destructive">{report.deaths}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <p className="text-xs text-muted-foreground">Guérisons</p>
                <p className="text-xl font-bold text-green-600">{report.recovered}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-semibold mb-3 text-secondary-foreground">Démographie (Confirmés)</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground">Hommes</p>
                <p className="font-medium text-lg">{report.male}</p>
              </div>
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground">Femmes</p>
                <p className="font-medium text-lg">{report.female}</p>
              </div>
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground">0-14 ans</p>
                <p className="font-medium text-lg">{report.age0to14}</p>
              </div>
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground">15-49 ans</p>
                <p className="font-medium text-lg">{report.age15to49}</p>
              </div>
              <div className="p-3 border rounded-lg">
                <p className="text-xs text-muted-foreground">50+ ans</p>
                <p className="font-medium text-lg">{report.age50plus}</p>
              </div>
            </div>
          </div>

          {report.notes && (
            <>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold mb-2 text-secondary-foreground">Notes</h3>
                <p className="text-sm text-foreground bg-muted p-4 rounded-md border border-border">
                  {report.notes}
                </p>
              </div>
              </>
          )}

          {report.status === 'approved' && (
            <>
              <Separator />
              <div>
                <h3 className="text-sm font-semibold mb-3 text-green-700">Informations d'Approbation</h3>
                <div className="grid grid-cols-2 gap-4 bg-green-50 p-4 rounded-lg border border-green-100">
                  <div>
                    <p className="text-xs text-muted-foreground">Approuvé par (Admin)</p>
                    <p className="font-medium text-green-900">{report.approvedByName || 'Administrateur Inconnu'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Date et heure</p>
                    <p className="font-medium text-green-900">
                      {report.approvedAt 
                        ? new Date(report.approvedAt).toLocaleString('fr-FR') 
                        : 'Date inconnue'}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
