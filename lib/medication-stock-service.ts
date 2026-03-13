// lib/medication-stock-service.ts
// Service pour consommer les endpoints /api/medicationstocks

import { api } from './api';
import type { MedicationStock } from './types';

// Type brut renvoyé par l'API PANDEMIA pour un stock
interface ApiMedicationStock {
  id: string;
  healthCenterId: string;
  healthCenterName: string;
  medicationName: string;
  quantity: number;
  minimumThreshold: number;
  isLow: boolean;
  lastUpdated: string;
}

// Transforme un objet API en MedicationStock (format frontend)
function mapApiMedicationStock(s: ApiMedicationStock): MedicationStock {
  return {
    id: s.id,
    healthCenterId: s.healthCenterId,
    healthCenterName: s.healthCenterName,
    medicationName: s.medicationName,
    quantity: s.quantity,
    unit: '', // l'API ne gère pas l'unité, on laisse vide côté frontend
    minimumThreshold: s.minimumThreshold,
    // l'API ne fournit pas de date d'expiration, on la laisse undefined
    expiryDate: undefined,
    lastUpdated: new Date(s.lastUpdated),
  };
}

// Récupérer tous les stocks
export async function fetchMedicationStocks(): Promise<MedicationStock[]> {
  const response = await api.get<ApiMedicationStock[]>('/medicationstocks');
  return response.data.map(mapApiMedicationStock);
}

// Récupérer uniquement les stocks faibles
export async function fetchLowMedicationStocks(): Promise<MedicationStock[]> {
  const response = await api.get<ApiMedicationStock[]>('/medicationstocks/low');
  return response.data.map(mapApiMedicationStock);
}

// Créer ou mettre à jour un stock (comportement spécial de l'API)
export async function createOrUpdateMedicationStock(input: {
  healthCenterId: string;
  medicationName: string;
  quantity: number;
  minimumThreshold: number;
}): Promise<MedicationStock> {
  const response = await api.post<ApiMedicationStock>('/medicationstocks', input);
  return mapApiMedicationStock(response.data);
}

