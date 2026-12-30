// ⚠️ TODO LO DE ESTE ARCHIVO ES DE EJEMPLO. No son precios de Ñande.
// En la demo se editan desde el panel. En la etapa 2 van a vivir en MySQL.
export const CONFIG_EJEMPLO = {
  whatsapp: '', // formato 5959XXXXXXXX. Vacío: WhatsApp pide elegir el contacto.
  precios: {
    'madera-115': 100000, 'madera-150': 130000, 'madera-175': 160000,
    'negro-130': 110000, 'negro-140': 120000, 'negro-150': 130000,
    'colgante-135': 150000, 'colgante-150': 170000, 'gigante-170': 400000,
  },
  transporte: {
    'madera-115': 'auto', 'madera-150': 'auto', 'madera-175': 'auto',
    'negro-130': 'auto', 'negro-140': 'auto', 'negro-150': 'auto',
    'colgante-135': 'auto', 'colgante-150': 'auto', 'gigante-170': 'camioncito',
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
