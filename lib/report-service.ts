// lib/report-service.ts
// Service pour consommer les endpoints /api/reports

import { api } from './api';
import type { Report } from './types';

// Type brut renvoyé par l'API PANDEMIA pour un rapport
interface ApiReport {
  id: string;
  healthCenterId: string;
  healthCenterName?: string;
  diseaseId: string;
  diseaseName?: string;
  reportDate: string;
  confirmedCases: number;
  suspectedCases: number;
  deaths: number;
  recoveries: number;
  ageGroup0_14: number;
  ageGroup15_49: number;
  ageGroup50Plus: number;
  maleCount: number;
  femaleCount: number;
  notes?: string | null;
  submittedByName?: string;
  isApproved?: boolean;
  approvedByName?: string;
  approvedAt?: string;
  createdAt?: string;
}

function mapApiReport(r: ApiReport): Report {
  const createdAt = r.createdAt ? new Date(r.createdAt) : new Date();
  return {
    id: r.id,
    healthCenterId: r.healthCenterId,
    healthCenterName: r.healthCenterName,
    diseaseId: r.diseaseId,
    diseaseName: r.diseaseName,
    reportDate: new Date(r.reportDate),
    reportedBy: r.submittedByName || '—',
    submittedByName: r.submittedByName,
    confirmedCases: r.confirmedCases,
    suspectedCases: r.suspectedCases,
    deaths: r.deaths,
    recovered: r.recoveries,
    age0to14: r.ageGroup0_14,
    age15to49: r.ageGroup15_49,
    age50plus: r.ageGroup50Plus,
    male: r.maleCount,
    female: r.femaleCount,
    notes: r.notes ?? undefined,
    status: r.isApproved ? 'approved' : 'pending',
    isApproved: r.isApproved,
    approvedByName: r.approvedByName,
    approvedAt: r.approvedAt ? new Date(r.approvedAt) : undefined,
    createdAt,
    updatedAt: createdAt,
  };
}

export async function fetchReports(): Promise<Report[]> {
  const response = await api.get<ApiReport[]>('/reports');
  return response.data.map(mapApiReport);
}

export async function fetchReportById(id: string): Promise<Report> {
  const response = await api.get<ApiReport>(`/reports/${id}`);
  return mapApiReport(response.data);
}

export async function fetchReportsByRegion(regionId: string): Promise<Report[]> {
  const response = await api.get<ApiReport[]>(`/reports/by-region/${regionId}`);
  return response.data.map(mapApiReport);
}

export async function fetchReportsByDisease(diseaseId: string): Promise<Report[]> {
  const response = await api.get<ApiReport[]>(`/reports/by-disease/${diseaseId}`);
  return response.data.map(mapApiReport);
}

export async function createReport(input: {
  healthCenterId: string;
  diseaseId: string;
  reportDate: string; // ISO 8601
  confirmedCases: number;
  suspectedCases: number;
  deaths: number;
  recoveries: number;
  ageGroup0_14: number;
  ageGroup15_49: number;
  ageGroup50Plus: number;
  maleCount: number;
  femaleCount: number;
  notes?: string | null;
}): Promise<Report> {
  const response = await api.post<ApiReport>('/reports', input);
  return mapApiReport(response.data);
}

export async function updateReport(id: string, input: Partial<{
  healthCenterId: string;
  diseaseId: string;
  reportDate: string;
  confirmedCases: number;
  suspectedCases: number;
  deaths: number;
  recoveries: number;
  ageGroup0_14: number;
  ageGroup15_49: number;
  ageGroup50Plus: number;
  maleCount: number;
  femaleCount: number;
  notes?: string | null;
}>): Promise<Report> {
  const response = await api.put<ApiReport>(`/reports/${id}`, input);
  return mapApiReport(response.data);
}

export async function deleteReport(id: string): Promise<void> {
  await api.delete(`/reports/${id}`);
}

export async function approveReport(id: string): Promise<void> {
  await api.put(`/reports/${id}/approve`);
}

