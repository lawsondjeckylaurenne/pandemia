'use client';

import { useState, useEffect } from 'react';
import type { MedicationStock, HealthCenter } from '@/lib/types';
import { StocksTable } from '@/components/tables/stocks-table';
import { fetchMedicationStocks, createOrUpdateMedicationStock } from '@/lib/medication-stock-service';
import { fetchHealthCenters } from '@/lib/health-center-service';

export default function StocksPage() {
  const [stocks, setStocks] = useState<MedicationStock[]>([]);
  const [healthCenters, setHealthCenters] = useState<HealthCenter[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [stocksData, centersData] = await Promise.all([
          fetchMedicationStocks(),
          fetchHealthCenters(),
        ]);
        setStocks(stocksData);
        setHealthCenters(centersData);
      } catch (error) {
        console.error('Erreur lors du chargement des stocks ou des centres:', error);
        alert('Erreur lors du chargement des stocks de médicaments');
      }
    };
    load();
  }, []);

  const handleAdd = async (stockData: Partial<MedicationStock>) => {
    try {
      setIsSubmitting(true);

      if (
        !stockData.healthCenterId ||
        !stockData.medicationName ||
        stockData.quantity == null ||
        stockData.minimumThreshold == null
      ) {
        throw new Error('Données de stock incomplètes');
      }

      const created = await createOrUpdateMedicationStock({
        healthCenterId: stockData.healthCenterId,
        medicationName: stockData.medicationName,
        quantity: stockData.quantity,
        minimumThreshold: stockData.minimumThreshold,
      });

      setStocks((prev) => {
        const existingIndex = prev.findIndex(
          (s) =>
            s.healthCenterId === created.healthCenterId &&
            s.medicationName === created.medicationName
        );
        if (existingIndex !== -1) {
          const next = [...prev];
          next[existingIndex] = created;
          return next;
        }
        return [...prev, created];
      });
    } catch (error) {
      console.error('Erreur lors de la création/mise à jour du stock:', error);
      alert('Erreur lors de la création ou mise à jour du stock de médicament');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (id: string, stockData: Partial<MedicationStock>) => {
    try {
      setIsSubmitting(true);
      const current = stocks.find((s) => s.id === id);
      if (!current) return;

      const updated = await createOrUpdateMedicationStock({
        healthCenterId: stockData.healthCenterId || current.healthCenterId,
        medicationName: stockData.medicationName || current.medicationName,
        quantity: stockData.quantity ?? current.quantity,
        minimumThreshold: stockData.minimumThreshold ?? current.minimumThreshold,
      });

      setStocks((prev) =>
        prev.map((s) => (s.id === id ? updated : s))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour du stock:', error);
      alert('Erreur lors de la mise à jour du stock de médicament');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      setIsSubmitting(true);
      // L’API ne prévoit pas de DELETE pour les stocks, on supprime uniquement côté frontend
      setStocks((prev) => prev.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Erreur lors de la suppression du stock:', error);
      alert('Erreur lors de la suppression du stock');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Stocks</h1>
          <p className="text-muted-foreground mt-1">Gérez les stocks de médicaments (API PANDEMIA)</p>
        </div>

        <StocksTable
          stocks={stocks}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
          healthCenters={healthCenters}
        />
      </div>
    </div>
  );
}
