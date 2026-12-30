/** Única cuenta del precio. En la etapa 2 se repite en PHP: el servidor no confía en el navegador. */
export function calcular({ pizarraId, ciudad }, config) {
  const alquiler = config.precios[pizarraId] ?? null
  const transporte = config.transporte[pizarraId] ?? 'auto'
  const zona = config.zonas[config.ciudadZona[ciudad]] ?? null
  const envio = zona ? zona[transporte] ?? null : null
  return {
    alquiler, transporte, zona: zona?.nombre ?? null, envio,
    total: alquiler === null || envio === null ? null : alquiler + envio,
  }
}
export const gs = (n) => (n === null || n === undefined ? 'A cotizar' : `Gs. ${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`)
