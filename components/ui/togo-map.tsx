'use client';

import { useMemo } from 'react';
import { ALERT_LEVELS } from '@/lib/constants';
import type { Alert } from '@/lib/types';

interface TogoMapProps {
  alerts: Alert[];
}

const ALL_REGIONS = [
  { id: 'savanes', name: 'Savanes', aliases: ['savanes', 'savane'] },
  { id: 'kara', name: 'Kara', aliases: ['kara'] },
  { id: 'centrale', name: 'Centrale', aliases: ['centrale'] },
  { id: 'plateaux', name: 'Plateaux', aliases: ['plateaux', 'plateau'] },
  { id: 'maritime', name: 'Maritime', aliases: ['maritime'] },
  { id: 'lome', name: 'Grand Lomé', aliases: ['lomé', 'lome', 'grand', 'commune'] },
];

export function TogoMap({ alerts }: TogoMapProps) {
  const regionStatus = useMemo(() => {
    const statusMap: Record<string, { level: string, color: string }> = {};
    
    ALL_REGIONS.forEach(r => {
      statusMap[r.id] = { level: 'ok', color: '#e5e7eb' };
    });

    alerts.forEach(alert => {
      if (alert.status !== 'active') return;
      
      const regionNameLow = alert.region.toLowerCase();
      const matchedRegion = ALL_REGIONS.find(r => r.aliases.some(alias => regionNameLow.includes(alias)));
      if (matchedRegion) {
        const currentScore = getLevelScore(statusMap[matchedRegion.id].level);
        const newScore = getLevelScore(alert.level);
        if (newScore > currentScore) {
          statusMap[matchedRegion.id] = { 
            level: alert.level, 
            color: ALERT_LEVELS[alert.level]?.color || '#e5e7eb' 
          };
        }
      }
    });
    
    return statusMap;
  }, [alerts]);

  function getLevelScore(level: string) {
    switch (level) {
      case 'critical': return 4;
      case 'high': return 3;
      case 'moderate': return 2;
      case 'low': return 1;
      default: return 0;
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto p-4 flex flex-col items-center bg-card rounded-xl border shadow-sm mt-8">
      <h3 className="text-lg font-semibold mb-4 text-foreground">Carte des Alertes - Togo</h3>
      <div className="relative w-48 h-[400px] flex flex-col gap-1">
        {ALL_REGIONS.map((region) => (
          <div 
            key={region.id}
            className="flex-1 flex items-center justify-center rounded-md border-2 border-background shadow-sm transition-colors duration-500"
            style={{ backgroundColor: regionStatus[region.id].color }}
            title={`${region.name}: ${regionStatus[region.id].level}`}
          >
            <span className="font-semibold text-white cursor-default truncate px-2 py-1 text-sm bg-black/30 rounded">
              {region.name}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3 justify-center text-xs">
        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: '#e5e7eb'}}></div> Normal</span>
        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: ALERT_LEVELS.low.color}}></div> Faible</span>
        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: ALERT_LEVELS.moderate.color}}></div> Modéré</span>
        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: ALERT_LEVELS.high.color}}></div> Élevé</span>
        <span className="flex items-center gap-1"><div className="w-3 h-3 rounded-full" style={{backgroundColor: ALERT_LEVELS.critical.color}}></div> Critique</span>
      </div>
    </div>
  );
}
