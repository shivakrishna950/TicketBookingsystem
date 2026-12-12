import { z } from 'zod';
import { ValidationError } from '../../errors/AppError';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

/** Supported picture types and the leading bytes ("magic numbers") every such file starts with. */
const SIGNATURES: Record<string, (bytes: Buffer) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  'image/png': (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  'image/webp': (b) => b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
};

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

/** Body of PUT /api/events/:id/image: the picture as a base64 data URL. */
export const uploadImageSchema = z.object({
  image: z
    .string({ error: 'image is required' })
    .regex(DATA_URL, 'image must be a JPEG, PNG or WebP data URL (data:image/...;base64,...)'),
});

export interface DecodedImage {
  type: string;
  data: Buffer;
}

/**
 * Decodes a validated data URL and checks size and file signature, so a file that only
 * claims to be an image (e.g. a renamed script) is rejected.
 */
export function decodeImage(dataUrl: string): DecodedImage {
  const match = DATA_URL.exec(dataUrl);
  if (!match) throw new ValidationError('image must be a JPEG, PNG or WebP data URL');
  const [, type, base64] = match;
  const data = Buffer.from(base64, 'base64');

  if (data.length > MAX_IMAGE_BYTES) throw new ValidationError('Image must be 2 MB or smaller');
  if (!SIGNATURES[type](data)) throw new ValidationError('The file is not a valid JPEG, PNG or WebP image');
  return { type, data };
}
