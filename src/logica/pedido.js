import { ACCESOS, OCASIONES, medida, pizarraPorId } from '../datos/catalogo.js'
import { gs, totalFinal } from './precio.js'

export const INCLUIDAS = 2 // modificaciones incluidas después de la primera presentación

export const ESTADOS = {
  nuevo: { nombre: 'Nuevo', accion: 'Confirmar pedido', sigue: 'confirmado' },
  confirmado: { nombre: 'Confirmado', accion: 'Aprobar diseño', sigue: 'aprobado' },
  aprobado: { nombre: 'Diseño aprobado', accion: 'Marcar entregado', sigue: 'entregado' },
  entregado: { nombre: 'Entregado', accion: 'Marcar retirado', sigue: 'retirado' },
  retirado: { nombre: 'Retirado', accion: 'Cerrar pedido', sigue: 'cerrado' },
  cerrado: { nombre: 'Cerrado' },
  cancelado: { nombre: 'Cancelado' },
}
const OCUPAN = ['confirmado', 'aprobado', 'entregado']

// Sin 0/O, 1/I/L: se dicta por teléfono sin confusiones. Al azar para que no se pueda adivinar el siguiente.
const LETRAS_ID = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'
export function nuevoId(existe = () => false) {
  for (;;) {
    const azar = crypto.getRandomValues(new Uint8Array(6))
    const id = 'ND-' + [...azar].map((b) => LETRAS_ID[b % LETRAS_ID.length]).join('')
    if (!existe(id)) return id
  }
}
/** Acepta "nd 7k4 q2m", "7K4Q2M" o "ND-7K4Q2M". */
export const limpiarId = (t) => t.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^ND(?=.{6}$)/, '')

export const nombreVersion = (i) => (i === 0 ? 'Primera presentación' : i <= INCLUIDAS ? `Modificación ${i} de ${INCLUIDAS}` : `Modificación ${i}, fuera de las incluidas`)

export const choques = (pedido, todos) =>
  todos.filter((p) => p.id !== pedido.id && p.pizarraId === pedido.pizarraId && p.fecha === pedido.fecha && OCUPAN.includes(p.estado))

export const fechaLarga = (iso) => {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('es-PY', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
}
/** 0981 123 456 → 595981123456. Devuelve '' si no parece un celular paraguayo. */
export function telefonoPy(t) {
  const n = t.replace(/\D/g, '').replace(/^00/, '').replace(/^595/, '').replace(/^0/, '')
  return /^9\d{8}$/.test(n) ? '595' + n : ''
}

export function resumen(p) {
  const pz = pizarraPorId(p.pizarraId)
  return [
    ['Fecha', `${fechaLarga(p.fecha)}${p.fechaEstimada ? ' (estimada)' : ''}${p.hora ? `, lista a las ${p.hora}` : ''}`],
    ['Ocasión', OCASIONES[p.ocasion].nombre],
    ['Pizarra', `${pz.grupo}, ${medida(pz)}`],
    ['Texto', p.texto.split('\n').map((l) => l.trim()).filter(Boolean).join(' / ')],
    ['Ejemplos', p.ejemplos.length ? `${p.ejemplos.length} ${p.ejemplos.length === 1 ? 'foto' : 'fotos'}` : 'Sin fotos'],
    ['Entrega', [p.direccion, p.ciudad].filter(Boolean).join(', ')],
    ['Acceso', ACCESOS[p.acceso]],
  ]
}
const lineasTexto = (p) => p.presupuesto.lineas.map((l) => `- ${l.nombre}: ${gs(l.precio)}`)

/** Lo que manda el cliente al crear el ticket. */
export function mensajeWhatsApp(p) {
  const l = [`Hola Ñande, soy ${p.nombre}. Mi ticket es *${p.id}*`, '']
  for (const [k, v] of resumen(p)) l.push(`*${k}:* ${v}`)
  if (p.notas) l.push(`*Notas:* ${p.notas}`)
  l.push('', '*Presupuesto*', ...lineasTexto(p), `*Subtotal: ${gs(p.presupuesto.subtotal)}*${p.presupuesto.completo ? '' : ' + lo que falta cotizar'}`, 'Envío y retiro: a cotizar')
  return l.join('\n')
}
/** Lo que manda Ñande cuando ya cotizó el envío y el retiro. */
export function mensajePresupuesto(p) {
  return [
    `Hola ${p.nombre}, este es el presupuesto de tu ticket *${p.id}*:`, '', ...lineasTexto(p),
    ...(p.acordado !== p.presupuesto.subtotal || !p.presupuesto.completo ? [`Pizarra y extras, acordado: ${gs(p.acordado)}`] : []),
    `- Envío y retiro: ${gs(p.envio)}`, `*Total: ${gs(totalFinal(p))}*`, '',
    `Incluye el alquiler, el diseño a mano y una vista previa digital con hasta ${INCLUIDAS} modificaciones. ¿Lo confirmamos?`,
  ].join('\n')
}
export const enlaceWhatsApp = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
