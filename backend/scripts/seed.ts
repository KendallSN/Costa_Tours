/**
 * `npm run seed`
 *
 * Idempotent demo seed for Pura Vida Tours. Safe to run repeatedly:
 * every collection is upserted by a natural unique key, so a second run
 * updates content instead of duplicating documents or double-counting
 * `departure.booked`.
 */
import 'reflect-metadata';

import { hash } from 'bcryptjs';
import mongoose, { Types } from 'mongoose';

import { BookingSchema } from '../src/bookings/schemas/booking.schema';
import type { BookingStatus } from '../src/common/enums';
import { env } from '../src/config/load-env';
import { ReviewSchema } from '../src/reviews/schemas/review.schema';
import { DepartureSchema } from '../src/tours/schemas/departure.schema';
import { TourSchema } from '../src/tours/schemas/tour.schema';
import { UserSchema } from '../src/users/schemas/user.schema';
import { DEMO_PASSWORD, DEMO_TOURS, DEMO_USERS, SEED_REVIEWS } from './seed-data';

// Standalone script: the Nest DI container is not booted, so we register the
// same schemas directly. Names match the collections used by the API.
const UserModel = mongoose.model('User', UserSchema);
const TourModel = mongoose.model('Tour', TourSchema);
const DepartureModel = mongoose.model('Departure', DepartureSchema);
const BookingModel = mongoose.model('Booking', BookingSchema);
const ReviewModel = mongoose.model('Review', ReviewSchema);

const MS_PER_DAY = 24 * 60 * 60 * 1000;

interface BookingPlan {
  code: string;
  tourSlug: string;
  status: BookingStatus;
  guests: number;
}

/**
 * The three required demo bookings plus two "review anchors".
 * A review is unique per booking (see ReviewSchema), so every approved review
 * needs its own completed booking; anchors exist only to host that review.
 */
const BOOKING_PLANS: readonly BookingPlan[] = [
  { code: 'PVT-DEMO01', tourSlug: 'manuel-antonio-playa', status: 'confirmada', guests: 2 },
  { code: 'PVT-DEMO02', tourSlug: 'monteverde-suspension-bridges', status: 'completada', guests: 2 },
  { code: 'PVT-DEMO03', tourSlug: 'tortuguero-canales', status: 'cancelada', guests: 1 },
  { code: 'PVT-DEMO04', tourSlug: 'pacuare-rafting', status: 'completada', guests: 2 },
  { code: 'PVT-DEMO05', tourSlug: 'san-jose-historico', status: 'completada', guests: 2 },
];

interface SeedStats {
  usersCreated: number;
  usersUpdated: number;
  toursCreated: number;
  toursUpdated: number;
  departuresCreated: number;
  departuresUpdated: number;
  bookingsCreated: number;
  bookingsUpdated: number;
  reviewsCreated: number;
  reviewsUpdated: number;
}

function emptyStats(): SeedStats {
  return {
    usersCreated: 0,
    usersUpdated: 0,
    toursCreated: 0,
    toursUpdated: 0,
    departuresCreated: 0,
    departuresUpdated: 0,
    bookingsCreated: 0,
    bookingsUpdated: 0,
    reviewsCreated: 0,
    reviewsUpdated: 0,
  };
}

function track(
  result: { upsertedCount: number; modifiedCount: number },
  createdKey: keyof SeedStats,
  updatedKey: keyof SeedStats,
  stats: SeedStats,
): void {
  if (result.upsertedCount > 0) {
    stats[createdKey] += 1;
  } else {
    stats[updatedKey] += 1;
  }
}

async function main(): Promise<void> {
  const mongoUri = env.MONGODB_URI;
  if (!mongoUri) {
    console.error(
      '✖ Falta MONGODB_URI. Configura la cadena de conexión siguiendo docs/CONFIGURACION_EXTERNA.md antes de ejecutar el seed.',
    );
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  const stats = emptyStats();
  const passwordHash = await hash(DEMO_PASSWORD, 10);

  // Users: upsert by email. `favorites` is intentionally NOT touched so a
  // re-run never wipes what a demo visitor saved.
  for (const user of DEMO_USERS) {
    const result = await UserModel.updateOne(
      { email: user.email },
      {
        $set: { name: user.name, role: user.role, passwordHash, isDemo: true },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, timestamps: false },
    );
    track(result, 'usersCreated', 'usersUpdated', stats);
  }

  const customer = DEMO_USERS.find((user) => user.role === 'customer');
  if (!customer) {
    throw new Error('No hay usuario demo con rol customer en DEMO_USERS.');
  }
  const customerDoc = await UserModel.findOne({ email: customer.email }).exec();
  if (!customerDoc) {
    throw new Error(`No se encontró el usuario demo ${customer.email} tras el upsert.`);
  }

  // Tours: upsert by slug. Content fields are refreshed on every run.
  // `images` is only written on insert: gallery photos are managed by the
  // admin panel (Cloudinary) and a re-seed must not wipe them.
  for (const tour of DEMO_TOURS) {
    const { slug, images, ...content } = tour;
    const result = await TourModel.updateOne(
      { slug },
      { $set: content, $setOnInsert: { createdAt: new Date(), images } },
      { upsert: true, timestamps: false },
    );
    track(result, 'toursCreated', 'toursUpdated', stats);
  }

  // Map slug -> _id so departures/bookings/reviews can reference tours.
  const tourDocs = await TourModel.find({
    slug: { $in: DEMO_TOURS.map((tour) => tour.slug) },
  }).exec();
  const tourIdBySlug = new Map<string, Types.ObjectId>();
  for (const doc of tourDocs) {
    tourIdBySlug.set(doc.slug, doc._id);
  }
  const tourBySlug = new Map(DEMO_TOURS.map((tour) => [tour.slug, tour] as const));

  // Departures: one per tour every 2 days over the next 14 days, starting
  // tomorrow. `date` is UTC midnight and {tourId, date} is the unique key,
  // so the compound index drives the upsert (never a duplicate).
  const now = new Date();
  const baseUtcMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  for (const tour of DEMO_TOURS) {
    const tourId = tourIdBySlug.get(tour.slug);
    if (!tourId) {
      throw new Error(`No se encontró el tour ${tour.slug} tras el upsert.`);
    }
    for (let offset = 1; offset <= 14; offset += 2) {
      const date = new Date(baseUtcMs + offset * MS_PER_DAY);
      const result = await DepartureModel.updateOne(
        { tourId, date },
        {
          $set: { capacity: tour.maxCapacity },
          $setOnInsert: { booked: 0, createdAt: new Date() },
        },
        { upsert: true, timestamps: false },
      );
      track(result, 'departuresCreated', 'departuresUpdated', stats);
    }
  }

  // Bookings: check existence first so `booked` is incremented exactly once,
  // on insert only. Seeded bookings omit `expiresAt` so the TTL monitor
  // (BOOKING_TTL_HOURS) never deletes them.
  for (const plan of BOOKING_PLANS) {
    const tourId = tourIdBySlug.get(plan.tourSlug);
    const tour = tourBySlug.get(plan.tourSlug);
    if (!tourId || !tour) {
      throw new Error(`No se encontró el tour ${plan.tourSlug} para la reserva ${plan.code}.`);
    }
    const departure = await DepartureModel.findOne({ tourId }).sort({ date: 1 }).exec();
    if (!departure) {
      throw new Error(`No hay salidas para el tour ${plan.tourSlug} (reserva ${plan.code}).`);
    }

    const content = {
      userId: customerDoc._id,
      tourId,
      travelers: [{ fullName: customer.name, documentId: '' }],
      guests: plan.guests,
      totalUsd: tour.priceUsd * plan.guests,
      currency: 'USD' as const,
      status: plan.status,
      payment: { simulated: true, last4: '4242', status: 'aprobado' as const },
      contactEmail: customer.email,
      emailSent: plan.status !== 'cancelada',
    };

    const existing = await BookingModel.findOne({ code: plan.code }).exec();
    if (existing) {
      // Refresh mutable content but never the departure reference: `booked`
      // was already incremented on the original departure on first insert.
      await BookingModel.updateOne({ code: plan.code }, { $set: content }, { timestamps: false });
      stats.bookingsUpdated += 1;
    } else {
      await BookingModel.create({ code: plan.code, departureId: departure._id, ...content });
      stats.bookingsCreated += 1;
      if (plan.status !== 'cancelada') {
        await DepartureModel.updateOne({ _id: departure._id }, { $inc: { booked: plan.guests } });
      }
    }
  }

  // Reviews: one per booking (unique index on bookingId), always approved.
  for (const review of SEED_REVIEWS) {
    const tourId = tourIdBySlug.get(review.tourSlug);
    if (!tourId) {
      throw new Error(`No se encontró el tour ${review.tourSlug} para su reseña.`);
    }
    const completed = await BookingModel.findOne({ tourId, status: 'completada' })
      .sort({ createdAt: 1 })
      .exec();
    if (!completed) {
      throw new Error(`No hay reserva completada para el tour ${review.tourSlug}.`);
    }
    const result = await ReviewModel.updateOne(
      { bookingId: completed._id },
      {
        $set: {
          tourId,
          userId: customerDoc._id,
          rating: review.rating,
          comment: review.comment,
          status: 'aprobada',
        },
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, timestamps: false },
    );
    track(result, 'reviewsCreated', 'reviewsUpdated', stats);
  }

  // Recomputed here on purpose: the public catalog must show realistic
  // star ratings, which only exist after approved reviews. This is the single
  // aggregation in the script and it runs after reviews are upserted.
  const ratingGroups = await ReviewModel.aggregate<{
    _id: Types.ObjectId;
    avg: number;
    count: number;
  }>([
    { $match: { status: 'aprobada' } },
    { $group: { _id: '$tourId', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  await TourModel.updateMany(
    { slug: { $in: DEMO_TOURS.map((tour) => tour.slug) } },
    { $set: { rating: { avg: 0, count: 0 } } },
    { timestamps: false },
  );
  for (const group of ratingGroups) {
    const avg = Math.round(group.avg * 100) / 100;
    await TourModel.updateOne(
      { _id: group._id },
      { $set: { rating: { avg, count: group.count } } },
      { timestamps: false },
    );
  }

  console.log('');
  console.log('✔ Seed de Pura Vida Tours completado.');
  console.log(
    `  Usuarios:    ${stats.usersCreated} creados, ${stats.usersUpdated} actualizados`,
  );
  console.log(`  Tours:       ${stats.toursCreated} creados, ${stats.toursUpdated} actualizados`);
  console.log(
    `  Salidas:     ${stats.departuresCreated} creadas, ${stats.departuresUpdated} actualizadas`,
  );
  console.log(
    `  Reservas:    ${stats.bookingsCreated} creadas, ${stats.bookingsUpdated} actualizadas`,
  );
  console.log(
    `  Reseñas:     ${stats.reviewsCreated} creadas, ${stats.reviewsUpdated} actualizadas`,
  );
  console.log(`  Contraseña demo: ${DEMO_PASSWORD}`);

  process.exitCode = 0;
}

main()
  .catch((error: unknown) => {
    console.error('✖ El seed falló:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
