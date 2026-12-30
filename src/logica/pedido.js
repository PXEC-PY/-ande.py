import { COLORES, DECORACIONES, LETRAS, OCASIONES, medida, pizarraPorId } from '../datos/catalogo.js'
import { gs } from './precio.js'

export const INCLUIDAS = 3 // modificaciones incluidas después de la primera presentación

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
    ['Fecha', `${fechaLarga(p.fecha)}${p.fechaEstimada ? ' (estimada)' : ''}`],
    ['Ocasión', OCASIONES[p.ocasion].nombre],
    ['Pizarra', `${pz.grupo}, ${medida(pz)}`],
    ['Texto', [p.arriba, p.principal, p.abajo].filter(Boolean).join(' / ')],
    ['Estilo', `Letra ${LETRAS[p.letra].nombre.toLowerCase()} en ${COLORES[p.colorLetra].nombre.toLowerCase()}`],
    ['Decoración', p.decoracion === 'ninguna' ? DECORACIONES.ninguna : `${DECORACIONES[p.decoracion]} en ${COLORES[p.colorDeco].nombre.toLowerCase()}`],
    ['Logo', p.logo ? (p.colorLogo === 'original' ? 'Sí, colores originales' : `Sí, en ${COLORES[p.colorLogo].nombre.toLowerCase()}`) : 'No lleva'],
    ['Entrega', [p.direccion, p.ciudad].filter(Boolean).join(', ')],
  ]
}

export function mensajeWhatsApp(p) {
  const l = [`Hola Ñande, soy ${p.nombre}. Mi ticket es *${p.id}*`, '']
  for (const [k, v] of resumen(p)) l.push(`*${k}:* ${v}`)
  if (p.notas) l.push(`*Notas:* ${p.notas}`)
  l.push('', `Alquiler: ${gs(p.precio.alquiler)}`, `Envío: ${gs(p.precio.envio)}`)
  l.push(p.precio.total === null ? '*Total: a cotizar*' : `*Total estimado: ${gs(p.precio.total)}*`)
  return l.join('\n')
}
export const enlaceWhatsApp = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
