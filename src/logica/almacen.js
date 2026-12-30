// ÚNICO punto que guarda y lee datos. En la demo usa este navegador;
// en la etapa 2 estas mismas funciones llaman a la API en PHP y el resto no cambia.
import { useSyncExternalStore } from 'react'
import { CONFIG_EJEMPLO } from '../datos/ejemplo.js'
import { nuevoId } from './pedido.js'

const CLAVE = 'nande-demo-3'
const inicial = { pedidos: [], config: CONFIG_EJEMPLO }
const leer = () => {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || '{}')
    return { ...inicial, ...g, config: { ...CONFIG_EJEMPLO, ...g.config } } // suma los ajustes nuevos a lo ya guardado
  } catch { return inicial }
}
let estado = leer()
const oyentes = new Set()
const avisar = () => oyentes.forEach((f) => f())

function guardar(nuevo) {
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevo)) } catch {
    throw new Error('No hay más espacio en este navegador. Borrá pedidos de prueba desde el panel.')
  }
  estado = nuevo
  avisar()
}
// Si el pedido se hace en otra pestaña, el panel se actualiza solo
window.addEventListener('storage', (e) => { if (e.key === CLAVE || e.key === null) { estado = leer(); avisar() } })

export const useDatos = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f) }, () => estado)

export function crearPedido(datos) {
  const id = nuevoId((x) => estado.pedidos.some((p) => p.id === x))
  const pedido = { ...datos, id, estado: 'nuevo', creado: new Date().toISOString(), versiones: [], envio: null, acordado: datos.presupuesto.completo ? datos.presupuesto.subtotal : null }
  guardar({ ...estado, pedidos: [pedido, ...estado.pedidos] })
  return pedido
}
export const cambiarPedido = (id, cambios) =>
  guardar({ ...estado, pedidos: estado.pedidos.map((p) => (p.id === id ? { ...p, ...cambios } : p)) })
export const guardarConfig = (config) => guardar({ ...estado, config })
export const borrarTodo = () => guardar({ ...inicial })
