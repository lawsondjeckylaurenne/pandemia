'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/lib/auth-context';
import { ROUTES } from '@/lib/constants';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Spinner } from '@/components/ui/spinner';

const loginSchema = z.object({
  email: z.string().email('Adresse email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const [error, setError] = useState<string>('');

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setError('');
    try {
       // On ne passe plus le rôle au contexte
    await login(data.email, data.password);
    // Redirection en fonction du rôle réel de l'utilisateur
    const storedUser = localStorage.getItem('pandemia_user');
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      if (parsed.role === 'admin') {
        router.push(ROUTES.ADMIN_DASHBOARD);
      } else {
        router.push(ROUTES.AGENT_DASHBOARD);
      }
    } else {
      // Sécurité : si pas d'utilisateur stocké, on renvoie au login
      router.push(ROUTES.LOGIN);
    }
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Erreur de connexion');
  }
};

  return (
    <div className="w-full max-w-md mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-primary">PANDEMIA</h1>
        <p className="text-muted-foreground">Plateforme de Surveillance Épidémiologique</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Adresse Email</FormLabel>
                <FormControl>
                  <Input
                    placeholder="vous@example.com"
                    type="email"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mot de passe</FormLabel>
                <FormControl>
                  <Input
                    placeholder="••••••••"
                    type="password"
                    disabled={isLoading}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90"
            disabled={isLoading}
          >
            {isLoading && <Spinner className="mr-2 h-4 w-4" />}
            {isLoading ? 'Connexion en cours...' : 'Se Connecter'}
          </Button>
        </form>
      </Form>

      <div className="space-y-2 text-sm text-muted-foreground pt-4 border-t">
        <div className="font-semibold">Comptes de test (backend):</div>
        <div>
          {/* Ces identifiants viennent directement de l'API PANDEMIA (DOCUMENTATION_API.md, section 2) */}
          <span className="font-medium">Admin:</span> admin@pandemia.tg / Admin@2026
        </div>
        <div>
          <span className="font-medium">Agent:</span> marie3@pandemia.tg / MotDePasse123!
        </div>
      </div>
    </div>
  );
}
