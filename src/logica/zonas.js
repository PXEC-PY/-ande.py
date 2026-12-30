// Puntos de referencia aproximados. Asunción lleva varios porque es grande.
export const PUNTOS = [
  ['Asunción', -25.2822, -57.6351], ['Asunción', -25.295, -57.578], ['Asunción', -25.25, -57.575], ['Asunción', -25.315, -57.615],
  ['Lambaré', -25.3468, -57.6065], ['Fernando de la Mora', -25.324, -57.556], ['Luque', -25.27, -57.4872],
  ['San Lorenzo', -25.34, -57.509], ['Mariano Roque Alonso', -25.207, -57.532], ['Villa Elisa', -25.3676, -57.5927],
  ['Ñemby', -25.3949, -57.5357], ['San Antonio', -25.422, -57.547], ['Capiatá', -25.3552, -57.4455],
  ['Limpio', -25.1661, -57.4856], ['Areguá', -25.3125, -57.3847], ['Itauguá', -25.3926, -57.3542],
]
export const CIUDADES = [...new Set(PUNTOS.map((p) => p[0]))]
export const FUERA = 'Otra ciudad'
const KM_MAX = 8

export function distanciaKm(a, b) {
  const r = Math.PI / 180
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

/** Ciudad más cercana al punto. Es una sugerencia: el cliente la puede corregir. */
export function sugerirCiudad(punto) {
  let mejor = null
  for (const [nombre, lat, lng] of PUNTOS) {
    const km = distanciaKm(punto, { lat, lng })
    if (!mejor || km < mejor.km) mejor = { nombre, km }
  }
  return mejor.km <= KM_MAX ? mejor.nombre : FUERA
}
export const centroDe = (ciudad) => {
  const p = PUNTOS.find((x) => x[0] === ciudad)
  return p && { lat: p[1], lng: p[2] }
}
