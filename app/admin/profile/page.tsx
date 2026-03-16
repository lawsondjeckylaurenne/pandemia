'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Mail, Phone, Shield } from 'lucide-react';
import { ProfileForm } from '@/components/forms/profile-form';
import { PasswordForm } from '@/components/forms/password-form';
import type { User as UserType } from '@/lib/types';
import { changeMyPassword, fetchMyProfile, updateMyProfile } from '@/lib/profile-service';

export default function AdminProfilePage() {
  const { user, updateUser } = useAuth();
  const [displayUser, setDisplayUser] = useState<UserType | null>(user || null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userIdRef = useRef<string | undefined>(undefined); // Stocke l'ID de l'utilisateur déjà récupéré


  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const me = await fetchMyProfile();
        console.log("Profil récupéré :", me);
        if (!cancelled) {
          setDisplayUser(me);
          updateUser?.(me);
        }
      } catch (e: any) {
        if (!cancelled) {
          setError(e?.response?.data?.message || e?.message || 'Erreur lors du chargement du profil');
        }
      } finally {
        // Ne pas vérifier `cancelled` ici, car on veut toujours mettre à jour isLoading
        setIsLoading(false);
      }
    }
    if (user && userIdRef.current !== user.id) {
      userIdRef.current = user.id;
      load();
    }
    return () => {
      cancelled = true;
    };
  }, [user?.id, updateUser]);
  
  console.log("Valeur de user dans AdminProfilePage :", user);

  if (!user) return null;

  const handleProfileUpdate = async (data: Partial<UserType>) => {
    if (!displayUser) return;
    const fullName = `${data.firstName ?? displayUser.firstName} ${data.lastName ?? displayUser.lastName}`.trim();
    const phoneNumber = data.phone ?? displayUser.phone ?? '';
    const updated = await updateMyProfile({ fullName, phoneNumber });
    setDisplayUser(updated);
    updateUser?.(updated);
  };

  const handlePasswordUpdate = async (currentPassword: string, newPassword: string) => {
    await changeMyPassword({ currentPassword, newPassword });
  };

  if (isLoading || !displayUser) {
    console.log("isLoading après fetch :", isLoading);
    console.log("displayUser après fetch :", displayUser);

    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-sm text-muted-foreground">Chargement du profil...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Mon Profil</h1>
          <p className="text-muted-foreground mt-1">Gérez vos informations personnelles</p>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        <Card>
          <CardHeader className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-t-lg">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-8 w-8 text-primary" />
              </div>
              <div>
                <CardTitle>{`${displayUser.firstName} ${displayUser.lastName}`}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {displayUser.role === 'admin' ? 'Administrateur' : 'Agent'}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Adresse Email
              </label>
              <p className="text-foreground">{displayUser.email}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Shield className="h-4 w-4" />
                Rôle
              </label>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    displayUser.role === 'admin'
                      ? 'bg-primary/20 text-primary'
                      : 'bg-secondary/20 text-secondary'
                  }`}
                >
                  {displayUser.role === 'admin' ? 'Administrateur' : 'Agent'}
                </span>
              </div>
            </div>

            {displayUser.region && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Région</label>
                <p className="text-foreground">{displayUser.region}</p>
              </div>
            )}

            {displayUser.phone && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Téléphone
                </label>
                <p className="text-foreground">{displayUser.phone}</p>
              </div>
            )}

            <div className="pt-6 border-t">
              <p className="text-xs text-muted-foreground">
                Compte créé: {typeof displayUser.createdAt === 'string' ? displayUser.createdAt : new Date(displayUser.createdAt).toLocaleDateString('fr-FR')}
              </p>
              <p className="text-xs text-muted-foreground">
                Dernière mise à jour: {typeof displayUser.updatedAt === 'string' ? displayUser.updatedAt : new Date(displayUser.updatedAt).toLocaleDateString('fr-FR')}
              </p>
            </div>
          </CardContent>
        </Card>

        <ProfileForm user={displayUser} onUpdate={handleProfileUpdate} />
        <PasswordForm onUpdate={handlePasswordUpdate} />
      </div>
    </div>
  );
}
