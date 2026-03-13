'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { HealthCenter, Region } from '@/lib/types';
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

const healthCenterSchema = z.object({
  name: z.string().min(3, 'Le nom doit contenir au moins 3 caractères'),
  region: z.string().min(1, 'Sélectionnez une région'),
  location: z.string().min(3, 'Entrez un lieu'),
  phone: z.string().min(8, 'Entrez un numéro valide'),
  bedsCount: z.coerce.number().min(1, 'Au moins 1 lit'),
});

type HealthCenterFormValues = z.infer<typeof healthCenterSchema>;

interface HealthCenterFormProps {
  initialData?: HealthCenter;
  onSubmit: (data: HealthCenterFormValues) => void;
  isLoading?: boolean;
  regions: Region[];
}

export function HealthCenterForm({ initialData, onSubmit, isLoading, regions }: HealthCenterFormProps) {
  const form = useForm<HealthCenterFormValues>({
    resolver: zodResolver(healthCenterSchema),
    defaultValues: {
      name: initialData?.name || '',
      region: initialData?.regionId || '',
      location: initialData?.location || '',
      phone: initialData?.phone || '',
      bedsCount: initialData?.bedsCount || 0,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-96 overflow-y-auto">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du Centre</FormLabel>
              <FormControl>
                <Input placeholder="Centre de Santé Lome" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="region"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Région</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez une région" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {regions.map((region) => (
                    <SelectItem key={region.id} value={region.id}>
                      {region.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Localisation</FormLabel>
              <FormControl>
                <Input placeholder="Lome, Quartier Admin" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />


        <div className="grid md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Téléphone</FormLabel>
                <FormControl>
                  <Input placeholder="+228 90 123 456" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        </div>

        <FormField
          control={form.control}
          name="bedsCount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nombre de Lits</FormLabel>
              <FormControl>
                <Input placeholder="50" type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full bg-primary" disabled={isLoading}>
          {isLoading ? 'Sauvegarde...' : initialData ? 'Mettre à Jour' : 'Créer'}
        </Button>
      </form>
    </Form>
  );
}
