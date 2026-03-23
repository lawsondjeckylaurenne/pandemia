'use client';

import { useEffect, useState } from 'react';
import type { Report } from '@/lib/types';
import { fetchReports, deleteReport, updateReport } from '@/lib/report-service';
import { useAuth } from '@/lib/auth-context';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ReportDetailsDialog } from '@/components/dashboard/report-details-dialog';
import { ReportForm } from '@/components/forms/report-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { fetchDiseases } from '@/lib/disease-service';
import type { Disease } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function MyReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [deletingReport, setDeletingReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [diseaseFilter, setDiseaseFilter] = useState<string>('all');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [reportsData, diseasesData] = await Promise.all([
          fetchReports(),
          fetchDiseases()
        ]);
        if (!cancelled) {
          setReports(reportsData);
          setDiseases(diseasesData);
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.response?.data?.message || e?.message || 'Erreur lors du chargement des rapports');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    reviewed: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
  };

  const canModify = (createdAt: Date) => {
    const hours = (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
    return hours <= 24;
  };

  const handleDelete = async () => {
    if (!deletingReport) return;
    setIsSubmitting(true);
    try {
      await deleteReport(deletingReport.id);
      setReports((prev) => prev.filter((r) => r.id !== deletingReport.id));
      setDeletingReport(null);
    } catch (e: any) {
      alert("Erreur lors de la suppression du rapport");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: any) => {
    if (!editingReport) return;
    setIsSubmitting(true);
    try {
      const updated = await updateReport(editingReport.id, data);
      setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditingReport(null);
    } catch (e: any) {
      alert("Erreur lors de la mise à jour");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mes Rapports</h1>
          <p className="text-muted-foreground mt-1">Consultez tous vos rapports soumis</p>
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
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="approved">Approuvé</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-full md:w-48">
            <label className="text-xs font-medium mb-1 block">Maladie</label>
            <Select value={diseaseFilter} onValueChange={setDiseaseFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Toutes les maladies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Toutes les maladies</SelectItem>
                {diseases.map(d => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Rapports ({reports.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Centre</TableHead>
                    <TableHead>Maladie</TableHead>
                    <TableHead>Cas</TableHead>
                    <TableHead>Décès</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        Chargement...
                      </TableCell>
                    </TableRow>
                  ) : reports.filter(r => {
                    const statusMatch = statusFilter === 'all' || r.status === statusFilter;
                    const diseaseMatch = diseaseFilter === 'all' || r.diseaseId === diseaseFilter;
                    return statusMatch && diseaseMatch;
                  }).length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        Aucun rapport trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    reports
                      .filter(r => {
                        const statusMatch = statusFilter === 'all' || r.status === statusFilter;
                        const diseaseMatch = diseaseFilter === 'all' || r.diseaseId === diseaseFilter;
                        return statusMatch && diseaseMatch;
                      })
                      .map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>{report.reportDate.toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell className="font-medium">{report.healthCenterName || report.healthCenterId}</TableCell>
                        <TableCell>{report.diseaseName || report.diseaseId}</TableCell>
                        <TableCell className="font-semibold text-accent">{report.confirmedCases}</TableCell>
                        <TableCell className="text-destructive font-semibold">{report.deaths}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[report.status]}>
                            {report.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="icon" onClick={() => setSelectedReport(report)} title="Voir">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            {canModify(report.createdAt) && (
                              <>
                                <Button variant="ghost" size="icon" onClick={() => setEditingReport(report)} title="Modifier (< 24h)">
                                  <Pencil className="h-4 w-4 text-blue-600" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setDeletingReport(report)} title="Supprimer (< 24h)">
                                  <Trash2 className="h-4 w-4 text-red-600" />
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <ReportDetailsDialog 
        report={selectedReport} 
        open={!!selectedReport} 
        onOpenChange={(open) => !open && setSelectedReport(null)} 
      />

      <AlertDialog open={!!deletingReport} onOpenChange={(open) => !open && setDeletingReport(null)}>
        <AlertDialogContent>
          <AlertDialogTitle>Supprimer le rapport ?</AlertDialogTitle>
          <AlertDialogDescription>
            Cette action est irréversible. Êtes-vous sûr de vouloir supprimer ce rapport ?
          </AlertDialogDescription>
          <div className="flex justify-end gap-2 mt-4">
            <AlertDialogCancel disabled={isSubmitting}>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isSubmitting} className="bg-destructive hover:bg-destructive/90 text-white">
              {isSubmitting ? 'Suppression...' : 'Supprimer'}
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!editingReport} onOpenChange={(open) => !open && setEditingReport(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier le rapport</DialogTitle>
          </DialogHeader>
          {editingReport && (
            <ReportForm 
              regionId={user?.regionId || ''} 
              initialData={{
                healthCenterId: editingReport.healthCenterId,
                diseaseId: editingReport.diseaseId,
                reportDate: editingReport.reportDate.toISOString().split('T')[0],
                confirmedCases: editingReport.confirmedCases,
                suspectedCases: editingReport.suspectedCases,
                deaths: editingReport.deaths,
                recovered: editingReport.recovered,
                age0to14: editingReport.age0to14,
                age15to49: editingReport.age15to49,
                age50plus: editingReport.age50plus,
                male: editingReport.male,
                female: editingReport.female,
              }} 
              onSubmit={handleUpdate} 
              isLoading={isSubmitting} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
