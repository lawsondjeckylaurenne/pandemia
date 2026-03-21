'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Report, Region, Disease } from '@/lib/types';
import { fetchReports, fetchReportsByRegion, fetchReportsByDisease, approveReport } from '@/lib/report-service';
import { fetchRegions } from '@/lib/region-service';
import { fetchDiseases } from '@/lib/disease-service';
import { ReportDetailsDialog } from '@/components/dashboard/report-details-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Loader2, Eye } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [regions, setRegions] = useState<Region[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  
  const [statusFilter, setStatusFilter] = useState('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [diseaseFilter, setDiseaseFilter] = useState('all');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isApproving, setIsApproving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [reg, dis] = await Promise.all([fetchRegions(), fetchDiseases()]);
        setRegions(reg);
        setDiseases(dis);
      } catch (e) {
        console.error("Erreur lors du chargement des régions/maladies:", e);
      }
    }
    loadInitialData();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        let data: Report[] = [];
        if (regionFilter !== 'all') {
          data = await fetchReportsByRegion(regionFilter);
        } else if (diseaseFilter !== 'all') {
          data = await fetchReportsByDisease(diseaseFilter);
        } else {
          data = await fetchReports();
        }
        
        if (!cancelled) setReports(data);
      } catch (e: any) {
        if (!cancelled) setError(e?.response?.data?.message || e?.message || "Erreur lors du chargement des rapports");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [regionFilter, diseaseFilter]);

  const handleApprove = async (id: string) => {
    setIsApproving(id);
    try {
      await approveReport(id);
      setReports(prev => prev.map(r => r.id === id ? { ...r, status: 'approved' } : r));
    } catch (e: any) {
      alert("Erreur lors de l'approbation du rapport");
    } finally {
      setIsApproving(null);
    }
  };

  const filteredReports = useMemo(() => {
    let result = reports;
    if (statusFilter !== 'all') {
      result = result.filter(r => r.status === statusFilter);
    }
    if (regionFilter !== 'all' && diseaseFilter !== 'all') {
      result = result.filter(r => r.diseaseId === diseaseFilter);
    }
    return result;
  }, [reports, statusFilter, regionFilter, diseaseFilter]);

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    reviewed: 'bg-blue-100 text-blue-800',
    approved: 'bg-green-100 text-green-800',
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Rapports</h1>
          <p className="text-muted-foreground mt-1">Consultez, filtrez et approuvez les rapports épidémiologiques</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Filtres</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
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

              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les régions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les régions</SelectItem>
                  {regions.map((region) => (
                    <SelectItem key={region.id} value={region.id}>
                      {region.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={diseaseFilter} onValueChange={setDiseaseFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Toutes les maladies" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Toutes les maladies</SelectItem>
                  {diseases.map((disease) => (
                    <SelectItem key={disease.id} value={disease.id}>
                      {disease.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rapports ({filteredReports.length})</CardTitle>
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
                    <TableHead>Centre de Santé</TableHead>
                    <TableHead>Maladie</TableHead>
                    <TableHead>Cas Confirmés</TableHead>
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
                  ) : filteredReports.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        Aucun rapport trouvé
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredReports.map((report) => (
                      <TableRow key={report.id}>
                        <TableCell>{report.reportDate.toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell className="font-medium">{report.healthCenterName || report.healthCenterId}</TableCell>
                        <TableCell>{report.diseaseName || report.diseaseId}</TableCell>
                        <TableCell className="font-semibold text-accent">{report.confirmedCases}</TableCell>
                        <TableCell className="text-destructive font-semibold">{report.deaths}</TableCell>
                        <TableCell>
                          <Badge className={statusColors[report.status] || 'bg-gray-100 text-gray-800'}>
                            {report.status === 'pending' ? 'En attente' : report.status === 'approved' ? 'Approuvé' : report.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => setSelectedReport(report)}
                              title="Voir les détails"
                            >
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            {report.status === 'pending' && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="gap-2 bg-green-50 text-green-700 border-green-200 hover:bg-green-100 hover:text-green-800"
                                onClick={() => handleApprove(report.id)}
                                disabled={isApproving === report.id}
                              >
                                {isApproving === report.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <CheckCircle className="h-4 w-4" />
                                )}
                                Approuver
                              </Button>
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

        <ReportDetailsDialog 
          report={selectedReport} 
          open={!!selectedReport} 
          onOpenChange={(open) => !open && setSelectedReport(null)} 
        />
      </div>
    </div>
  );
}
