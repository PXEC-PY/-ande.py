import { distanciaKm } from './zonas.js'

/** ¿Entra acostada en el auto? Se compara lado largo con largo y lado corto con ancho. Medidas en cm. */
export function entraEnAuto(pz, l) {
  const [corto, largo] = [pz.ancho, pz.alto].sort((a, b) => a - b), [c, g] = [l.autoAncho, l.autoLargo].sort((a, b) => a - b)
  return corto <= c && largo <= g
}

/** Costo aproximado. km = distancia de ida por calle.
 *  Como es alquiler hay dos viajes, entregar y retirar, y cada uno es ida y vuelta. */
export function costoEnvio(km, vehiculo, l) {
  const camion = vehiculo === 'camion'
  const kmTotal = km * 2 * l.viajes
  const litros = (kmTotal / l.kmPorLitro) * (camion ? l.vecesCamion : 1)
  const combustible = litros * l.precioLitro
  const alquiler = camion ? l.alquilerCamion * l.viajes : 0
  return { kmTotal, litros, combustible, alquiler, manoObra: l.manoObra, total: Math.ceil((combustible + alquiler + l.manoObra) / 1000) * 1000 }
}

/** Distancia por calle. Si el servicio de rutas no responde, estima desde la línea recta. */
export async function medirRuta(a, b, señal) {
  try {
    const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`, { signal: señal })
    const ruta = (await r.json()).routes[0]
    return { km: ruta.distance / 1000, minutos: ruta.duration / 60, linea: ruta.geometry.coordinates.map(([x, y]) => [y, x]), porCalle: true }
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return { km: distanciaKm(a, b) * 1.35, minutos: null, linea: [[a.lat, a.lng], [b.lat, b.lng]], porCalle: false }
  }
}
