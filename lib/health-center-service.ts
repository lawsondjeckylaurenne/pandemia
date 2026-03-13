// lib/health-center-service.ts
// Service pour consommer les endpoints /api/healthcenters

import { api } from './api';
import type { HealthCenter } from './types';

// Type brut renvoyé par l'API PANDEMIA pour un centre
interface ApiHealthCenter {
  id: string;
  name: string;
  address: string;
  regionId: string;
  regionName: string;
  capacity: number;
  contactPhone: string;
}

// ✅ Transforme un objet API en HealthCenter (format frontend)
function mapApiHealthCenter(h: ApiHealthCenter): HealthCenter {
  return {
    id: h.id,
    name: h.name,
    region: h.regionName,         // nom lisible pour la table
    regionId: h.regionId,         // ID utilisé pour les requêtes API
    location: h.address,            
    phone: h.contactPhone,
    bedsCount: h.capacity,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Récupérer tous les centres
export async function fetchHealthCenters(): Promise<HealthCenter[]> {
  const response = await api.get<ApiHealthCenter[]>('/healthcenters');
  return response.data.map(mapApiHealthCenter);
}

// Créer un centre
export async function createHealthCenter(input: {
  name: string;
  address: string;
  regionId: string;
  capacity: number;
  contactPhone: string;
}): Promise<HealthCenter> {
  // On envoie exactement la forme attendue par l'API PANDEMIA
  const response = await api.post<ApiHealthCenter>('/healthcenters', input);
  return mapApiHealthCenter(response.data);
}

// Mettre à jour un centre
export async function updateHealthCenter(
  id: string,
  input: {
    name: string;
    address: string;
    regionId: string;
    capacity: number;
    contactPhone: string;
  }
): Promise<HealthCenter> {
  const response = await api.put<ApiHealthCenter>(`/healthcenters/${id}`, input);
  return mapApiHealthCenter(response.data);
}

// Supprimer un centre
export async function deleteHealthCenter(id: string): Promise<void> {
  await api.delete(`/healthcenters/${id}`);
}