import test from 'node:test'
import assert from 'node:assert/strict'
import { calcular, gs } from '../src/logica/precio.js'
import { sugerirCiudad, CIUDADES, FUERA } from '../src/logica/zonas.js'
import { CONFIG_EJEMPLO as C } from '../src/datos/ejemplo.js'
import { PIZARRAS } from '../src/datos/catalogo.js'
import { choques, enlaceWhatsApp, limpiarId, nombreVersion, nuevoId, telefonoPy } from '../src/logica/pedido.js'

test('suma alquiler y envío según zona y vehículo', () => {
  assert.equal(calcular({ pizarraId: 'madera-150', ciudad: 'Luque' }, C).total, 200000)
  const g = calcular({ pizarraId: 'gigante-170', ciudad: 'Luque' }, C)
  assert.equal(g.transporte, 'camioncito'); assert.equal(g.total, 650000)
})
test('sin tarifa queda a cotizar, nunca en cero', () => {
  for (const x of [{ pizarraId: 'gigante-170', ciudad: 'Capiatá' }, { pizarraId: 'madera-150', ciudad: FUERA }, { pizarraId: 'madera-150', ciudad: '' }]) {
    const r = calcular(x, C); assert.equal(r.envio, null); assert.equal(r.total, null)
  }
  assert.equal(gs(null), 'A cotizar'); assert.equal(gs(0), 'Gs. 0'); assert.equal(gs(1250000), 'Gs. 1.250.000')
})
test('toda pizarra y toda ciudad tienen configuración', () => {
  for (const p of PIZARRAS) { assert.ok(p.id in C.precios); assert.ok(p.id in C.transporte) }
  for (const c of CIUDADES) assert.ok(C.zonas[C.ciudadZona[c]], c)
})
test('el mapa sugiere ciudad y reconoce lo que está lejos', () => {
  assert.equal(sugerirCiudad({ lat: -25.268, lng: -57.489 }), 'Luque')
  assert.equal(sugerirCiudad({ lat: -25.284, lng: -57.633 }), 'Asunción')
  assert.equal(sugerirCiudad({ lat: -27.33, lng: -55.87 }), FUERA) // Encarnación
})
test('tickets únicos y fáciles de buscar', () => {
  const s = new Set(Array.from({ length: 5000 }, () => nuevoId())); assert.ok(s.size >= 4999)
  for (const id of s) assert.match(id, /^ND-[2-9A-HJKMNP-Z]{6}$/)
  assert.equal(limpiarId('nd 7k4 q2m'), '7K4Q2M'); assert.equal(limpiarId('ND-7K4Q2M'), '7K4Q2M'); assert.equal(limpiarId('ND2345'), 'ND2345')
})
test('teléfonos paraguayos', () => {
  for (const t of ['0981 123 456', '+595 981 123456', '981123456']) assert.equal(telefonoPy(t), '595981123456')
  assert.equal(telefonoPy('021 123'), '')
})
test('primera presentación más 3 modificaciones', () => {
  assert.deepEqual([0, 1, 3, 4].map(nombreVersion), ['Primera presentación', 'Modificación 1 de 3', 'Modificación 3 de 3', 'Modificación 4, fuera de las incluidas'])
})
test('avisa si la misma pizarra ya está confirmada ese día', () => {
  const a = { id: 'a', pizarraId: 'x', fecha: '2027-01-10', estado: 'nuevo' }
  assert.equal(choques(a, [a, { ...a, id: 'b' }]).length, 0)
  assert.equal(choques(a, [a, { ...a, id: 'b', estado: 'confirmado' }]).length, 1)
  assert.equal(choques(a, [a, { ...a, id: 'b', estado: 'confirmado', fecha: '2027-01-11' }]).length, 0)
})
test('el texto va codificado en el enlace', () => assert.ok(enlaceWhatsApp('', 'a&b #1').endsWith('a%26b%20%231')))
