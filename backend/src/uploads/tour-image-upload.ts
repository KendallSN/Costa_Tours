import { memoryStorage } from 'multer';

/** 8 MB is enough for a phone photo and small enough to keep uploads snappy. */
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/**
 * Tour images go straight to Cloudinary, so the file never touches the disk:
 * memory storage plus an image-only filter is the whole input pipeline.
 * Consumed by `FileInterceptor('file', tourImageMulterOptions)`.
 */
export const tourImageMulterOptions = {
  storage: memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
  fileFilter: (
    _request: unknown,
    file: { mimetype: string },
    callback: (error: Error | null, acceptFile: boolean) => void,
  ): void => {
    if (!file.mimetype.startsWith('image/')) {
      callback(new Error('Solo se aceptan archivos de imagen (JPG, PNG, WebP).'), false);
      return;
    }
    callback(null, true);
  },
};
