// User roles
export type UserRole = 'admin' | 'agent';

// Alert levels
export type AlertLevel = 'low' | 'moderate' | 'high' | 'critical';

// User entity
export interface User {
  id: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  region?: string;
  regionId?: string;
  healthCenter?: string;
  phone?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Region entity
export interface Region {
  id: string;
  name: string;
  code: string;
  population: number;
  healthCentersCount: number;
  latitude?: number;   
  longitude?: number;  
  createdAt: Date;
  updatedAt: Date;
}

// Health center entity
export interface HealthCenter {
  id: string;
  name: string;
  region: string;
  location: string;
  phone: string;
  bedsCount: number;
  regionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Disease entity
export interface Disease {
  id: string;
  name: string;
  description: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  createdAt: Date;
  updatedAt: Date;
}

// Report entity
export interface Report {
  id: string;
  healthCenterId: string;
  healthCenterName?: string;
  diseaseId: string;
  diseaseName?: string;
  reportDate: Date;
  reportedBy: string;
  submittedByName?: string;
  confirmedCases: number;
  suspectedCases: number;
  deaths: number;
  recovered: number;
  age0to14: number;
  age15to49: number;
  age50plus: number;
  male: number;
  female: number;
  notes?: string;
  status: 'pending' | 'reviewed' | 'approved';
  isApproved?: boolean;
  approvedByName?: string;
  approvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Alert entity
export interface Alert {
  id: string;
  diseaseId: string;
  regionId: string;
  region: string;
  level: AlertLevel;
  title: string;
  description: string;
  status: 'active' | 'acknowledged' | 'resolved';
  resolvedBy?: string;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Medication stock entity
export interface MedicationStock {
  id: string;
  healthCenterId: string;
  healthCenterName?: string;
  medicationName: string;
  quantity: number;
  unit: string;
  minimumThreshold: number;
  expiryDate?: Date;
  lastUpdated: Date;
}

// Alert Forecast entity
export interface AlertForecast {
  diseaseName: string;
  regionName: string;
  alertLevel: string;
  compositeScore: number;
  reproductionNumber: number;
  mortalityRate: number;
  growthRate: number;
  currentCases: number;
  totalDeaths: number;
  totalRecoveries: number;
  predictions: { day: number; predictedCases: number; predictedDeaths: number; }[];
  recommendations: string[];
  modelsUsed: string[];
  seasonalFactor: number;
}

// Authentication context types
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser?: (user: User) => void;
  register?: (userData: Partial<User>) => Promise<void>;
}
