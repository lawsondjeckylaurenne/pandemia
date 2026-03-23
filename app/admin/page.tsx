'use client';

import { AdminStats } from '@/components/dashboard/admin-stats';
import { DiseaseBarChart } from '@/components/charts/disease-bar-chart';
import { PredictionChart } from '@/components/charts/prediction-chart';
import { CasesByRegionChart } from '@/components/charts/cases-by-region-chart';
import { AdminAlertsWidget } from '@/components/dashboard/admin-alerts-widget';
import { TogoMap } from '@/components/ui/togo-map';
import { useState, useEffect, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Alert, Disease, AlertForecast, Region } from '@/lib/types';
import { fetchActiveAlerts, fetchAlertForecast } from '@/lib/alert-service';
import { fetchDiseases } from '@/lib/disease-service';
import { fetchDashboardByDisease, DashboardByDiseaseItem } from '@/lib/dashboard-service';
import { fetchRegions } from '@/lib/region-service';

export default function AdminDashboard() {
  const [activeAlerts, setActiveAlerts] = useState<Alert[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [selectedDiseaseId, setSelectedDiseaseId] = useState<string>('');
  const [diseaseData, setDiseaseData] = useState<DashboardByDiseaseItem[]>([]);
  const [forecast, setForecast] = useState<AlertForecast | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function loadInitialData() {
      setIsLoading(true);
      try {
        const [alerts, ds, rs, stats] = await Promise.all([
          fetchActiveAlerts(),
          fetchDiseases(),
          fetchRegions(),
          fetchDashboardByDisease(),
        ]);
        
        if (!cancelled) {
          setActiveAlerts(alerts);
          setDiseases(ds);
          setRegions(rs);
          setDiseaseData(stats);
          
          if (ds.length > 0) {
            setSelectedDiseaseId(ds[0].id);
          }
        }
      } catch (error) {
        console.error('Erreur chargement dashboard:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    loadInitialData();
    return () => { cancelled = true; };
  }, []);

  // Charger les prévisions quand la maladie change
  useEffect(() => {
    if (!selectedDiseaseId) return;
    
    let cancelled = false;
    fetchAlertForecast('', selectedDiseaseId, 30)
      .then(data => {
        if (!cancelled) setForecast(data);
      })
      .catch(err => {
        console.error('Erreur forecast:', err);
        setForecast(null);
      });
      
    return () => { cancelled = true; };
  }, [selectedDiseaseId]);

  const selectedDiseaseName = useMemo(() => 
    diseases.find(d => d.id === selectedDiseaseId)?.name || 'Maladie', 
  [selectedDiseaseId, diseases]);

  const currentDiseaseStats = useMemo(() => {
    // Si aucune maladie n'est sélectionnée, on retourne null pour laisser AdminStats afficher le global
    if (!selectedDiseaseId) return null;

    const stats = diseaseData.find(d => d.diseaseId === selectedDiseaseId);
    
    // Si une maladie est sélectionnée mais n'a pas de stats, on retourne des zéros 
    // au lieu de null pour éviter le fallback sur le global dans AdminStats
    if (!stats) {
      return {
        confirmed: 0,
        deaths: 0,
        recovered: 0,
        active: 0,
        healthy: regions.reduce((acc, r) => acc + r.population, 0)
      };
    }
    
    // Calcul de la population saine
    const totalPopulation = regions.reduce((acc, r) => acc + r.population, 0);
    const healthy = Math.max(0, totalPopulation - stats.confirmedCases);
    
    return {
      confirmed: stats.confirmedCases,
      deaths: stats.deaths,
      recovered: stats.recoveries,
      active: Math.max(0, stats.confirmedCases - stats.deaths - stats.recoveries),
      healthy
    };
  }, [selectedDiseaseId, diseaseData, regions]);

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Tableau de Bord</h1>
          <p className="text-muted-foreground mt-1">Bienvenue sur PANDEMIA - Vue d'ensemble du système</p>
        </div>

        {/* Stats */}
        <AdminStats stats={currentDiseaseStats} />

        {/* Selecteur de Maladie pour les graphiques détaillés */}
        <Card className="p-4 bg-accent/5 border-accent/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Analyses Détaillées par Maladie</h2>
              <p className="text-sm text-muted-foreground">Sélectionnez une pathologie pour voir la répartition et les prévisions</p>
            </div>
            <div className="w-full md:w-64">
              <Select value={selectedDiseaseId} onValueChange={setSelectedDiseaseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choisir une maladie" />
                </SelectTrigger>
                <SelectContent>
                  {diseases.map(d => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Charts Section 1: Bar & Predictions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <DiseaseBarChart diseaseName={selectedDiseaseName} data={currentDiseaseStats} />
          <PredictionChart forecast={forecast} />
        </div>

        {/* Charts Section 2: Regions Trends */}
        <div className="grid gap-6">
          <CasesByRegionChart />
        </div>

        {/* Alerts & Map */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <AdminAlertsWidget />
          </div>
          <div className="lg:col-span-1">
            <TogoMap alerts={activeAlerts} />
          </div>
        </div>
      </div>
    </div>
  );
}
