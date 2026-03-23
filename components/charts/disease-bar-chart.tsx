'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface DiseaseBarChartProps {
  diseaseName: string;
  data: {
    confirmed: number;
    deaths: number;
    recovered: number;
    active: number;
  } | null;
}

const COLORS = {
  confirmed: '#1BA098', // Vert PANDEMIA
  deaths: '#FF0000',    // Rouge
  recovered: '#FCD116', // Jaune/Or
  active: '#EA580C',    // Orange
};

export function DiseaseBarChart({ diseaseName, data }: DiseaseBarChartProps) {
  if (!data) return null;

  const chartData = [
    { name: 'Confirmés', value: data.confirmed, color: COLORS.confirmed },
    { name: 'Décès', value: data.deaths, color: COLORS.deaths },
    { name: 'Rétablis', value: data.recovered, color: COLORS.recovered },
    { name: 'Actifs', value: data.active, color: COLORS.active },
  ];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg">Répartition : {diseaseName}</CardTitle>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip 
              cursor={{ fill: 'transparent' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend />
            <Bar dataKey="value" name="Nombre de cas">
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
