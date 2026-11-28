/**
 * Compresses and resizes raster images in the browser before uploading to the server.
 * Keeps SVGs, GIFs, and already-compact images untouched.
 */
export async function compressImageForWeb(
  file: File,
  maxDimension = 2000,
  quality = 0.85
): Promise<File> {
  if (
    !file.type.startsWith('image/') ||
    file.type === 'image/svg+xml' ||
    file.type === 'image/gif'
  ) {
    return file
  }

  const objectUrl = URL.createObjectURL(file)

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('Failed to load image for compression'))
      image.src = objectUrl
    })

    const { naturalWidth: w, naturalHeight: h } = img
    const needsResize = w > maxDimension || h > maxDimension
    const isAlreadySmall = file.size <= 350 * 1024

    if (!needsResize && isAlreadySmall) {
      return file
    }

    const scale = needsResize ? maxDimension / Math.max(w, h) : 1
    const targetW = Math.round(w * scale)
    const targetH = Math.round(h * scale)

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH

    const ctx = canvas.getContext('2d')
    if (!ctx) return file

    ctx.drawImage(img, 0, 0, targetW, targetH)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', quality)
    )

    if (!blob) return file

    // Keep original if compressed output ended up larger without resizing
    if (!needsResize && blob.size >= file.size) {
      return file
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '')
    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    })
  } catch {
    return file
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

