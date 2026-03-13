'use client';

import { useState, useEffect } from 'react';
import type { Disease } from '@/lib/types';
import { DiseasesTable } from '@/components/tables/diseases-table';
import { fetchDiseases, createDisease, updateDisease, deleteDisease } from '@/lib/disease-service';

export default function DiseasesPage() {
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Charger les maladies depuis l'API au montage
  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const data = await fetchDiseases();
        setDiseases(data);
      } catch (error) {
        console.error('Erreur lors du chargement des maladies:', error);
        alert('Erreur lors du chargement des maladies');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (diseaseData: Partial<Disease>) => {
    try {
      setIsLoading(true);
      if (!diseaseData.name || !diseaseData.description || !diseaseData.severity) {
        throw new Error('Données de maladie incomplètes');
      }

      const created = await createDisease({
        name: diseaseData.name,
        description: diseaseData.description,
        severity: diseaseData.severity,
      });

      setDiseases((prev) => [...prev, created]);
    } catch (error) {
      console.error('Erreur lors de la création de la maladie:', error);
      alert('Erreur lors de la création de la maladie');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (id: string, diseaseData: Partial<Disease>) => {
    try {
      setIsLoading(true);
      const current = diseases.find((d) => d.id === id);
      if (!current) return;

      const updated = await updateDisease(id, {
        name: diseaseData.name ?? current.name,
        description: diseaseData.description ?? current.description,
        severity: (diseaseData.severity ?? current.severity) as Disease['severity'],
      });

      setDiseases((prev) =>
        prev.map((d) => (d.id === id ? updated : d))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la maladie:', error);
      alert('Erreur lors de la mise à jour de la maladie');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsLoading(true);
      await deleteDisease(id);
      setDiseases((prev) => prev.filter((d) => d.id !== id));
    } catch (error) {
      console.error('Erreur lors de la suppression de la maladie:', error);
      alert("Impossible de supprimer cette maladie (des rapports ou alertes y sont peut-être liés).");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Maladies</h1>
          <p className="text-muted-foreground mt-1">
            Maladies chargées et gérées via l'API PANDEMIA
          </p>
        </div>

        <DiseasesTable
          diseases={diseases}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}