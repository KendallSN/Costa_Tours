import type { TourCategory } from '@/types';

/**
 * Destination photos shipped in `frontend/public`. They are served from the
 * site root, so the same paths work in dev and in the production build.
 */
export const DESTINATION_IMAGES = {
  bayAerial: '/playa_costarica_1.jpg',
  surfAerial: '/playa_costarica_2.jpg',
  cloudBridge: '/playa_costarica_3.jpg',
  goldenBeach: '/playa_costarica_4.jpg',
  palmCoast: '/playa_costarica_5.jpg',
  coveIsland: '/playa_costarica_6.jpg',
} as const;

/** One representative photo per catalog category. */
export const CATEGORY_IMAGE: Record<TourCategory, string> = {
  aventura: DESTINATION_IMAGES.surfAerial,
  playa: DESTINATION_IMAGES.goldenBeach,
  naturaleza: DESTINATION_IMAGES.cloudBridge,
  cultura: DESTINATION_IMAGES.coveIsland,
};

/**
 * Translucent green wash laid over a photo. Photos stay visible, while white
 * text keeps enough contrast at the bottom of the frame.
 */
export const PHOTO_OVERLAY =
  'linear-gradient(180deg, rgba(4, 42, 30, 0.02) 0%, rgba(4, 42, 30, 0.55) 60%, rgba(4, 42, 30, 0.88) 100%)';

/** Hero wash: dense jungle green where the copy sits, warm sun on the image. */
export const HERO_OVERLAY =
  'linear-gradient(100deg, rgba(5, 43, 30, 0.94) 0%, rgba(8, 68, 47, 0.72) 48%, rgba(234, 179, 8, 0.22) 100%)';

/** Detail header wash: keeps the photo readable behind the title block. */
export const DETAIL_OVERLAY =
  'linear-gradient(180deg, rgba(4, 42, 30, 0.05) 0%, rgba(4, 42, 30, 0.82) 100%)';

/** Login panel wash, matching the hero's green-to-sun transition. */
export const PANEL_OVERLAY =
  'linear-gradient(155deg, rgba(6, 46, 33, 0.93) 0%, rgba(11, 107, 75, 0.76) 55%, rgba(234, 179, 8, 0.32) 100%)';

/** Inline style for a photo background covered by a translucent overlay. */
export function photoBackground(
  image: string,
  overlay: string = PHOTO_OVERLAY,
): Record<string, string> {
  return {
    backgroundImage: `${overlay}, url('${image}')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };
}
