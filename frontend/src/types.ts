export type TourCategory = 'aventura' | 'playa' | 'naturaleza' | 'cultura';
export type Difficulty = 'facil' | 'moderado' | 'desafiante';

export interface ItineraryItem {
  time: string;
  title: string;
  description: string;
}

export interface Tour {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  category: TourCategory;
  difficulty: Difficulty;
  durationHours: number;
  priceUsd: number;
  maxCapacity: number;
  images: string[];
  imagePublicIds?: string[];
  itinerary: ItineraryItem[];
  includes: string[];
  excludes: string[];
  meetingPoint: { lat: number; lng: number; address: string };
  rating: { avg: number; count: number };
  isActive: boolean;
}

export interface Departure {
  id: string;
  date: string;
  capacity: number;
  booked: number;
  available: number;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  favorites: string[];
}

export interface AuthResult {
  user: PublicUser;
  accessToken: string;
  refreshToken: string;
}

export interface Booking {
  id: string;
  code: string;
  status: 'pendiente' | 'confirmada' | 'completada' | 'cancelada';
  guests: number;
  totalUsd: number;
  currency: string;
  contactEmail: string;
  payment: { simulated: boolean; last4: string; status: string };
  travelers: { fullName: string; documentId: string }[];
  createdAt: string;
  expiresAt?: string;
  tour: { id: string; title: string; slug: string; images: string[] } | null;
  departure: { id: string; date: string; capacity: number; booked: number } | null;
}

export interface PaginatedTours {
  items: Tour[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const CATEGORY_LABELS: Record<TourCategory, string> = {
  aventura: 'Aventura',
  playa: 'Playa',
  naturaleza: 'Naturaleza',
  cultura: 'Cultura',
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  facil: 'Fácil',
  moderado: 'Moderado',
  desafiante: 'Desafiante',
};

export const CATEGORY_EMOJI: Record<TourCategory, string> = {
  aventura: '🌊',
  playa: '🏖️',
  naturaleza: '🌿',
  cultura: '🏛️',
};

export const CATEGORY_GRADIENT: Record<TourCategory, string> = {
  aventura: 'linear-gradient(135deg, #0B6B4B 0%, #14B8A6 100%)',
  playa: 'linear-gradient(135deg, #0E7490 0%, #EAB308 100%)',
  naturaleza: 'linear-gradient(135deg, #14532D 0%, #84CC16 100%)',
  cultura: 'linear-gradient(135deg, #4D7C0F 0%, #F59E0B 100%)',
};
