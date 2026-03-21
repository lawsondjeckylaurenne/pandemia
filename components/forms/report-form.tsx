'use client';

import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Disease, HealthCenter } from '@/lib/types';
import { fetchHealthCenters } from '@/lib/health-center-service';
import { fetchDiseases } from '@/lib/disease-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const reportSchema = z.object({
  healthCenterId: z.string().min(1, 'Sélectionnez un centre de santé'),
  diseaseId: z.string().min(1, 'Sélectionnez une maladie'),
  reportDate: z.string().min(1, 'Entrez une date'),
  confirmedCases: z.coerce.number().min(0, 'Doit être ≥ 0'),
  suspectedCases: z.coerce.number().min(0, 'Doit être ≥ 0'),
  deaths: z.coerce.number().min(0, 'Doit être ≥ 0'),
  recovered: z.coerce.number().min(0, 'Doit être ≥ 0'),
  age0to14: z.coerce.number().min(0, 'Doit être ≥ 0'),
  age15to49: z.coerce.number().min(0, 'Doit être ≥ 0'),
  age50plus: z.coerce.number().min(0, 'Doit être ≥ 0'),
  male: z.coerce.number().min(0, 'Doit être ≥ 0'),
  female: z.coerce.number().min(0, 'Doit être ≥ 0'),
});

type ReportFormValues = z.infer<typeof reportSchema>;

interface ReportFormProps {
  regionId: string;
  onSubmit: (data: ReportFormValues) => void;
  isLoading?: boolean;
  initialData?: Partial<ReportFormValues>;
}

export function ReportForm({ regionId, onSubmit, isLoading, initialData }: ReportFormProps) {
  const [healthCenters, setHealthCenters] = useState<HealthCenter[]>([]);
  const [diseases, setDiseases] = useState<Disease[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      healthCenterId: initialData?.healthCenterId || '',
      diseaseId: initialData?.diseaseId || '',
      reportDate: initialData?.reportDate || new Date().toISOString().split('T')[0],
      confirmedCases: initialData?.confirmedCases || 0,
      suspectedCases: initialData?.suspectedCases || 0,
      deaths: initialData?.deaths || 0,
      recovered: initialData?.recovered || 0,
      age0to14: initialData?.age0to14 || 0,
      age15to49: initialData?.age15to49 || 0,
      age50plus: initialData?.age50plus || 0,
      male: initialData?.male || 0,
      female: initialData?.female || 0,
    },
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoadingData(true);
      try {
        const [centers, dis] = await Promise.all([fetchHealthCenters(), fetchDiseases()]);
        if (!cancelled) {
          setHealthCenters(centers);
          setDiseases(dis);
        }
      } finally {
        if (!cancelled) setIsLoadingData(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const regionalCenters = useMemo(
    () => healthCenters.filter((hc) => hc.regionId === regionId),
    [healthCenters, regionId]
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="healthCenterId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Centre de Santé</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingData ? (
                      <SelectItem value="__loading" disabled>
                        Chargement...
                      </SelectItem>
                    ) : regionalCenters.length === 0 ? (
                      <SelectItem value="__empty" disabled>
                        Aucun centre pour cette région
                      </SelectItem>
                    ) : (
                      regionalCenters.map((hc) => (
                        <SelectItem key={hc.id} value={hc.id}>
                          {hc.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="diseaseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Maladie</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingData ? (
                      <SelectItem value="__loading" disabled>
                        Chargement...
                      </SelectItem>
                    ) : diseases.length === 0 ? (
                      <SelectItem value="__empty" disabled>
                        Aucune maladie
                      </SelectItem>
                    ) : (
                      diseases.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="reportDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date du Rapport</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">Données de Cas</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="confirmedCases"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cas Confirmés</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="suspectedCases"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cas Suspects</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="deaths"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Décès</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="recovered"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Guéris</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">Distribution par Âge</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="age0to14"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>0-14 ans</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="age15to49"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>15-49 ans</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="age50plus"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>50+ ans</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-foreground">Distribution par Sexe</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="male"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Masculin</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="female"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Féminin</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLoading}>
          {isLoading ? 'Soumission en cours...' : 'Soumettre le Rapport'}
        </Button>
      </form>
    </Form>
  );
}
