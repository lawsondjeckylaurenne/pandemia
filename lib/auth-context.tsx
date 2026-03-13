'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import type { User, AuthContextType } from './types';
import { api } from './api';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

 // Au montage, on recharge l'utilisateur depuis le localStorage si présent
  useEffect(() => {
    const storedUser = localStorage.getItem('pandemia_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error('Failed to parse stored user:', error);
        localStorage.removeItem('pandemia_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Login réel via l'API backend
  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      // Appel à POST /api/auth/login comme dans la documentation API
      const response = await api.post('/auth/login', { email, password });

      // Le backend renvoie : token, fullName, email, role, regionId
      const data = response.data as {
        token: string;
        fullName: string;
        email: string;
        role: 'Admin' | 'Agent';
        regionId: string | null;
      };

      // On découpe fullName en firstName / lastName pour coller à ton type User
      const [firstName, ...rest] = data.fullName.split(' ');
      const lastName = rest.join(' ') || '';
      // On mappe le rôle du backend ("Admin" | "Agent") vers ton type ('admin' | 'agent')
      const normalizedRole = data.role.toLowerCase() === 'admin' ? 'admin' : 'agent';
      const userData: User = {
        id: data.email,
        email: data.email,
        firstName,
        lastName,
        role: normalizedRole,
        regionId: data.regionId ?? undefined,
        region: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      // ✅ On stocke le token JWT et l'utilisateur dans le localStorage
      localStorage.setItem('pandemia_token', data.token);
      localStorage.setItem('pandemia_user', JSON.stringify(userData));
      setUser(userData);
    } catch (error: any) {
      console.error('Erreur de connexion:', error);
      // On remonte un message clair au composant du formulaire
      if (error.response?.status === 401) {
        throw new Error("Email ou mot de passe incorrect.");
      }
      // Message générique pour les autres erreurs
      throw new Error(error.response?.data?.message || 'Erreur lors de la connexion.');
    } finally {
      setIsLoading(false);
    }
  };
  // ✅ Déconnexion : on nettoie le localStorage + l'état
  const logout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('pandemia_user');
      localStorage.removeItem('pandemia_token');
    }
    setUser(null);
  };
  const updateUser = (updatedUser: User) => {
    localStorage.setItem('pandemia_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };
  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
