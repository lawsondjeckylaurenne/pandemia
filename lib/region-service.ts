// lib/region-service.ts
// Service pour consommer les endpoints /api/regions (liste, création, édition, suppression)

import { api } from './api';
import type { Region } from './types';

// Type brut renvoyé par l'API PANDEMIA pour une région
interface ApiRegion {
  id: string;
  name: string;
  code: string;
  population: number;
  latitude: number;
  longitude: number;
  healthCentersCount: number;
}

// ✅ Transforme un objet API en Region (format frontend)
function mapApiRegion(r: ApiRegion): Region {
  return {
    id: r.id,
    name: r.name,
    code: r.code,
    population: r.population,
    latitude: r.latitude,
    longitude: r.longitude,
    // Pour l’instant, on ne reçoit pas le nombre de centres → 0 par défaut
    healthCentersCount: r.healthCentersCount,
    createdAt: new Date(), // l’API ne renvoie pas ces dates, on met une valeur locale
    updatedAt: new Date(),
  };
}

// Récupérer toutes les régions
export async function fetchRegions(): Promise<Region[]> {
  const response = await api.get<ApiRegion[]>('/regions');
  return response.data.map(mapApiRegion);
}

// Créer une région
export async function createRegion(input: {
  name: string;
  code: string;
  population: number;
}): Promise<Region> {
  const response = await api.post<ApiRegion>('/regions', input);
  return mapApiRegion(response.data);
}

// Mettre à jour une région
export async function updateRegion(
  id: string,
  input: {
    name: string;
    code: string;
    population: number;
  }
): Promise<Region> {
  const response = await api.put<ApiRegion>(`/regions/${id}`, input);
  return mapApiRegion(response.data);
}

// Supprimer une région
export async function deleteRegion(id: string): Promise<void> {
  await api.delete(`/regions/${id}`);
}