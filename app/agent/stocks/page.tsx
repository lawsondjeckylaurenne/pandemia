'use client';

import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import type { MedicationStock, HealthCenter } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { AlertTriangle } from 'lucide-react';
import { fetchMedicationStocks } from '@/lib/medication-stock-service';
import { fetchHealthCenters } from '@/lib/health-center-service';
import { fetchRegions } from '@/lib/region-service';

export default function AgentStocksPage() {
  const { user } = useAuth();
  const [stocks, setStocks] = useState<MedicationStock[]>([]);
  const [healthCenters, setHealthCenters] = useState<HealthCenter[]>([]);
  const [regionName, setRegionName] = useState<string>('');

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    const load = async () => {
      try {
        const [allStocks, centers, regions] = await Promise.all([
          fetchMedicationStocks(),
          fetchHealthCenters(),
          fetchRegions(),
        ]);

        if (cancelled) return;

        setStocks(allStocks);
        setHealthCenters(centers);

        if (user.regionId) {
          const region = regions.find((r) => r.id === user.regionId);
          if (region) setRegionName(region.name);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des stocks agent:', error);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const regionalCenters = useMemo(
    () =>
      user?.regionId
        ? healthCenters.filter((hc) => hc.regionId === user.regionId)
        : [],
    [healthCenters, user?.regionId]
  );

  const regionalStocks = useMemo(
    () =>
      stocks.filter((stock) =>
        regionalCenters.some((hc) => hc.id === stock.healthCenterId)
      ),
    [stocks, regionalCenters]
  );

  const isLowStock = (stock: MedicationStock) =>
    stock.quantity < stock.minimumThreshold;
  const lowStockCount = regionalStocks.filter(isLowStock).length;

  const getHealthCenterName = (id: string) => {
    const fromStock = stocks.find((s) => s.healthCenterId === id)?.healthCenterName;
    const fromCenters = healthCenters.find((hc) => hc.id === id)?.name;
    return fromStock || fromCenters || 'Inconnu';
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Stocks de ma Région</h1>
          <p className="text-muted-foreground mt-1">
            Région: {regionName || 'non assignée'} — Suivi des médicaments dans les centres de santé
          </p>
        </div>

        {lowStockCount > 0 && (
          <Card className="bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="flex gap-3 items-start">
                <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-red-800">Attention requise</p>
                  <p className="text-sm text-red-700">
                    {lowStockCount} médicament(s) en stock faible
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Stocks Régionaux ({regionalStocks.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Médicament</TableHead>
                    <TableHead>Centre</TableHead>
                    <TableHead>Quantité</TableHead>
                    <TableHead>Seuil Min.</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {regionalStocks.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center text-muted-foreground py-8"
                      >
                        Aucun stock dans votre région
                      </TableCell>
                    </TableRow>
                  ) : (
                    regionalStocks.map((stock) => (
                      <TableRow key={stock.id}>
                        <TableCell className="font-medium">
                          {stock.medicationName}
                        </TableCell>
                        <TableCell>{getHealthCenterName(stock.healthCenterId)}</TableCell>
                        <TableCell>
                          {stock.quantity} {stock.unit}
                        </TableCell>
                        <TableCell>{stock.minimumThreshold}</TableCell>
                        <TableCell>
                          {isLowStock(stock) ? (
                            <Badge className="bg-red-100 text-red-800 gap-1">
                              <AlertTriangle className="h-3 w-3" />
                              Faible
                            </Badge>
                          ) : (
                            <Badge className="bg-green-100 text-green-800">
                              Normal
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
