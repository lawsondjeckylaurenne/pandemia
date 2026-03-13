'use client';

import { useState, useEffect } from 'react';
import type { HealthCenter, Region } from '@/lib/types';
import { HealthCentersTable } from '@/components/tables/health-centers-table';
import { fetchHealthCenters, createHealthCenter, updateHealthCenter, deleteHealthCenter } from '@/lib/health-center-service';
import { fetchRegions } from '@/lib/region-service';

export default function HealthCentersPage() {
  const [centers, setCenters] = useState<HealthCenter[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true);
        // ✅ on charge en parallèle les centres et les régions
        const [centersData, regionsData] = await Promise.all([
          fetchHealthCenters(),
          fetchRegions(),
        ]);
        setCenters(centersData);
        setRegions(regionsData);
      } catch (error) {
        console.error('Erreur lors du chargement des centres de santé:', error);
        alert('Erreur lors du chargement des centres de santé');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (centerData: Partial<HealthCenter>) => {
    try {
      setIsLoading(true);
      if (
        !centerData.name ||
        !centerData.location ||
        !centerData.phone ||
        !centerData.region || // ⚠️ ici "region" contient l'ID de région (GUID)
        centerData.bedsCount == null
      ) {
        throw new Error('Données du centre incomplètes');
      }

      const created = await createHealthCenter({
        name: centerData.name,
        address: centerData.location,
        regionId: centerData.region,        // on envoie l'ID à l'API
        capacity: centerData.bedsCount,
        contactPhone: centerData.phone,
      });

      setCenters((prev) => [...prev, created]);
    } catch (error) {
      console.error('Erreur lors de la création du centre:', error);
      alert('Erreur lors de la création du centre de santé');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = async (id: string, centerData: Partial<HealthCenter>) => {
    try {
      setIsLoading(true);
      const current = centers.find((c) => c.id === id);
      if (!current) return;

      const updated = await updateHealthCenter(id, {
        name: centerData.name ?? current.name,
        address: centerData.location ?? current.location,
        regionId: (centerData.region as string) || current.regionId || '',
        capacity: centerData.bedsCount ?? current.bedsCount,
        contactPhone: centerData.phone ?? current.phone,
      });

      setCenters((prev) =>
        prev.map((c) => (c.id === id ? updated : c))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du centre:', error);
      alert('Erreur lors de la mise à jour du centre de santé');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsLoading(true);
      await deleteHealthCenter(id);
      setCenters((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      console.error('Erreur lors de la suppression du centre:', error);
      alert("Impossible de supprimer ce centre. Vérifiez qu'aucun rapport ou stock n'y est lié.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Centres de Santé</h1>
          <p className="text-muted-foreground mt-1">
            Centres chargés et gérés via l'API PANDEMIA
          </p>
        </div>

        <HealthCentersTable
          centers={centers}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
          // ✅ on passe les régions à la table, qui les transmettra au formulaire
          regions={regions}
        />
      </div>
    </div>
  );
}