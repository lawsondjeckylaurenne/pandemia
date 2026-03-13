'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { ReportForm } from '@/components/forms/report-form';
import { createReport } from '@/lib/report-service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { ROUTES } from '@/lib/constants';
import { CheckCircle } from 'lucide-react';
import { fetchRegions } from '@/lib/region-service';

export default function SubmitReportPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [formData, setFormData] = useState<any>(null);
  const [regionName, setRegionName] = useState<string>('');

  useEffect(() => {
    const loadRegionName = async () => {
      if (!user?.regionId) return;
      try {
        const regions = await fetchRegions();
        const found = regions.find((r) => r.id === user.regionId);
        if (found) setRegionName(found.name);
      } catch (error) {
        console.error('Erreur lors du chargement de la région de l’agent:', error);
      }
    };
    loadRegionName();
  }, [user?.regionId]);

  const handleSubmit = (data: any) => {
    setFormData(data);
    setConfirmOpen(true);
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      if (!formData) return;
      const isoReportDate = `${formData.reportDate}T00:00:00Z`;

      await createReport({
        healthCenterId: formData.healthCenterId,
        diseaseId: formData.diseaseId,
        reportDate: isoReportDate,
        confirmedCases: Number(formData.confirmedCases),
        suspectedCases: Number(formData.suspectedCases),
        deaths: Number(formData.deaths),
        recoveries: Number(formData.recovered),
        ageGroup0_14: Number(formData.age0to14),
        ageGroup15_49: Number(formData.age15to49),
        ageGroup50Plus: Number(formData.age50plus),
        maleCount: Number(formData.male),
        femaleCount: Number(formData.female),
        notes: null,
      });

      toast({
        title: 'Succès',
        description: 'Votre rapport a été soumis avec succès et est en attente de révision.',
      });

      setConfirmOpen(false);
      router.push(ROUTES.AGENT_MY_REPORTS);
    } catch (error) {
      toast({
        title: 'Erreur',
        description: 'Une erreur est survenue lors de la soumission.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Soumettre un Rapport</h1>
          <p className="text-muted-foreground mt-1">
            Remplissez les informations sur les cas de maladie signalés
          </p>
        </div>

        <Card>
          <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-t-lg">
            <CardTitle>Nouveau Rapport Épidémiologique</CardTitle>
            <p className="text-sm text-muted-foreground mt-2">
              Région: {regionName || 'Non assignée'}
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <ReportForm
              regionId={user.regionId || ''}
              onSubmit={handleSubmit}
              isLoading={isSubmitting}
            />
          </CardContent>
        </Card>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent className="max-w-md">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-primary/20 rounded-full">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
            </div>
            <AlertDialogTitle className="text-center">Confirmer la Soumission</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Êtes-vous sûr de vouloir soumettre ce rapport ? Les données seront envoyées pour
              révision par l'administration.
            </AlertDialogDescription>

            {formData && (
              <div className="bg-muted/50 p-4 rounded-lg text-sm space-y-2 max-h-40 overflow-y-auto">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date:</span>
                  <span className="font-medium">{formData.reportDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Cas Confirmés:</span>
                  <span className="font-medium text-accent">{formData.confirmedCases}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Décès:</span>
                  <span className="font-medium text-destructive">{formData.deaths}</span>
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end mt-6">
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                className="bg-primary hover:bg-primary/90"
                onClick={handleConfirm}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Soumission...' : 'Confirmer'}
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
