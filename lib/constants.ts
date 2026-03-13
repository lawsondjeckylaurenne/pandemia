import type { AlertLevel } from './types';

// Alert level configuration
export const ALERT_LEVELS: Record<AlertLevel, { label: string; color: string; bgColor: string; borderColor: string }> = {
  low: {
    label: 'Low',
    color: '#16a34a',
    bgColor: '#dcfce7',
    borderColor: '#86efac',
  },
  moderate: {
    label: 'Moderate',
    color: '#ca8a04',
    bgColor: '#fef3c7',
    borderColor: '#fde68a',
  },
  high: {
    label: 'High',
    color: '#ea580c',
    bgColor: '#fed7aa',
    borderColor: '#fdba74',
  },
  critical: {
    label: 'Critical',
    color: '#dc2626',
    bgColor: '#fee2e2',
    borderColor: '#fca5a5',
  },
};

// Togo flag colors
export const TOGO_COLORS = {
  green: '#1BA098',
  yellow: '#FCD116',
  red: '#FF0000',
  white: '#FFFFFF',
  dark: '#1F1F1F',
  darkGray: '#4B5563',
  lightGray: '#E8EAED',
};

// Disease severity colors
export const SEVERITY_COLORS: Record<string, string> = {
  low: '#16a34a',
  moderate: '#ca8a04',
  high: '#ea580c',
  critical: '#dc2626',
};

// Regions in Togo
export const TOGO_REGIONS = [
  { id: 'centrale', name: 'Région Centrale', code: 'RC' },
  { id: 'kara', name: 'Région de la Kara', code: 'KR' },
  { id: 'maritime', name: 'Région Maritime', code: 'MR' },
  { id: 'plateaux', name: 'Région des Plateaux', code: 'PR' },
  { id: 'savanes', name: 'Région des Savanes', code: 'SR' },
];

// Mock user credentials
export const MOCK_USERS = [
  {
    id: 'admin-1',
    email: 'admin@pandemia.tg',
    password: 'Admin@123',
    firstName: 'Jean',
    lastName: 'Dupont',
    role: 'admin' as const,
    phone: '+228 90 123 456',
  },
  {
    id: 'agent-1',
    email: 'agent@pandemia.tg',
    password: 'Agent@123',
    firstName: 'Marie',
    lastName: 'Martin',
    role: 'agent' as const,
    region: 'Région Centrale',
    phone: '+228 90 234 567',
  },
  {
    id: 'agent-2',
    email: 'agent.kara@pandemia.tg',
    password: 'Agent@123',
    firstName: 'Pierre',
    lastName: 'Kone',
    role: 'agent' as const,
    region: 'Région de la Kara',
    phone: '+228 90 345 678',
  },
];

// Disease transmission types
export const TRANSMISSION_TYPES = [
  'Respiratory',
  'Waterborne',
  'Foodborne',
  'Vector-borne',
  'Direct contact',
  'Blood-borne',
  'Environmental',
];

// Medication units
export const MEDICATION_UNITS = ['Box', 'Bottle', 'Vial', 'Tab', 'Capsule', 'Injection', 'Tube'];

// Default pagination
export const ITEMS_PER_PAGE = 10;

// Routes
export const ROUTES = {
  LOGIN: '/auth/login',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
  ADMIN_REGIONS: '/admin/regions',
  ADMIN_HEALTH_CENTERS: '/admin/health-centers',
  ADMIN_DISEASES: '/admin/diseases',
  ADMIN_ALERTS: '/admin/alerts',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_STOCKS: '/admin/stocks',
  ADMIN_PROFILE: '/admin/profile',
  AGENT_DASHBOARD: '/agent',
  AGENT_SUBMIT_REPORT: '/agent/submit-report',
  AGENT_MY_REPORTS: '/agent/my-reports',
  AGENT_ALERTS: '/agent/alerts',
  AGENT_STOCKS: '/agent/stocks',
  AGENT_PROFILE: '/agent/profile',
};
