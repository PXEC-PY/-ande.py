import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import { centroDe } from '../logica/zonas.js'

const icono = L.divIcon({ className: 'pin', html: '<span></span>', iconSize: [30, 38], iconAnchor: [15, 38] })

export default function Mapa({ punto, ciudad, onPunto }) {
  const caja = useRef(null), mapa = useRef(null), marca = useRef(null), avisar = useRef(onPunto)
  avisar.current = onPunto
  const [estado, setEstado] = useState('')

  useEffect(() => {
    const m = L.map(caja.current, { scrollWheelZoom: false }).setView([-25.3, -57.55], 11)
    m.attributionControl.setPrefix(false)
    const capa = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' }).addTo(m)
    capa.on('tileerror', () => setEstado('El mapa no cargó del todo. Podés elegir la ciudad en la lista de abajo.'))
    m.on('click', (e) => avisar.current({ lat: e.latlng.lat, lng: e.latlng.lng }))
    mapa.current = m
    return () => { m.remove(); mapa.current = null; marca.current = null }
  }, [])

  useEffect(() => {
    const m = mapa.current
    if (!punto) { marca.current?.remove(); marca.current = null; return }
    if (!marca.current) {
      marca.current = L.marker(punto, { icon: icono, draggable: true, keyboard: false }).addTo(m)
      marca.current.on('dragend', (e) => { const { lat, lng } = e.target.getLatLng(); avisar.current({ lat, lng }) })
    } else marca.current.setLatLng(punto)
    if (!m.getBounds().pad(-0.1).contains(punto)) m.setView(punto, Math.max(m.getZoom(), 14))
  }, [punto])

  // Si elige la ciudad en la lista sin marcar un punto, el mapa se acerca ahí
  useEffect(() => { const c = !punto && centroDe(ciudad); if (c) mapa.current.setView(c, 13) }, [ciudad]) // eslint-disable-line

  const ubicar = () => {
    if (!navigator.geolocation) return setEstado('Este navegador no comparte ubicación. Tocá el mapa para marcarla.')
    setEstado('Buscando tu ubicación…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setEstado(''); const p = { lat: coords.latitude, lng: coords.longitude }; mapa.current?.setView(p, 16); avisar.current(p) },
      (e) => setEstado(e.code === 1 ? 'No diste permiso para usar tu ubicación. Tocá el mapa para marcarla.' : 'No se pudo encontrar tu ubicación. Tocá el mapa para marcarla.'),
      { enableHighAccuracy: true, timeout: 10000 })
  }
  return (
    <div>
      <div className="mapa-barra"><p>Tocá el mapa donde hay que entregar.</p><button type="button" className="boton claro" onClick={ubicar}>Usar mi ubicación actual</button></div>
      <div ref={caja} className="mapa" role="application" aria-label="Mapa para marcar el lugar de entrega" />
      <p className="ayuda" role="status">{estado}</p>
    </div>
  )
}
