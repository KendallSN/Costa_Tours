import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { env } from '../config/load-env';

export interface UploadedImage {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
}

/** All tour photos live under this folder so they are easy to audit/clean. */
export const TOUR_IMAGE_FOLDER = 'pura-vida/tours';

/**
 * Thin wrapper over the Cloudinary SDK.
 *
 * Credentials are read lazily: the demo must boot without them, and only an
 * admin image upload should fail (with an actionable message) when they are
 * missing.
 */
@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);
  private configured = false;

  async uploadTourImage(file: Express.Multer.File): Promise<UploadedImage> {
    this.ensureConfigured();

    if (!file?.buffer?.length) {
      throw new BadRequestException('El archivo de imagen está vacío.');
    }

    const result = await this.upload(file.buffer);

    this.logger.log(`Imagen de tour subida a Cloudinary: ${result.public_id}`);
    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
    };
  }

  async destroyImage(publicId: string): Promise<void> {
    this.ensureConfigured();

    try {
      await cloudinary.uploader.destroy(publicId, { invalidate: true });
      this.logger.log(`Imagen eliminada de Cloudinary: ${publicId}`);
    } catch (error) {
      // A missing remote asset must not block removing it from the tour.
      this.logger.warn(
        `No se pudo eliminar ${publicId} de Cloudinary: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  private ensureConfigured(): void {
    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = env;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new ServiceUnavailableException(
        'Cloudinary no está configurado. Define CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en el .env del backend.',
      );
    }

    if (!this.configured) {
      cloudinary.config({
        cloud_name: CLOUDINARY_CLOUD_NAME,
        api_key: CLOUDINARY_API_KEY,
        api_secret: CLOUDINARY_API_SECRET,
        secure: true,
      });
      this.configured = true;
    }
  }

  private upload(buffer: Buffer): Promise<UploadApiResponse> {
    return new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: TOUR_IMAGE_FOLDER,
          resource_type: 'image',
          // Cap the long edge: keeps the demo light without cropping the photo.
          transformation: [{ width: 1600, height: 1000, crop: 'limit' }],
          fetch_format: 'auto',
          quality: 'auto',
        },
        (error, response) => {
          if (error || !response) {
            reject(
              new BadGatewayException(
                `No se pudo subir la imagen a Cloudinary: ${
                  error instanceof Error ? error.message : 'respuesta vacía'
                }`,
              ),
            );
            return;
          }
          resolve(response);
        },
      );

      stream.end(buffer);
    });
  }
}
