export const MAX_FOTOS = 3
const LADO = 1000
/** Achica y comprime la foto antes de guardarla. */
export async function comprimirFoto(archivo) {
  if (!/^image\/(png|jpeg|webp)$/.test(archivo.type)) throw new Error('Subí las fotos en JPG, PNG o WEBP.')
  if (archivo.size > 20 * 1024 * 1024) throw new Error('Esa foto pesa más de 20 MB. Subí una más liviana.')
  let img
  try { img = await createImageBitmap(archivo) } catch { throw new Error('No se pudo abrir esa foto. Probá con otra.') }
  const k = Math.min(1, LADO / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
  const x = c.getContext('2d')
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height)
  x.drawImage(img, 0, 0, c.width, c.height)
  return { nombre: archivo.name, src: c.toDataURL('image/jpeg', 0.72) }
}
