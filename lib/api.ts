// lib/api.ts
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

// ✅ Instance Axios centrale pour tout le frontend
export const api = axios.create({
  baseURL: API_BASE_URL,
  //timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ✅ Intercepteur pour ajouter automatiquement le token JWT à chaque requête
api.interceptors.request.use((config) => {
  // On récupère le token stocké dans le localStorage après le login
  const token = typeof window !== 'undefined' ? localStorage.getItem('pandemia_token') : null;

  if (token) {
    // On envoie le token au format Bearer <token> comme demandé par l'API
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ✅ Intercepteur global pour gérer les erreurs fréquentes (401, 403, 409, etc.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const status = error.response.status;

      // 401 = token expiré ou invalide → on déconnecte l'utilisateur
      if (status === 401) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('pandemia_token');
          localStorage.removeItem('pandemia_user');
          window.location.href = '/auth/login';
        }
      }

      // 403 = accès interdit (mauvais rôle)
      if (status === 403 && typeof window !== 'undefined') {
        alert("Vous n'avez pas les droits pour cette action.");
      }

      // 409 = conflit de données (ex: email déjà utilisé)
      if (status === 409 && typeof window !== 'undefined') {
        alert(error.response.data?.message || 'Conflit de données');
      }
    }

    // On propage l'erreur pour que les composants puissent aussi la gérer
    return Promise.reject(error);
  }
);