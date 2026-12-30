// Medidas y estructuras: salen de la página anterior. Falta el inventario definitivo de Ñande.
// forma: caballete | colgante | gigante. Medidas en cm.
export const PIZARRAS = [
  { id: 'madera-115', grupo: 'Caballete de madera', alto: 115, ancho: 60, marco: 'madera', forma: 'caballete' },
  { id: 'madera-150', grupo: 'Caballete de madera', alto: 150, ancho: 70, marco: 'madera', forma: 'caballete' },
  { id: 'madera-175', grupo: 'Caballete de madera', alto: 175, ancho: 80, marco: 'madera', forma: 'caballete' },
  { id: 'negro-130', grupo: 'Caballete negro', alto: 130, ancho: 65, marco: 'negro', forma: 'caballete' },
  { id: 'negro-140', grupo: 'Caballete negro', alto: 140, ancho: 65, marco: 'negro', forma: 'caballete' },
  { id: 'negro-150', grupo: 'Caballete negro', alto: 150, ancho: 70, marco: 'negro', forma: 'caballete' },
  { id: 'colgante-135', grupo: 'Colgante', alto: 135, ancho: 75, marco: 'madera', forma: 'colgante' },
  { id: 'colgante-150', grupo: 'Colgante', alto: 150, ancho: 80, marco: 'madera', forma: 'colgante' },
  { id: 'gigante-170', grupo: 'Gigante', alto: 170, ancho: 220, marco: 'madera', forma: 'gigante' },
]
export const GRUPOS = [...new Set(PIZARRAS.map((p) => p.grupo))]
export const pizarraPorId = (id) => PIZARRAS.find((p) => p.id === id)
export const medida = (p) => `${(p.alto / 100).toFixed(2).replace('.', ',')} × ${(p.ancho / 100).toFixed(2).replace('.', ',')} m`

export const OCASIONES = {
  cumple: { nombre: 'Cumpleaños', ejemplo: 'Bienvenidos\nal cumple de\nFati' },
  titulo: { nombre: 'Entrega de título', ejemplo: 'Felicidades\nAndrea\n¡Lo lograste!' },
  boda: { nombre: 'Boda', ejemplo: 'Bienvenidos\na nuestra\nboda' },
  fiesta: { nombre: 'Fiesta o show', ejemplo: 'Pasen y\ndisfruten\nla noche' },
  deporte: { nombre: 'Evento deportivo', ejemplo: 'Hoy se juega\n¡Vamos\nParaguay!' },
  viaje: { nombre: 'Despedida o viaje', ejemplo: 'Buen viaje\nMontse\nTe esperamos' },
}

export const EXTRAS = {
  alfombra: { nombre: 'Alfombra', detalle: 'Para marcar el lugar de la pizarra.' },
  cestos: { nombre: 'Cestos con flores', detalle: 'Con flores de la temporada.' },
  luces: { nombre: 'Luces', detalle: 'Una guirnalda cálida alrededor.' },
  globos: { nombre: 'Globos', detalle: 'Elegís hasta 2 colores.' },
}

// Colores de ejemplo: falta la lista real de Ñande
export const GLOBOS = {
  dorado: { nombre: 'Dorado', hex: '#c49a4e' },
  blanco: { nombre: 'Blanco', hex: '#f3eee4' },
  beige: { nombre: 'Beige', hex: '#d3b894' },
  marron: { nombre: 'Marrón', hex: '#7b4e31' },
  rosa: { nombre: 'Rosa', hex: '#e2a3ad' },
  rojo: { nombre: 'Rojo', hex: '#b8322b' },
  azul: { nombre: 'Azul', hex: '#3f6fae' },
  verde: { nombre: 'Verde', hex: '#73896a' },
  negro: { nombre: 'Negro', hex: '#2b2825' },
}
export const MAX_GLOBOS = 2

export const LUGAR_GLOBOS = { abajo: 'Abajo, al costado', arriba: 'Arriba, sobre el marco' }

// Cada flor tiene su foto (public/3d/flor-*.webp) y su cesto. Qué hay en cada temporada se edita en el panel.
export const FLORES = {
  'rosa-rosada': 'Rosas rosadas', margarita: 'Margaritas', lavanda: 'Lavanda',
  girasol: 'Girasoles', gerbera: 'Gerberas', dalia: 'Dalias',
  crisantemo: 'Crisantemos', 'rosa-te': 'Rosas té', trigo: 'Espigas de trigo',
  'rosa-blanca': 'Rosas blancas', clavel: 'Claveles', eucalipto: 'Eucalipto',
}
export const TEMPORADAS = { primavera: 'primavera', verano: 'verano', otono: 'otoño', invierno: 'invierno' }
/** Temporada en Paraguay para una fecha AAAA-MM-DD. */
export function temporadaDe(iso) {
  const md = iso.slice(5)
  if (md >= '12-21' || md < '03-21') return 'verano'
  if (md < '06-21') return 'otono'
  return md < '09-21' ? 'invierno' : 'primavera'
}

export const ACCESOS = {
  facil: 'Fácil, planta baja o entrada',
  escaleras: 'Hay escaleras o ascensor',
  lejos: 'Queda lejos de la entrada',
}
