// lib/profile-service.ts
// Service pour consommer les endpoints /api/auth/me (profil connecté)

import { api } from './api';
import type { User } from './types';

interface ApiMe {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string | null;
  role: 'Admin' | 'Agent';
  regionId: string | null;
  regionName: string | null;
  createdAt: string;
}

function mapApiMeToUser(me: ApiMe): User {
  const [firstName, ...rest] = me.fullName.split(' ');
  const lastName = rest.join(' ') || '';
  const createdAt = new Date(me.createdAt);

  return {
    id: me.id,
    email: me.email,
    firstName,
    lastName,
    role: me.role.toLowerCase() === 'admin' ? 'admin' : 'agent',
    regionId: me.regionId ?? undefined,
    region: me.regionName ?? undefined,
    phone: me.phoneNumber || undefined,
    createdAt,
    updatedAt: createdAt,
  };
}

export async function fetchMyProfile(): Promise<User> {
  const response = await api.get<ApiMe>('/auth/me');
  return mapApiMeToUser(response.data);
}

export async function updateMyProfile(input: {
  fullName: string;
  phoneNumber?: string | null;
}): Promise<User> {
  const payload = {
    fullName: input.fullName,
    phoneNumber: input.phoneNumber ?? '',
  };
  const response = await api.put<ApiMe>('/auth/me', payload);
  return mapApiMeToUser(response.data);
}

export async function changeMyPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  await api.put('/auth/me/password', input);
}

