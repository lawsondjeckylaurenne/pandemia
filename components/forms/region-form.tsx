'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Region } from '@/lib/types';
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

const regionSchema = z.object({
  name: z.string().min(3, 'Le nom doit contenir au moins 3 caractères'),
  code: z.string().min(2).max(3, 'Le code doit contenir 2-3 caractères'),
  population: z.coerce.number().min(1, 'La population doit être supérieure à 0'),
});

type RegionFormValues = z.infer<typeof regionSchema>;

interface RegionFormProps {
  initialData?: Region;
  onSubmit: (data: RegionFormValues) => void;
  isLoading?: boolean;
}

export function RegionForm({ initialData, onSubmit, isLoading }: RegionFormProps) {
  const form = useForm<RegionFormValues>({
    resolver: zodResolver(regionSchema),
    defaultValues: {
      name: initialData?.name || '',
      code: initialData?.code || '',
      population: initialData?.population || 0,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom de la Région</FormLabel>
              <FormControl>
                <Input placeholder="Région Centrale" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="code"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Code</FormLabel>
              <FormControl>
                <Input placeholder="RC" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="population"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Population</FormLabel>
              <FormControl>
                <Input placeholder="450000" type="number" {...field} />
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
