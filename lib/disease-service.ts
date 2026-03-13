// lib/disease-service.ts
// Service pour consommer les endpoints /api/diseases (liste, création, édition, suppression)

import { api } from './api';
import type { Disease } from './types';

// Type brut renvoyé par l'API PANDEMIA pour une maladie
interface ApiDisease {
  id: string;
  name: string;
  description?: string | null;
  severity: number;   // 1 à 5
  isActive: boolean;
}

// ✅ Conversion int (1‑5) → sévérité texte utilisée par le frontend
function severityIntToLabel(value: number): Disease['severity'] {
  // 1-2: faible, 3: modérée, 4: élevée, 5: critique
  if (value <= 1) return 'low';
  if (value === 2) return 'low';
  if (value === 3) return 'moderate';
  if (value === 4) return 'high';
  return 'critical';
}

// ✅ Conversion sévérité texte → int attendu par l'API
function severityLabelToInt(label: Disease['severity']): number {
  switch (label) {
    case 'low':
      return 1;
    case 'moderate':
      return 3;
    case 'high':
      return 4;
    case 'critical':
      return 5;
    default:
        // Valeur de secours si jamais on reçoit autre chose
      return 3;
  }
}

// Transforme un objet API en Disease (format frontend)
function mapApiDisease(d: ApiDisease): Disease {
  return {
    id: d.id,
    name: d.name ,
    description: d.description || '',
    severity: severityIntToLabel(d.severity),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

// Récupérer toutes les maladies
export async function fetchDiseases(): Promise<Disease[]> {
  const response = await api.get<ApiDisease[]>('/diseases');
  return response.data.map(mapApiDisease);
}

// Créer une maladie
export async function createDisease(input: {
  name: string;
  description: string;
  severity: Disease['severity'];
}): Promise<Disease> {
  const payload = {
    name: input.name,
    description: input.description || null,
    severity: severityLabelToInt(input.severity),
    isActive: true,
  };

  const response = await api.post<ApiDisease>('/diseases', payload);
  return mapApiDisease(response.data);
}

// Mettre à jour une maladie
export async function updateDisease(
  id: string,
  input: {
    name: string;
    description: string;
    severity: Disease['severity'];
    isActive?: boolean;
  }
): Promise<Disease> {
  const payload = {
    name: input.name,
    description: input.description || null,
    severity: severityLabelToInt(input.severity),
    isActive: input.isActive ?? true,
  };

  const response = await api.put<ApiDisease>(`/diseases/${id}`, payload);
  return mapApiDisease(response.data);
}

// Supprimer une maladie
export async function deleteDisease(id: string): Promise<void> {
  await api.delete(`/diseases/${id}`);
}