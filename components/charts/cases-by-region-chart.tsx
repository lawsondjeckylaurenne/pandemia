'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardByRegionItem } from '@/lib/dashboard-service';
import { fetchDashboardByRegion } from '@/lib/dashboard-service';

export function CasesByRegionChart() {
  const [data, setData] = useState<DashboardByRegionItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const items = await fetchDashboardByRegion();
        if (!cancelled) setData(items);
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques par région:', error);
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
        <CardTitle className="text-lg">Tendance Régionale</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="regionName" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="confirmedCases"
              stroke="#1BA098"
              name="Total Cas"
              strokeWidth={2}
            />
            <Line
              type="monotone"
              dataKey="deaths"
              stroke="#FF0000"
              name="Décès"
              strokeWidth={2}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
