const LADO = 480
/** Achica el logo y arma una silueta para poder pintarlo de un solo color, como tiza. */
export async function procesarLogo(archivo) {
  if (!/^image\/(png|jpeg|webp)$/.test(archivo.type)) throw new Error('Subí el logo en PNG, JPG o WEBP.')
  if (archivo.size > 10 * 1024 * 1024) throw new Error('El logo pesa más de 10 MB. Subí uno más liviano.')
  let img
  try { img = await createImageBitmap(archivo) } catch { throw new Error('No se pudo abrir esa imagen. Probá con otra.') }
  const k = Math.min(1, LADO / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k))
  const x = c.getContext('2d', { willReadFrequently: true })
  x.drawImage(img, 0, 0, c.width, c.height)
  const d = x.getImageData(0, 0, c.width, c.height), px = d.data
  let transparentes = 0
  for (let i = 3; i < px.length; i += 4) if (px[i] < 200) transparentes++
  if (transparentes < (px.length / 4) * 0.02) {
    // Sin fondo transparente: se toma el color de la esquina como fondo y se lo saca
    const [r, g, b] = px
    const dist = (i) => Math.hypot(px[i] - r, px[i + 1] - g, px[i + 2] - b)
    let max = 1
    for (let i = 0; i < px.length; i += 4) max = Math.max(max, dist(i))
    for (let i = 0; i < px.length; i += 4) px[i + 3] = Math.max(0, Math.min(255, (dist(i) / max - 0.12) * 400))
  }
  // Recorte al dibujo: muchos logos vienen con mucho margen y quedarían diminutos
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1
  for (let i = 3, n = 0; i < px.length; i += 4, n++) if (px[i] > 40) {
    const cx = n % c.width, cy = (n / c.width) | 0
    x0 = Math.min(x0, cx); x1 = Math.max(x1, cx); y0 = Math.min(y0, cy); y1 = Math.max(y1, cy)
  }
  if (x1 < 0) throw new Error('La imagen parece vacía. Probá con otra.')
  for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = 255
  const s = document.createElement('canvas')
  s.width = x1 - x0 + 1; s.height = y1 - y0 + 1
  s.getContext('2d').putImageData(d, -x0, -y0)
  const o = document.createElement('canvas')
  o.width = s.width; o.height = s.height
  o.getContext('2d').drawImage(c, -x0, -y0)
  return { nombre: archivo.name, original: o.toDataURL('image/webp', 0.85), silueta: s.toDataURL('image/webp', 0.85), proporcion: s.width / s.height }
}
