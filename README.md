# Ñande, web de alquiler de pizarras

Desarrollado por PXEC-PY. **Etapa 1: demostración.** Los pedidos se guardan solo en el navegador donde se hacen.

## Abrir
- Windows: doble clic en `abrir-demo.bat` (necesita Node.js 22 o más nuevo).
- O por consola: `npm install` y `npm run dev`.
- Pruebas: `npm test`. Versión para subir: `npm run build`, queda en `dist/`.

La web del cliente está en la dirección principal; el panel, en `#/panel`.

## Dónde está cada cosa
| Qué | Dónde |
| --- | --- |
| Precios, tarifas y zonas **de ejemplo** | `src/datos/ejemplo.js` |
| Medidas, letras, decoraciones y colores | `src/datos/catalogo.js` |
| Cálculo del total | `src/logica/precio.js` |
| Ticket, estados, mensaje de WhatsApp | `src/logica/pedido.js` |
| Ciudad según el punto del mapa | `src/logica/zonas.js` |
| Guardado de datos (lo único que cambia al conectar la API) | `src/logica/almacen.js` |

## Falta para usarla de verdad (etapa 2)
- API en PHP y MySQL en cPanel. **El servidor genera el ticket y recalcula el precio.**
- Ingreso con usuario y contraseña al panel. Hoy el panel está abierto.
- Logos guardados como archivos comprimidos, no en la base.

## A confirmar con Ñande
- Precios, días de alquiler, unidades por modelo, zonas, tarifas y vehículo por pizarra.
- Si la medida de alto incluye las patas (la vista previa supone que sí).
- WhatsApp que recibe los pedidos y permiso para publicar las fotos con nombres de clientes.
