import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { medida, pizarraPorId } from '../datos/catalogo.js'
import { costoEnvio, entraEnAuto, medirRuta } from '../logica/envio.js'
import { centroDe } from '../logica/zonas.js'
import { gs } from '../logica/precio.js'

const pin = (clase) => L.divIcon({ className: `pin ${clase}`, html: '<span></span>', iconSize: [30, 38], iconAnchor: [15, 38] })
const n1 = (x) => x.toFixed(1).replace('.', ',')

export default function CalculoEnvio({ pedido: p, logistica: l, onUsar }) {
  const pz = pizarraPorId(p.pizarraId), entra = entraEnAuto(pz, l)
  const destino = p.punto ?? centroDe(p.ciudad) ?? null
  const [vehiculo, setVehiculo] = useState(entra ? 'auto' : 'camion')
  const [ruta, setRuta] = useState(null)
  const caja = useRef(null)
  const clave = destino && `${l.origen.lat},${l.origen.lng},${destino.lat},${destino.lng}`

  useEffect(() => {
    if (!destino) return
    const control = new AbortController(); setRuta(null)
    medirRuta(l.origen, destino, control.signal).then(setRuta, () => {})
    return () => control.abort()
  }, [clave]) // eslint-disable-line

  useEffect(() => {
    if (!destino) return
    const m = L.map(caja.current, { scrollWheelZoom: false }); m.attributionControl.setPrefix(false)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' }).addTo(m)
    m.fitBounds([l.origen, destino], { padding: [45, 45], maxZoom: 15 })
    L.marker(l.origen, { icon: pin('casa'), keyboard: false }).addTo(m).bindTooltip('Ñande', { permanent: true, direction: 'right', offset: [12, -22] })
    L.marker(destino, { icon: pin(''), keyboard: false }).addTo(m).bindTooltip('Entrega', { permanent: true, direction: 'right', offset: [12, -22] })
    if (ruta) { const linea = L.polyline(ruta.linea, { color: '#a3281c', weight: 5, opacity: 0.85, dashArray: ruta.porCalle ? null : '8 8' }).addTo(m); m.fitBounds(linea.getBounds(), { padding: [45, 45] }) }
    return () => m.remove()
  }, [clave, ruta]) // eslint-disable-line

  if (!destino) return <p className="nota">El pedido no tiene punto en el mapa y la ciudad está fuera de la lista. Pedile la ubicación por WhatsApp y cotizá a mano.</p>
  const c = ruta && costoEnvio(ruta.km, vehiculo, l)
  return (
    <div className="calculo">
      <div ref={caja} className="mapa" role="img" aria-label="Recorrido desde Ñande hasta el lugar de entrega" />
      {l.origenEjemplo && <p className="nota">La salida es un punto de ejemplo. Marcá dónde está Ñande en la pestaña Envíos.</p>}
      {!p.punto && <p className="nota">El cliente no marcó el punto exacto: se usa el centro de {p.ciudad}.</p>}
      <p className={entra ? 'cabe si' : 'cabe no'}><b>{entra ? 'Entra en el auto' : 'No entra en el auto, va en camión'}</b>La pizarra mide {medida(pz)} y en el auto entran hasta {l.autoLargo} × {l.autoAncho} cm.</p>
      <fieldset className="opciones"><legend className="oculto">Vehículo</legend>{[['auto', 'Auto'], ['camion', 'Camión']].map(([id, t]) => <label key={id} className="opcion"><input type="radio" name="vehiculo" checked={vehiculo === id} onChange={() => setVehiculo(id)} /><span>{t}</span></label>)}</fieldset>
      {!c ? <p className="ayuda" role="status">Midiendo el recorrido…</p> : <>
        <dl className="datos cuentas">
          <div><dt>Distancia de ida{ruta.porCalle ? ', por calle' : ', estimada'}{ruta.minutos ? `, unos ${Math.round(ruta.minutos)} minutos` : ''}</dt><dd>{n1(ruta.km)} km</dd></div>
          <div><dt>Recorrido total: {l.viajes === 1 ? '1 viaje' : `${l.viajes} viajes`} de ida y vuelta</dt><dd>{n1(c.kmTotal)} km</dd></div>
          <div><dt>{l.combustible}: {n1(c.litros)} litros a {gs(l.precioLitro)}</dt><dd>{gs(c.combustible)}</dd></div>
          {c.alquiler > 0 && <div><dt>Alquiler del camión</dt><dd>{gs(c.alquiler)}</dd></div>}
          {c.manoObra > 0 && <div><dt>Mano de obra</dt><dd>{gs(c.manoObra)}</dd></div>}
          <div className="total"><dt>Envío y retiro, aproximado</dt><dd>{gs(c.total)}</dd></div>
        </dl>
        <button type="button" className="boton" onClick={() => onUsar(c.total)}>Usar {gs(c.total)} en el presupuesto</button>
      </>}
    </div>
  )
}
