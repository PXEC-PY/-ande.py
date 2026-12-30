// Medidas y estructuras: salen de la página anterior. Falta que Ñande las confirme.
// forma: caballete | colgante | gigante. Medidas en cm.
export const PIZARRAS = [
  { id: 'madera-115', grupo: 'Caballete de madera', alto: 115, ancho: 60, marco: 'madera', forma: 'caballete' },
  { id: 'madera-150', grupo: 'Caballete de madera', alto: 150, ancho: 70, marco: 'madera', forma: 'caballete' },
  { id: 'madera-175', grupo: 'Caballete de madera', alto: 175, ancho: 80, marco: 'madera', forma: 'caballete' },
  { id: 'negro-130', grupo: 'Caballete marco negro', alto: 130, ancho: 65, marco: 'negro', forma: 'caballete' },
  { id: 'negro-140', grupo: 'Caballete marco negro', alto: 140, ancho: 65, marco: 'negro', forma: 'caballete' },
  { id: 'negro-150', grupo: 'Caballete marco negro', alto: 150, ancho: 70, marco: 'negro', forma: 'caballete' },
  { id: 'colgante-135', grupo: 'Colgante', alto: 135, ancho: 75, marco: 'madera', forma: 'colgante' },
  { id: 'colgante-150', grupo: 'Colgante', alto: 150, ancho: 80, marco: 'madera', forma: 'colgante' },
  { id: 'gigante-170', grupo: 'Gigante', alto: 170, ancho: 220, marco: 'madera', forma: 'gigante' },
]
export const pizarraPorId = (id) => PIZARRAS.find((p) => p.id === id)
export const medida = (p) => `${(p.alto / 100).toFixed(2).replace('.', ',')} × ${(p.ancho / 100).toFixed(2).replace('.', ',')} m`

export const OCASIONES = {
  cumple: { nombre: 'Cumpleaños', arriba: 'Feliz cumple', ejemplo: 'Fati', abajo: 'Mis 20' },
  titulo: { nombre: 'Entrega de título', arriba: 'Felicidades', ejemplo: 'Andrea', abajo: '¡Lo lograste!' },
  boda: { nombre: 'Boda', arriba: 'Bienvenidos', ejemplo: 'Ana & Luis', abajo: 'Nuestra boda' },
  fiesta: { nombre: 'Fiesta o show', arriba: 'Bienvenidos', ejemplo: 'Gran noche', abajo: 'Pasen y disfruten' },
  deporte: { nombre: 'Evento deportivo', arriba: '¡Vamos!', ejemplo: 'Paraguay', abajo: 'Hoy se juega' },
  viaje: { nombre: 'Despedida o viaje', arriba: 'Buen viaje', ejemplo: 'Montse', abajo: 'Te esperamos' },
}

export const LETRAS = {
  tiza: { nombre: 'Artesanal', principal: 'Amatic SC', peso: 700, apoyo: 'Caveat Brush', mayus: true },
  cursiva: { nombre: 'Cursiva', principal: 'Kaushan Script', peso: 400, apoyo: 'Amatic SC', pesoApoyo: 700, mayus: false },
  elegante: { nombre: 'Elegante', principal: 'Great Vibes', peso: 400, apoyo: 'Italiana', mayus: false },
  moderna: { nombre: 'Moderna', principal: 'Bebas Neue', peso: 400, apoyo: 'Caveat Brush', mayus: true },
}

export const DECORACIONES = {
  ninguna: 'Sin decoración',
  flores: 'Flores y hojas',
  volutas: 'Marco con volutas',
  corona: 'Corona',
  estrellas: 'Estrellas',
}

export const COLORES = {
  blanco: { nombre: 'Blanco', hex: '#f4f1ea' },
  dorado: { nombre: 'Dorado', hex: '#e5bd45' },
  rojo: { nombre: 'Rojo', hex: '#e0483a' },
  lila: { nombre: 'Lila', hex: '#c3a0e0' },
  verde: { nombre: 'Verde', hex: '#5fb27c' },
  celeste: { nombre: 'Celeste', hex: '#6fbfe6' },
}
