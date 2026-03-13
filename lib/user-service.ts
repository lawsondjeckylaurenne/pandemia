// lib/user-service.ts
// Service pour gérer les utilisateurs via l'API PANDEMIA

import { api } from './api';
import type { User } from './types';

export interface RegisterUserInput {
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'agent';
  password: string;
  regionId?: string;
}

// Type brut renvoyé par les endpoints /api/Auth/users
interface ApiUser {
  id: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Agent';
  regionId?: string | null;
  phoneNumber?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

function mapApiUser(u: ApiUser): User {
  const [firstName, ...rest] = u.fullName.split(' ');
  const lastName = rest.join(' ') || '';
  const createdAt = u.createdAt ? new Date(u.createdAt) : new Date();
  const updatedAt = u.updatedAt ? new Date(u.updatedAt) : createdAt;

  return {
    id: u.id,
    email: u.email,
    firstName,
    lastName,
    role: u.role.toLowerCase() === 'admin' ? 'admin' : 'agent',
    regionId: u.regionId ?? undefined,
    phone: u.phoneNumber ?? undefined,
    createdAt,
    updatedAt,
  };
}

// GET /api/Auth/users
export async function fetchUsers(): Promise<User[]> {
  const response = await api.get<ApiUser[]>('/Auth/users');
  return response.data.map(mapApiUser);
}

// PUT /api/Auth/users/{id}
export async function updateUser(
  id: string,
  input: {
    firstName: string;
    lastName: string;
    role: 'admin' | 'agent';
    regionId?: string | null;
    phoneNumber?: string | null;
  }
): Promise<User> {
  const payload = {
    fullName: `${input.firstName} ${input.lastName}`,
    role: input.role === 'admin' ? 'Admin' : 'Agent',
    regionId: input.regionId ?? null,
    phoneNumber: input.phoneNumber ?? null,
  };

  const response = await api.put<ApiUser>(`/Auth/users/${id}`, payload);
  return mapApiUser(response.data);
}

// DELETE /api/Auth/users/{id}
export async function deleteUser(id: string): Promise<void> {
  await api.delete(`/Auth/users/${id}`);
}

// POST /api/auth/register
export async function registerUser(input: RegisterUserInput): Promise<User> {
  const payload = {
    fullName: `${input.firstName} ${input.lastName}`,
    email: input.email,
    password: input.password,
    role: input.role === 'admin' ? 'Admin' : 'Agent',
    regionId: input.role === 'agent' ? input.regionId ?? null : null,
  };

  const response = await api.post<ApiUser>('/auth/register', payload);
  return mapApiUser(response.data);
}