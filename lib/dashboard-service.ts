// lib/dashboard-service.ts
// Service pour consommer les endpoints /api/dashboard

import { api } from './api';

// Types bruts renvoyés par l'API PANDEMIA
export interface DashboardSummary {
  totalConfirmedCases: number;
  totalSuspectedCases: number;
  totalDeaths: number;
  totalRecoveries: number;
  activeAlerts: number;
  totalReports: number;
  totalRegions: number;
  totalHealthCenters: number;
}

export interface DashboardByRegionItem {
  regionId: string;
  regionName: string;
  confirmedCases: number;
  deaths: number;
  recoveries: number;
  alertLevel: string; // Vert, Jaune, Orange, Rouge
}

export interface DashboardByDiseaseItem {
  diseaseId: string;
  diseaseName: string;
  confirmedCases: number;
  deaths: number;
  recoveries: number;
  affectedRegions: number;
}

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const response = await api.get<DashboardSummary>('/dashboard/summary');
  return response.data;
}

export async function fetchDashboardByRegion(): Promise<DashboardByRegionItem[]> {
  const response = await api.get<DashboardByRegionItem[]>('/dashboard/by-region');
  return response.data;
}

export async function fetchDashboardByDisease(): Promise<DashboardByDiseaseItem[]> {
  const response = await api.get<DashboardByDiseaseItem[]>('/dashboard/by-disease');
  return response.data;
}

