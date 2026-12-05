/**
 * Shared enums. Kept in one place so the Mongoose schemas, DTOs, the seed and the
 * SPA all speak the same vocabulary (and the same Spanish labels users see).
 */

export const TOUR_CATEGORIES = ['aventura', 'playa', 'naturaleza', 'cultura'] as const;
export type TourCategory = (typeof TOUR_CATEGORIES)[number];

export const DIFFICULTIES = ['facil', 'moderado', 'desafiante'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const BOOKING_STATUSES = ['pendiente', 'confirmada', 'completada', 'cancelada'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const PAYMENT_STATUSES = ['pendiente', 'aprobado', 'rechazado'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const REVIEW_STATUSES = ['pendiente', 'aprobada', 'oculta'] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const USER_ROLES = ['admin', 'customer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const CURRENCIES = ['USD', 'CRC'] as const;
export type Currency = (typeof CURRENCIES)[number];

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
