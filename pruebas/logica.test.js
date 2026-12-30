import test from 'node:test'
import assert from 'node:assert/strict'
import { gs, presupuestar, totalFinal } from '../src/logica/precio.js'
import { sugerirCiudad, FUERA } from '../src/logica/zonas.js'
import { CONFIG_EJEMPLO as C } from '../src/datos/ejemplo.js'
import { EXTRAS, FLORES, PIZARRAS, TEMPORADAS, temporadaDe } from '../src/datos/catalogo.js'
import { choques, enlaceWhatsApp, limpiarId, mensajePresupuesto, mensajeWhatsApp, nombreVersion, nuevoId, telefonoPy } from '../src/logica/pedido.js'

const P = { pizarraId: 'colgante-135', extras: {}, globos: [] }
test('suma la pizarra y solo los extras elegidos', () => {
  assert.equal(presupuestar(P, C).subtotal, 150000)
  const r = presupuestar({ ...P, extras: { luces: true, globos: true, cestos: false }, globos: ['dorado', 'blanco'] }, C)
  assert.equal(r.subtotal, 150000 + 40000 + 60000); assert.equal(r.lineas.length, 3)
  assert.match(r.lineas[2].nombre, /dorado y blanco/)
})
test('un extra oculto no se cobra y uno sin precio queda a cotizar', () => {
  const c = { ...C, extras: { ...C.extras, luces: { precio: 40000, activo: false }, cestos: { precio: null, activo: true } } }
  const r = presupuestar({ ...P, extras: { luces: true, cestos: true } }, c)
  assert.deepEqual(r.lineas.map((l) => l.id), ['pizarra', 'cestos']); assert.equal(r.completo, false); assert.equal(r.subtotal, 150000)
})
test('no hay total hasta cotizar envío y retiro', () => {
  assert.equal(totalFinal({ envio: null, acordado: 150000 }), null); assert.equal(totalFinal({ envio: 50000, acordado: null }), null)
  assert.equal(totalFinal({ envio: 0, acordado: 150000 }), 150000); assert.equal(gs(1250000), 'Gs. 1.250.000'); assert.equal(gs(null), 'A cotizar')
})
test('todo el catálogo tiene configuración', () => {
  for (const p of PIZARRAS) { assert.ok(p.id in C.precios) }
  for (const e of Object.keys(EXTRAS)) assert.ok(C.extras[e])
})
test('mensajes de WhatsApp', () => {
  const p = { ...P, id: 'ND-7K4Q2M', nombre: 'Ana', texto: 'Hola\n\nmundo', fecha: '2027-02-14', ocasion: 'boda', ejemplos: [], acceso: 'facil', direccion: 'Salón', ciudad: 'Luque', presupuesto: presupuestar(P, C), envio: null, acordado: 150000 }
  const m = mensajeWhatsApp(p); assert.match(m, /ND-7K4Q2M/); assert.match(m, /Hola \/ mundo/); assert.match(m, /Envío y retiro: a cotizar/)
  const q = mensajePresupuesto({ ...p, envio: 50000 }); assert.match(q, /Total: Gs\. 200\.000/); assert.doesNotMatch(q, /acordado/)
  assert.ok(enlaceWhatsApp('', 'a&b #1').endsWith('a%26b%20%231'))
})
test('el mapa sugiere ciudad y reconoce lo que está lejos', () => {
  assert.equal(sugerirCiudad({ lat: -25.268, lng: -57.489 }), 'Luque'); assert.equal(sugerirCiudad({ lat: -27.33, lng: -55.87 }), FUERA)
})
test('tickets y teléfonos', () => {
  for (let i = 0; i < 2000; i++) assert.match(nuevoId(), /^ND-[2-9A-HJKMNP-Z]{6}$/)
  assert.equal(limpiarId('nd 7k4 q2m'), '7K4Q2M'); assert.equal(telefonoPy('0981 123 456'), '595981123456'); assert.equal(telefonoPy('021 123'), '')
})
test('primera presentación más 2 modificaciones', () => {
  assert.deepEqual([0, 1, 2, 3].map(nombreVersion), ['Primera presentación', 'Modificación 1 de 2', 'Modificación 2 de 2', 'Modificación 3, fuera de las incluidas'])
})
test('avisa si la misma pizarra ya está confirmada ese día', () => {
  const a = { id: 'a', pizarraId: 'x', fecha: '2027-01-10', estado: 'nuevo' }
  assert.equal(choques(a, [a, { ...a, id: 'b' }]).length, 0); assert.equal(choques(a, [a, { ...a, id: 'b', estado: 'confirmado' }]).length, 1)
})
test('la temporada sale de la fecha, en el hemisferio sur', () => {
  const casos = { '2026-12-30': 'verano', '2027-02-14': 'verano', '2027-03-20': 'verano', '2027-03-21': 'otono', '2027-06-20': 'otono', '2027-06-21': 'invierno', '2027-09-21': 'primavera', '2027-12-20': 'primavera', '2027-12-21': 'verano' }
  for (const [f, t] of Object.entries(casos)) assert.equal(temporadaDe(f), t, f)
  for (const t of Object.keys(TEMPORADAS)) for (const f of C.temporadas[t]) assert.ok(FLORES[f])
  assert.match(presupuestar({ ...P, extras: { cestos: true }, flor: 'girasol', temporada: 'verano' }, C).lineas[1].nombre, /girasoles/)
})
test('cada pizarra, flor y cesto tiene su render', async () => {
  const { existsSync, readFileSync } = await import('node:fs')
  const m = JSON.parse(readFileSync('src/datos/medidas3d.json'))
  const piezas = ['fondo', 'alfombra', 'foco', 'globos-a', 'globos-b', 'globos-alto-a', 'globos-alto-b', ...PIZARRAS.map((p) => p.id), ...Object.keys(TEMPORADAS).map((t) => `cesto-${t}`), ...Object.keys(FLORES).flatMap((f) => [`cesto-${f}`, `flor-${f}`])]
  for (const x of piezas) assert.ok(m[x] && existsSync(`public/3d/${x}.webp`), x)
})
test('el tamaño decide si va en auto o en camión', async () => {
  const { entraEnAuto } = await import('../src/logica/envio.js')
  const van = PIZARRAS.filter((p) => !entraEnAuto(p, C.logistica)).map((p) => p.id)
  assert.deepEqual(van, ['madera-175', 'gigante-170'])
  assert.equal(entraEnAuto({ alto: 100, ancho: 160 }, { autoLargo: 160, autoAncho: 100 }), true) // girada también entra
  assert.equal(entraEnAuto({ alto: 161, ancho: 60 }, { autoLargo: 160, autoAncho: 100 }), false)
})
test('envío: dos viajes de ida y vuelta, y el camión gasta el doble', async () => {
  const { costoEnvio } = await import('../src/logica/envio.js'), l = { ...C.logistica, precioLitro: 7000 }
  const a = costoEnvio(10, 'auto', l); assert.equal(a.kmTotal, 40); assert.equal(a.litros, 4); assert.equal(a.total, 28000)
  const c = costoEnvio(10, 'camion', { ...l, alquilerCamion: 50000, manoObra: 20000 }); assert.equal(c.litros, 8); assert.equal(c.total, 56000 + 100000 + 20000)
  assert.equal(costoEnvio(10, 'auto', { ...l, viajes: 1 }).total, 14000); assert.equal(costoEnvio(1, 'auto', l).total, 3000)
})
test('si el servicio de rutas falla, estima la distancia', async () => {
  const { medirRuta } = await import('../src/logica/envio.js'), antes = globalThis.fetch
  globalThis.fetch = async () => { throw new Error('sin red') }
  const r = await medirRuta({ lat: -25.2822, lng: -57.6351 }, { lat: -25.27, lng: -57.4872 }); globalThis.fetch = antes
  assert.equal(r.porCalle, false); assert.ok(r.km > 18 && r.km < 22)
})
