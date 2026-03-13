'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardByDiseaseItem } from '@/lib/dashboard-service';
import { fetchDashboardByDisease } from '@/lib/dashboard-service';

export function CasesByDiseaseChart() {
  const [data, setData] = useState<DashboardByDiseaseItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const items = await fetchDashboardByDisease();
        if (!cancelled) setData(items);
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques par maladie:', error);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Cas par Maladie</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="diseaseName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="confirmedCases" fill="#1BA098" name="Cas Confirmés" />
            <Bar dataKey="deaths" fill="#FF0000" name="Décès" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
