import { useState } from 'react'
import { GRUPOS, PIZARRAS, medida } from '../datos/catalogo.js'
import { useDatos } from '../logica/almacen.js'
import { gs } from '../logica/precio.js'
import { INCLUIDAS } from '../logica/pedido.js'
import { useVisible } from '../logica/visible.js'
import Pizarra from './Pizarra.jsx'

const TEXTOS = { 'madera-115': 'Feliz\ncumple\nAli', 'madera-150': 'Buen viaje\nMontse', 'madera-175': 'Mis últimos\n20', 'negro-130': 'Pasen y\ndisfruten', 'negro-140': 'London\nis calling', 'negro-150': '¡Vamos\nParaguay!', 'colgante-135': 'Bienvenidos\na la fiesta', 'colgante-150': 'Nuestra\nboda', 'gigante-170': 'Bienvenidos\na la gran\nnoche' }

export default function Modelos({ elegida, onElegir }) {
  const { config } = useDatos()
  const [grupo, setGrupo] = useState('')
  const [ref, visto] = useVisible()
  const precio = (p) => config.precios[p.id] ?? Infinity
  const barata = Math.min(...PIZARRAS.map(precio))
  const lista = PIZARRAS.filter((p) => !grupo || p.grupo === grupo).sort((a, b) => precio(a) - precio(b))
  return (
    <section className="modelos" id="modelos" ref={ref}>
      <div className="modelos-texto">
        <h2>Modelos y precios</h2>
        <p>Cada precio incluye el alquiler, el diseño personalizado hecho a mano y una vista previa digital con hasta {INCLUIDAS} modificaciones. El envío y el retiro se cotizan según el lugar.</p>
        <fieldset className="opciones"><legend className="oculto">Filtrar por modelo</legend>
          {['', ...GRUPOS].map((g) => <label key={g} className="opcion"><input type="radio" name="filtro" checked={grupo === g} onChange={() => setGrupo(g)} /><span>{g || 'Todas'}</span></label>)}
        </fieldset>
      </div>
      <div className={visto ? 'muestrario visto' : 'muestrario'} tabIndex={0} role="region" aria-label="Pizarras de la más económica a la más cara. Se desliza hacia los costados.">
        <ul key={grupo}>{lista.map((p, i) => (
          <li key={p.id} style={{ '--i': i }}>
            <button onClick={() => onElegir(p.id)} aria-pressed={elegida === p.id}>
              <Pizarra pizarraId={p.id} texto={TEXTOS[p.id]} />
              <span className="etiqueta"><b>{gs(config.precios[p.id])}</b>{medida(p)}<br />{p.grupo}{precio(p) === barata && <em>La más económica</em>}</span>
              <span className="elegir">Elegir esta</span>
            </button>
          </li>))}</ul>
      </div>
    </section>
  )
}
