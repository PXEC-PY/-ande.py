import { EXTRAS, FLORES, GLOBOS, LUGAR_GLOBOS, TEMPORADAS, medida, pizarraPorId } from '../datos/catalogo.js'

/** Única cuenta del presupuesto. En la etapa 2 se repite en PHP: el servidor no confía en el navegador.
 *  El envío y el retiro nunca se calculan acá: los cotiza Ñande desde el panel. */
export function presupuestar({ pizarraId, extras, globos, lugarGlobos = 'abajo', flor = '', temporada }, config) {
  const pz = pizarraPorId(pizarraId)
  const lineas = [{ id: 'pizarra', nombre: `Pizarra ${pz.grupo.toLowerCase()} ${medida(pz)}`, precio: config.precios[pizarraId] ?? null }]
  for (const id of Object.keys(EXTRAS)) {
    if (!extras[id] || !config.extras[id]?.activo) continue
    let detalle = ''
    if (id === 'globos' && globos.length) detalle = `, ${globos.map((g) => GLOBOS[g].nombre.toLowerCase()).join(' y ')}, ${LUGAR_GLOBOS[lugarGlobos].split(',')[0].toLowerCase()}`
    if (id === 'cestos') detalle = flor ? `, ${FLORES[flor].toLowerCase()}` : temporada ? `, mezcla de ${TEMPORADAS[temporada]}` : ''
    lineas.push({ id, nombre: EXTRAS[id].nombre + detalle, precio: config.extras[id].precio ?? null })
  }
  return { lineas, subtotal: lineas.reduce((s, l) => s + (l.precio ?? 0), 0), completo: lineas.every((l) => l.precio !== null) }
}
/** Total final: solo existe cuando Ñande ya cotizó el envío y el retiro. */
export const totalFinal = (p) => (p.envio === null || p.acordado === null ? null : p.acordado + p.envio)

export const gs = (n) => (n === null || n === undefined ? 'A cotizar' : `Gs. ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`)
