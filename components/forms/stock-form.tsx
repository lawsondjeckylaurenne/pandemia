'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { MedicationStock, HealthCenter } from '@/lib/types';
import { MEDICATION_UNITS } from '@/lib/constants';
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

const stockSchema = z.object({
  healthCenterId: z.string().min(1, 'Sélectionnez un centre de santé'),
  medicationName: z.string().min(2, 'Le nom est requis'),
  quantity: z.coerce.number().min(0, 'La quantité doit être ≥ 0'),
  minimumThreshold: z.coerce.number().min(1, 'Au minimum 1'),
});

type StockFormValues = z.infer<typeof stockSchema>;

interface StockFormProps {
  initialData?: MedicationStock;
  onSubmit: (data: StockFormValues) => void;
  isLoading?: boolean;
  healthCenters?: HealthCenter[];
}

export function StockForm({
  initialData,
  onSubmit,
  isLoading,
  healthCenters = [],
}: StockFormProps) {
  const form = useForm<StockFormValues>({
    resolver: zodResolver(stockSchema),
    defaultValues: {
      healthCenterId: initialData?.healthCenterId || '',
      medicationName: initialData?.medicationName || '',
      quantity: initialData?.quantity || 0,
      minimumThreshold: initialData?.minimumThreshold || 50,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 max-h-96 overflow-y-auto">
        <FormField
          control={form.control}
          name="healthCenterId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Centre de Santé</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionnez un centre" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {healthCenters.map((hc) => (
                    <SelectItem key={hc.id} value={hc.id}>
                      {hc.name}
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
          name="medicationName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nom du Médicament</FormLabel>
              <FormControl>
                <Input placeholder="Artemether" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantité</FormLabel>
                <FormControl>
                  <Input placeholder="100" type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

        </div>

        <FormField
          control={form.control}
          name="minimumThreshold"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Seuil Minimum</FormLabel>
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
