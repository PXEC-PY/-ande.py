// ⚠️ TODO LO DE ESTE ARCHIVO ES DE EJEMPLO. No son precios ni zonas de Ñande.
// En la demo se editan desde el panel. En la etapa 2 van a vivir en MySQL.
export const CONFIG_EJEMPLO = {
  whatsapp: '', // formato 5959XXXXXXXX. Vacío: WhatsApp pide elegir el contacto.
  precios: {
    'madera-115': 100000, 'madera-150': 150000, 'madera-175': 200000,
    'negro-130': 100000, 'negro-140': 150000, 'negro-150': 150000,
    'colgante-135': 200000, 'colgante-150': 200000, 'gigante-170': 500000,
  },
  // Qué vehículo necesita cada pizarra
  transporte: {
    'madera-115': 'auto', 'madera-150': 'auto', 'madera-175': 'auto',
    'negro-130': 'auto', 'negro-140': 'auto', 'negro-150': 'auto',
    'colgante-135': 'auto', 'colgante-150': 'auto', 'gigante-170': 'camioncito',
  },
  // Tarifa por zona. null = a cotizar
  zonas: {
    z1: { nombre: 'Zona 1', auto: 30000, camioncito: 100000 },
    z2: { nombre: 'Zona 2', auto: 50000, camioncito: 150000 },
    z3: { nombre: 'Zona 3', auto: 80000, camioncito: null },
  },
  ciudadZona: {
    'Asunción': 'z1', 'Lambaré': 'z1', 'Fernando de la Mora': 'z1', 'Luque': 'z2', 'San Lorenzo': 'z2',
    'Mariano Roque Alonso': 'z2', 'Villa Elisa': 'z2', 'Ñemby': 'z2', 'San Antonio': 'z3',
    'Capiatá': 'z3', 'Limpio': 'z3', 'Areguá': 'z3', 'Itauguá': 'z3',
  },
}
