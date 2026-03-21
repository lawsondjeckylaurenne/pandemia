// lib/alert-service.ts
// Service pour consommer les endpoints /api/alerts

import { api } from './api';
import type { Alert, AlertLevel, AlertForecast } from './types';

// Type brut renvoyé par l'API PANDEMIA pour une alerte
interface ApiAlert {
  id: string;
  regionId: string;
  regionName: string;
  diseaseId: string;
  diseaseName: string;
  level: string;      // "Vert" | "Jaune" | "Orange" | "Rouge"
  message: string;
  isActive: boolean;
  createdAt: string;
}

// Conversion niveau API ("Vert", "Jaune", ...) → niveau interne ("low", "moderate", ...)
function levelApiToLabel(level: string): AlertLevel {
  switch (level) {
    case 'Vert':
      return 'low';
    case 'Jaune':
      return 'moderate';
    case 'Orange':
      return 'high';
    case 'Rouge':
      return 'critical';
    default:
      return 'low';
  }
}

// Transforme un objet API en Alert (format frontend)
function mapApiAlert(a: ApiAlert): Alert {
  return {
    id: a.id,
    diseaseId: a.diseaseId,
    regionId: a.regionId,
    region: a.regionName,                  // on garde le nom lisible de la région
    level: levelApiToLabel(a.level),
    // Titre lisible combinant maladie + région
    title: `${a.diseaseName} - ${a.regionName}`,
    // Le message généré par l'API devient la description
    description: a.message,
    status: a.isActive ? 'active' : 'resolved',
    createdAt: new Date(a.createdAt),
    updatedAt: new Date(a.createdAt),
  };
}

// Récupérer toutes les alertes
export async function fetchAlerts(): Promise<Alert[]> {
  const response = await api.get<ApiAlert[]>('/alerts');
  return response.data.map(mapApiAlert);
}

// Récupérer seulement les alertes actives (si tu en as besoin ailleurs)
export async function fetchActiveAlerts(): Promise<Alert[]> {
  const response = await api.get<ApiAlert[]>('/alerts/active');
  return response.data.map(mapApiAlert);
}

// Résoudre une alerte (PUT /api/alerts/{id}/resolve)
export async function resolveAlert(id: string): Promise<void> {
  await api.put(`/alerts/${id}/resolve`);
}

// Demander des prévisions IA pour une maladie & région
export async function fetchAlertForecast(regionId: string, diseaseId: string, days: number = 14): Promise<AlertForecast> {
  const response = await api.get<AlertForecast>('/alerts/forecast', {
    params: { regionId, diseaseId, days }
  });
  return response.data;
}