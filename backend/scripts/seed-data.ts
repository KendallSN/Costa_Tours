/**
 * Static demo fixture data for `scripts/seed.ts`.
 *
 * This file has NO side effects: it only exports plain constants so the seam
 * can be imported by tests or tooling without touching a database.
 */
import type { Difficulty, TourCategory } from '../src/common/enums';

export const DEMO_PASSWORD = 'Demo1234!';

export interface DemoUserSeed {
  name: string;
  email: string;
  role: 'admin' | 'customer';
  isDemo: true;
}

export interface TourItineraryItemSeed {
  time: string;
  title: string;
  description: string;
}

export interface TourMeetingPointSeed {
  lat: number;
  lng: number;
  address: string;
}

export interface TourSeed {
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
  itinerary: TourItineraryItemSeed[];
  includes: string[];
  excludes: string[];
  meetingPoint: TourMeetingPointSeed;
  rating: { avg: number; count: number };
  isActive: true;
}

export interface ReviewSeed {
  tourSlug: string;
  rating: number;
  comment: string;
}

export const DEMO_USERS: readonly DemoUserSeed[] = [
  { name: 'Ana Admin', email: 'admin@puravida.demo', role: 'admin', isDemo: true },
  { name: 'Tomás Turista', email: 'turista@puravida.demo', role: 'customer', isDemo: true },
];

/**
 * Eight tours covering every category (two each) and every difficulty.
 * Slugs are ASCII and accent-free because they are public URL segments.
 */
export const DEMO_TOURS: readonly TourSeed[] = [
  {
    slug: 'monteverde-suspension-bridges',
    title: 'Puentes Colgantes de Monteverde',
    summary: 'Caminata guiada por los puentes colgantes del bosque nuboso de Monteverde.',
    description:
      'Recorre los senderos suspendidos del Bosque Nuboso de Monteverde, uno de los ecosistemas más ricos de Costa Rica. Un guía naturalista te acompaña entre puentes colgantes, helechos gigantes y aves como el quetzal. La caminata combina naturaleza, historia local y vistas panorámicas de la cordillera de Tilarán. Es ideal para quienes buscan una experiencia tranquila y fotográfica.',
    category: 'naturaleza',
    difficulty: 'facil',
    durationHours: 4,
    priceUsd: 65,
    maxCapacity: 16,
    images: [
      '/images/placeholders/tour-01.jpg',
      '/images/placeholders/tour-01-gallery-1.jpg',
      '/images/placeholders/tour-01-gallery-2.jpg',
    ],
    itinerary: [
      { time: '07:00', title: 'Recepción en Santa Elena', description: 'Encuentro con el guía y breve charla de seguridad.' },
      { time: '08:00', title: 'Puentes colgantes', description: 'Recorrido por los puentes suspendidos sobre el dosel del bosque.' },
      { time: '10:30', title: 'Mirador y café', description: 'Pausa con café de altura y vistas a la cordillera de Tilarán.' },
      { time: '12:00', title: 'Regreso', description: 'Retorno al punto de encuentro en Santa Elena.' },
    ],
    includes: ['Guía naturalista certificado', 'Entrada al bosque nuboso', 'Snack y café', 'Transporte desde Santa Elena'],
    excludes: ['Almuerzo', 'Bebidas adicionales', 'Propinas'],
    meetingPoint: { lat: 10.3009, lng: -84.825, address: 'Reserva Bosque Nuboso de Monteverde, Santa Elena, Puntarenas' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'manuel-antonio-playa',
    title: 'Manuel Antonio: Playa y Vida Silvestre',
    summary: 'Día de playa y avistamiento de fauna en el Parque Nacional Manuel Antonio.',
    description:
      'Disfruta de las playas de arena blanca y el bosque tropical del Parque Nacional Manuel Antonio. El recorrido incluye avistamiento de monos, perezosos y aves guiado por un experto en vida silvestre. Después de la caminata tendrás tiempo libre para nadar en el Pacífico. Es la combinación perfecta de naturaleza y descanso junto al mar.',
    category: 'playa',
    difficulty: 'facil',
    durationHours: 5,
    priceUsd: 55,
    maxCapacity: 20,
    images: [
      '/images/placeholders/tour-02.jpg',
      '/images/placeholders/tour-02-gallery-1.jpg',
      '/images/placeholders/tour-02-gallery-2.jpg',
    ],
    itinerary: [
      { time: '07:30', title: 'Entrada al parque', description: 'Registro en la entrada principal de Manuel Antonio.' },
      { time: '08:00', title: 'Sendero y fauna', description: 'Caminata con telescopio para observar monos y perezosos.' },
      { time: '10:30', title: 'Playa Manuel Antonio', description: 'Tiempo libre para nadar y descansar en la arena blanca.' },
      { time: '12:30', title: 'Regreso a Quepos', description: 'Traslado de vuelta al punto de encuentro.' },
    ],
    includes: ['Guía de vida silvestre', 'Entrada al parque', 'Telescopio de observación', 'Transporte desde Quepos'],
    excludes: ['Almuerzo', 'Equipo de snorkel', 'Propinas'],
    meetingPoint: { lat: 9.392, lng: -84.157, address: 'Parque Nacional Manuel Antonio, Quepos, Puntarenas' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'tortuguero-canales',
    title: 'Canales de Tortuguero en Lancha',
    summary: 'Navegación por los canales de Tortuguero y su exuberante selva tropical.',
    description:
      'Explora en lancha la red de canales naturales que atraviesan la selva de Tortuguero. El recorrido permite observar caimanes, garzas, monos y una gran variedad de aves tropicales. Un guía local cuenta la historia de las comunidades que viven del turismo sostenible. La experiencia termina con una parada en la playa donde anidan las tortugas marinas.',
    category: 'naturaleza',
    difficulty: 'moderado',
    durationHours: 6,
    priceUsd: 85,
    maxCapacity: 14,
    images: [
      '/images/placeholders/tour-03.jpg',
      '/images/placeholders/tour-03-gallery-1.jpg',
      '/images/placeholders/tour-03-gallery-2.jpg',
    ],
    itinerary: [
      { time: '06:30', title: 'Salida en lancha', description: 'Embarque en el muelle de Tortuguero con chalecos salvavidas.' },
      { time: '08:30', title: 'Canales y fauna', description: 'Navegación lenta para observar caimanes, garzas y monos.' },
      { time: '11:00', title: 'Playa de anidación', description: 'Caminata por la playa y charla sobre las tortugas marinas.' },
      { time: '12:30', title: 'Regreso al muelle', description: 'Retorno navegando por el canal principal.' },
    ],
    includes: ['Guía local bilingüe', 'Lancha y chaleco salvavidas', 'Desayuno típico', 'Entrada al parque'],
    excludes: ['Almuerzo', 'Repelente de insectos', 'Propinas'],
    meetingPoint: { lat: 10.542, lng: -83.502, address: 'Muelle de Tortuguero, Limón' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'rincon-de-la-vieja',
    title: 'Volcán Rincón de la Vieja y Aguas Termales',
    summary: 'Aventura entre cráteres, fumarolas y aguas termales en Guanacaste.',
    description:
      'Camina por los senderos del Parque Nacional Rincón de la Vieja hasta las fumarolas y el cráter activo. El recorrido combina bosque seco, cataratas y lodo volcánico con una parada en aguas termales naturales. Un guía certificado explica la geología y la biodiversidad del lugar. Es una jornada intensa pero accesible para viajeros con buena condición física.',
    category: 'aventura',
    difficulty: 'moderado',
    durationHours: 8,
    priceUsd: 95,
    maxCapacity: 12,
    images: [
      '/images/placeholders/tour-04.jpg',
      '/images/placeholders/tour-04-gallery-1.jpg',
      '/images/placeholders/tour-04-gallery-2.jpg',
    ],
    itinerary: [
      { time: '07:00', title: 'Salida de Liberia', description: 'Traslado en vehículo 4x4 hacia la entrada del parque.' },
      { time: '08:30', title: 'Sendero a las fumarolas', description: 'Caminata entre vapores y lodo volcánico.' },
      { time: '11:30', title: 'Catarata La Cangreja', description: 'Pausa para fotos junto a la caída de agua.' },
      { time: '13:30', title: 'Aguas termales', description: 'Relajación en pozas termales naturales antes del regreso.' },
    ],
    includes: ['Guía certificado', 'Transporte 4x4', 'Entrada al parque', 'Almuerzo típico'],
    excludes: ['Bebidas adicionales', 'Traje de baño', 'Propinas'],
    meetingPoint: { lat: 10.775, lng: -85.348, address: 'Parque Nacional Rincón de la Vieja, Liberia, Guanacaste' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'pacuare-rafting',
    title: 'Rafting en el Río Pacuare',
    summary: 'Descenso de rápidos clase III-IV en uno de los ríos más bellos del mundo.',
    description:
      'Vive la adrenalina de los rápidos clase III y IV del Río Pacuare, rodeado de selva y cañones. Guías certificados en rescate te acompañan en balsa durante todo el descenso con instrucciones claras. El recorrido incluye paradas para nadar y un almuerzo en la orilla del río. Es una experiencia desafiante que combina deporte, naturaleza y seguridad.',
    category: 'aventura',
    difficulty: 'desafiante',
    durationHours: 6,
    priceUsd: 120,
    maxCapacity: 10,
    images: [
      '/images/placeholders/tour-05.jpg',
      '/images/placeholders/tour-05-gallery-1.jpg',
      '/images/placeholders/tour-05-gallery-2.jpg',
    ],
    itinerary: [
      { time: '07:00', title: 'Briefing de seguridad', description: 'Instrucciones de remada y entrega de equipo en Siquirres.' },
      { time: '08:30', title: 'Primer tramo de rápidos', description: 'Descenso por los rápidos clase III rodeados de selva.' },
      { time: '11:00', title: 'Pausa en la orilla', description: 'Nado en agua dulce y almuerzo junto al río.' },
      { time: '13:00', title: 'Rápidos finales', description: 'Tramo final clase IV y llegada al punto de salida.' },
    ],
    includes: ['Guías certificados en rescate', 'Equipo completo de rafting', 'Almuerzo en la orilla', 'Transporte desde Siquirres'],
    excludes: ['Fotos y video del descenso', 'Calzado acuático', 'Propinas'],
    meetingPoint: { lat: 10.1042, lng: -83.5286, address: 'Río Pacuare, Siquirres, Limón' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'isla-tortuga',
    title: 'Isla Tortuga en Catamarán',
    summary: 'Navegación en catamarán a Isla Tortuga con snorkel y playa.',
    description:
      'Navega en catamarán por el Golfo de Nicoya hasta las aguas turquesa de Isla Tortuga. El día incluye snorkel en arrecifes cercanos, tiempo libre en la playa y un almuerzo a bordo. La tripulación comparte datos sobre la fauna marina y la historia de las islas. Es un plan relajado para disfrutar del Pacífico con toda la familia.',
    category: 'playa',
    difficulty: 'moderado',
    durationHours: 8,
    priceUsd: 110,
    maxCapacity: 18,
    images: [
      '/images/placeholders/tour-06.jpg',
      '/images/placeholders/tour-06-gallery-1.jpg',
      '/images/placeholders/tour-06-gallery-2.jpg',
    ],
    itinerary: [
      { time: '08:00', title: 'Embarque en Puntarenas', description: 'Recepción en el muelle y abordaje del catamarán.' },
      { time: '09:30', title: 'Snorkel en el arrecife', description: 'Parada para nadar y observar peces tropicales.' },
      { time: '11:30', title: 'Playa en Isla Tortuga', description: 'Tiempo libre en la arena y el agua turquesa.' },
      { time: '14:00', title: 'Regreso a Puntarenas', description: 'Navegación de vuelta con música y fruta fresca.' },
    ],
    includes: ['Capitán y tripulación', 'Equipo de snorkel', 'Almuerzo a bordo', 'Fruta y bebidas no alcohólicas'],
    excludes: ['Bebidas alcohólicas', 'Toallas', 'Propinas'],
    meetingPoint: { lat: 9.7717, lng: -84.9, address: 'Muelle de Puntarenas hacia Isla Tortuga, Puntarenas' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'sarapiqui-cacao',
    title: 'Ruta del Cacao en Sarapiquí',
    summary: 'Tour cultural por fincas de cacao y tradiciones campesinas de Sarapiquí.',
    description:
      'Conoce el proceso artesanal del chocolate en una finca familiar de Sarapiquí. El recorrido incluye la cosecha del cacao, el secado y la degustación guiada de chocolate recién hecho. Un anfitrión local comparte historias de la vida rural y de la conservación del bosque lluvioso. Es una experiencia cultural perfecta para quienes buscan conectar con las comunidades.',
    category: 'cultura',
    difficulty: 'facil',
    durationHours: 4,
    priceUsd: 45,
    maxCapacity: 20,
    images: [
      '/images/placeholders/tour-07.jpg',
      '/images/placeholders/tour-07-gallery-1.jpg',
      '/images/placeholders/tour-07-gallery-2.jpg',
    ],
    itinerary: [
      { time: '09:00', title: 'Bienvenida en la finca', description: 'Recibimiento con bebida de cacao y explicación del tour.' },
      { time: '09:30', title: 'Cosecha y secado', description: 'Recorrido por el cacaotal y demostración del secado.' },
      { time: '11:00', title: 'Taller de chocolate', description: 'Preparación artesanal y degustación de chocolate.' },
      { time: '12:00', title: 'Almuerzo campesino', description: 'Comida típica costarricense en la finca.' },
    ],
    includes: ['Guía local', 'Degustación de chocolate', 'Almuerzo campesino', 'Entrada a la finca'],
    excludes: ['Transporte hasta la finca', 'Productos para llevar', 'Propinas'],
    meetingPoint: { lat: 10.452, lng: -84.015, address: 'Finca de cacao, Sarapiquí, Heredia' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
  {
    slug: 'san-jose-historico',
    title: 'San José Histórico a Pie',
    summary: 'Caminata guiada por los edificios y plazas históricas del centro de San José.',
    description:
      'Descubre la historia de Costa Rica caminando por el casco antiguo de San José. El recorrido visita el Teatro Nacional, la Catedral Metropolitana y el Mercado Central con un guía historiador. Escucharás anécdotas sobre la independencia, la arquitectura y la vida cotidiana de la capital. Es un tour corto y accesible para conocer la ciudad a fondo.',
    category: 'cultura',
    difficulty: 'moderado',
    durationHours: 3,
    priceUsd: 35,
    maxCapacity: 25,
    images: [
      '/images/placeholders/tour-08.jpg',
      '/images/placeholders/tour-08-gallery-1.jpg',
      '/images/placeholders/tour-08-gallery-2.jpg',
    ],
    itinerary: [
      { time: '09:00', title: 'Teatro Nacional', description: 'Visita a la fachada y al vestíbulo del teatro.' },
      { time: '10:00', title: 'Plaza de la Cultura', description: 'Recorrido por los edificios civiles y su historia.' },
      { time: '10:45', title: 'Catedral Metropolitana', description: 'Parada para conocer la arquitectura religiosa.' },
      { time: '11:30', title: 'Mercado Central', description: 'Cierre con degustación de café y productos locales.' },
    ],
    includes: ['Guía historiador', 'Entrada al Teatro Nacional', 'Degustación de café', 'Mapa del centro histórico'],
    excludes: ['Transporte al centro', 'Compras en el mercado', 'Propinas'],
    meetingPoint: { lat: 9.933, lng: -84.079, address: 'Teatro Nacional, San José centro' },
    rating: { avg: 0, count: 0 },
    isActive: true,
  },
];

export const SEED_REVIEWS: readonly ReviewSeed[] = [
  {
    tourSlug: 'monteverde-suspension-bridges',
    rating: 5,
    comment: 'Una experiencia mágica entre la neblina; el guía conocía cada rincón del bosque.',
  },
  {
    tourSlug: 'pacuare-rafting',
    rating: 5,
    comment: 'Los rápidos del Pacuare son adrenalina pura y el equipo de seguridad fue impecable.',
  },
  {
    tourSlug: 'san-jose-historico',
    rating: 4,
    comment: 'Recorrido muy completo por el centro de San José; aprendí mucho sobre la historia del país.',
  },
];
