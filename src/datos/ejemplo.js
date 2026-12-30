// ⚠️ TODO LO DE ESTE ARCHIVO ES DE EJEMPLO. No son precios de Ñande.
// En la demo se editan desde el panel. En la etapa 2 van a vivir en MySQL.
export const CONFIG_EJEMPLO = {
  whatsapp: '', // formato 5959XXXXXXXX. Vacío: WhatsApp pide elegir el contacto.
  precios: {
    'madera-115': 100000, 'madera-150': 130000, 'madera-175': 160000,
    'negro-130': 110000, 'negro-140': 120000, 'negro-150': 130000,
    'colgante-135': 150000, 'colgante-150': 170000, 'gigante-170': 400000,
  },
  // Para calcular el envío y el retiro desde el panel
  logistica: {
    origen: { lat: -25.2822, lng: -57.6351 }, origenEjemplo: true, // centro de Asunción: falta la dirección de Ñande
    autoLargo: 160, autoAncho: 100, kmPorLitro: 10,
    combustible: 'Nafta', precioLitro: 7190, // nafta 93 de Petropar, diciembre de 2026
    vecesCamion: 2, alquilerCamion: 0,
    viajes: 2, manoObra: 0, // 2 viajes: entregar y retirar
  },
  // activo: se ofrece en la web. precio null = a cotizar
  extras: {
    alfombra: { precio: 30000, activo: true },
    cestos: { precio: 50000, activo: true },
    luces: { precio: 40000, activo: true },
    globos: { precio: 60000, activo: true },
  },
  // Qué flores se ofrecen en cada temporada: falta la lista real de Ñande
  temporadas: {
    primavera: ['rosa-rosada', 'margarita', 'lavanda'],
    verano: ['girasol', 'gerbera', 'dalia'],
    otono: ['crisantemo', 'rosa-te', 'trigo'],
    invierno: ['rosa-blanca', 'clavel', 'eucalipto'],
  },
}
