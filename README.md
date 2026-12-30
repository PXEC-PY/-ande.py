# Ñande, web de alquiler de pizarras

Desarrollado por PXEC-PY. **Etapa 1: demostración, versión 0.4.** Los pedidos se guardan solo en el navegador donde se hacen.

## Abrir
- Windows: doble clic en `abrir-demo.bat` (necesita Node.js 22 o más nuevo).
- O por consola: `npm install` y `npm run dev`.
- Pruebas: `npm test`. Versión para subir: `npm run build`, queda en `dist/`.

La web del cliente está en la dirección principal; el panel, en `#/panel`.

## Dónde está cada cosa
| Qué | Dónde |
| --- | --- |
| Precios de pizarras y extras, **de ejemplo** | `src/datos/ejemplo.js` |
| Modelos, extras, colores de globos y ocasiones | `src/datos/catalogo.js` |
| Escena animada (pizarra, luces, globos, cestos, alfombra) | `src/componentes/Escena.jsx` |
| Objetos 3D y su preparación para la web | `render/` y `public/3d/` |
| Presupuesto; el envío y el retiro los cotiza Ñande | `src/logica/precio.js` |
| Ticket, estados, mensaje de WhatsApp | `src/logica/pedido.js` |
| Costo de envío y retiro: vehículo, recorrido y combustible | `src/logica/envio.js` |
| Ciudad según el punto del mapa | `src/logica/zonas.js` |
| Guardado de datos (lo único que cambia al conectar la API) | `src/logica/almacen.js` |

## Rehacer los objetos 3D
Necesita Python con `bpy` (Blender), Pillow y NumPy. Ejemplo:
`python render/escena3d.py renders 40 madera-150 cesto-verano` y después `python render/armar.py renders public/3d`; el `medidas.json` que genera va en `src/datos/medidas3d.json`.

## Falta para usarla de verdad (etapa 2)
- API en PHP y MySQL en cPanel. **El servidor genera el ticket y recalcula el precio.**
- Ingreso con usuario y contraseña al panel. Hoy el panel está abierto.
- Fotos de ejemplo guardadas como archivos comprimidos, no en la base.
- Servicio de rutas propio o con clave en el servidor. La demo usa el servidor público de OSRM, que no es para producción.
- Protección de los datos personales de los clientes: nombre, celular y dirección.

## A confirmar con Ñande
- Inventario: modelos, unidades, precios, extras y colores de globos.
- Días de alquiler que incluye el precio, seña y garantía.
- Si la medida de alto incluye las patas (la vista previa supone que sí).
- WhatsApp que recibe los pedidos y permiso para publicar las fotos con nombres de clientes.
