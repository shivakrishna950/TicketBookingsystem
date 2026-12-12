/** Client-side handling of event pictures before upload. */

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** Largest file we accept from the user's device (it is resized before upload). */
export const MAX_SOURCE_BYTES = 10 * 1024 * 1024
/** The API accepts up to 2 MB; stay safely below it. */
const MAX_UPLOAD_BYTES = 1.8 * 1024 * 1024
const MAX_DIMENSION = 1600

/** Returns why a file cannot be used, or null when it is fine. */
export function validateImageFile(file: File): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP image'
  if (file.size > MAX_SOURCE_BYTES) return 'Choose an image smaller than 10 MB'
  return null
}

const dataUrlBytes = (dataUrl: string) => Math.ceil((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75)

/**
 * Scales a picture down to at most 1600 px on its longest side and encodes it as JPEG,
 * lowering quality until it fits the upload limit. Phone photos of 5-10 MB become ~200-400 KB.
 */
export async function prepareImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser cannot process images')
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  for (const quality of [0.85, 0.75, 0.6, 0.45]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality)
    if (dataUrlBytes(dataUrl) <= MAX_UPLOAD_BYTES) return dataUrl
  }
  throw new Error('This picture is too detailed to upload. Try a smaller one.')
}
