'use client';

import { useState, useEffect } from 'react';
import type { User, Region } from '@/lib/types';
import { UsersTable } from '@/components/tables/users-table';
import { registerUser, fetchUsers, updateUser, deleteUser } from '@/lib/user-service';
import { fetchRegions } from '@/lib/region-service';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [usersData, regionsData] = await Promise.all([
          fetchUsers(),
          fetchRegions(),
        ]);

        const usersWithRegionName: User[] = usersData.map((u) => {
          const regionName = u.regionId
            ? regionsData.find((r) => r.id === u.regionId)?.name
            : undefined;
          return { ...u, region: regionName };
        });

        setUsers(usersWithRegionName);
        setRegions(regionsData);
      } catch (e: any) {
        setError(e?.response?.data?.message || e?.message || "Erreur lors du chargement des utilisateurs");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleAdd = async (userData: Partial<User> & { password?: string }) => {
    try {
      setIsSubmitting(true);

      if (!userData.email || !userData.firstName || !userData.lastName || !userData.password) {
        throw new Error("Données utilisateur incomplètes pour l'inscription.");
      }

      const created = await registerUser({
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: (userData.role || 'agent') as 'admin' | 'agent',
        password: userData.password,
        regionId: userData.region, // ici "region" DOIT contenir le GUID
      });

      // Optionnel : enrichir avec le nom de la région pour l’affichage
      const regionName = created.regionId
        ? regions.find((r) => r.id === created.regionId)?.name
        : undefined;
      const createdWithRegionName: User = { ...created, region: regionName };

      setUsers((prev) => [...prev, createdWithRegionName]);
    } catch (error) {
      console.error('Erreur lors de la création utilisateur:', error);
      alert("Erreur lors de la création de l'utilisateur");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = async (id: string, userData: Partial<User>) => {
    try {
      setIsSubmitting(true);

      const existing = users.find((u) => u.id === id);
      if (!existing) throw new Error('Utilisateur introuvable');

      const firstName = userData.firstName ?? existing.firstName;
      const lastName = userData.lastName ?? existing.lastName;
      const role = (userData.role ?? existing.role) as 'admin' | 'agent';
      const regionId = (userData.region as string | undefined) ?? existing.regionId ?? null;

      const phoneNumber = userData.phone ?? existing.phone ?? null;

      const updated = await updateUser(id, {
        firstName,
        lastName,
        role,
        regionId,
        phoneNumber,
      });

      const regionName = updated.regionId
        ? regions.find((r) => r.id === updated.regionId)?.name
        : undefined;
      const updatedWithRegionName: User = { ...updated, region: regionName };

      setUsers((prev) =>
        prev.map((u) => (u.id === id ? updatedWithRegionName : u))
      );
    } catch (error) {
      console.error('Erreur lors de la mise à jour utilisateur:', error);
      alert("Erreur lors de la mise à jour de l'utilisateur");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.error('Erreur lors de la suppression utilisateur:', error);
      alert("Erreur lors de la suppression de l'utilisateur");
    }
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Gestion des Utilisateurs</h1>
          <p className="text-muted-foreground mt-1">
            Gestion complète des utilisateurs via l'API PANDEMIA
          </p>
        </div>

        {error && (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-sm text-muted-foreground">Chargement des utilisateurs...</div>
        ) : (
          <UsersTable
            users={users}
            onAdd={handleAdd}
            onEdit={handleEdit}
            onDelete={handleDelete}
            regions={regions}
          />
        )}
      </div>
    </div>
  );
}