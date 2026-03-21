'use client';

import { useState, useEffect } from 'react';
import type { Region } from '@/lib/types';
import { RegionsTable } from '@/components/tables/regions-table';
import { fetchRegions, createRegion, updateRegion, deleteRegion } from '@/lib/region-service';
import { fetchHealthCenters } from '@/lib/health-center-service';

export default function RegionsPage() {
  const [regions, setRegions] = useState<Region[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Charger les régions depuis l'API au montage
  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        const [regionsData, centersData] = await Promise.all([fetchRegions(), fetchHealthCenters()]);
        
        const centersCountByRegion = centersData.reduce((acc, center) => {
          const rId = center.regionId || center.region; // Fallback to region name if ID missing
          if (rId) {
             acc[rId] = (acc[rId] || 0) + 1;
             // Also store by name if API mapped region strictly by name 
             acc[center.region] = (acc[center.region] || 0) + 1;
          }
          return acc;
        }, {} as Record<string, number>);

        const enrichedRegions = regionsData.map(r => ({
          ...r,
          // Handle matching by ID or EXACT name since API healthCenters mappings might lack precise ID
          healthCentersCount: centersCountByRegion[r.id] || centersCountByRegion[r.name] || r.healthCentersCount || 0
        }));

        setRegions(enrichedRegions);
      } catch (error) {
        console.error('Erreur lors du chargement des régions:', error);
        alert('Erreur lors du chargement des régions');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (regionData: Partial<Region>) => {
    try {
      setIsLoading(true);
      if (
        !regionData.name ||
        !regionData.code ||
        regionData.population == null) {
        throw new Error('Données de région incomplètes');
      }

      const created = await createRegion({
        name: regionData.name,
        code: regionData.code,
        population: regionData.population,
      });

      setRegions((prev) => [...prev, created]);
    } catch (error) {
      console.error('Erreur lors de la création de la région:', error);
      alert('Erreur lors de la création de la région');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (id: string, regionData: Partial<Region>) => {
    try {
      setIsLoading(true);
      const current = regions.find((r) => r.id === id);
      if (!current) return;

      const updated = await updateRegion(id, {
        name: regionData.name ?? current.name,
        code: regionData.code ?? current.code,
        population: regionData.population ?? current.population,
      });

      setRegions((prev) =>
        prev.map((r) => (r.id === id ? updated : r))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la région:', error);
      alert('Erreur lors de la mise à jour de la région');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsLoading(true);
      await deleteRegion(id);
      setRegions((prev) => prev.filter((r) => r.id !== id));
    } catch (error: any) {
      console.error('Erreur lors de la suppression de la région:', error);
      alert(
        "Impossible de supprimer la région. Vérifiez qu'aucun centre de santé ou alerte n'y est lié."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Régions</h1>
        </div>

        <RegionsTable
          regions={regions}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}