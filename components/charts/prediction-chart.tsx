'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { AlertForecast } from '@/lib/types';

interface PredictionChartProps {
  forecast: AlertForecast | null;
}

export function PredictionChart({ forecast }: PredictionChartProps) {
  if (!forecast || !forecast.predictions) return null;

  // Transformer les jours en labels lisibles (J+7, J+14, etc.)
  const data = forecast.predictions.map(p => ({
    name: `J+${p.day}`,
    cas: p.predictedCases,
    deces: p.predictedDeaths,
  }));

  // Trouver le pic (valeur max de cas prédits)
  const peak = Math.max(...forecast.predictions.map(p => p.predictedCases));
  const peakDay = forecast.predictions.find(p => p.predictedCases === peak)?.day;

  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg">Prévisions IA : {forecast.diseaseName}</CardTitle>
        <div className="text-xs bg-accent/10 text-accent px-2 py-1 rounded-full font-semibold">
          Pic prévu : {peak} cas (J+{peakDay})
        </div>
      </CardHeader>
      <CardContent className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EAED" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} />
            <YAxis axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Legend verticalAlign="top" align="right" iconType="circle" />
            <Line 
              type="monotone" 
              dataKey="cas" 
              name="Cas Prévus" 
              stroke="#1BA098" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#1BA098' }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="deces" 
              name="Décès Prévus" 
              stroke="#FF0000" 
              strokeWidth={2} 
              strokeDasharray="5 5"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
