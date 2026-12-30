import { useState } from 'react'
import { PIZARRAS, medida } from '../datos/catalogo.js'
import { guardarConfig } from '../logica/almacen.js'
import { costoEnvio, entraEnAuto } from '../logica/envio.js'
import { gs } from '../logica/precio.js'
import Mapa from '../componentes/Mapa.jsx'

// clave, etiqueta, mínimo
const AUTO = [['autoLargo', 'Largo libre en el auto (cm)', 1], ['autoAncho', 'Ancho libre en el auto (cm)', 1], ['kmPorLitro', 'Kilómetros por litro del auto', 0.1], ['precioLitro', 'Precio por litro (Gs.)', 1]]
const CAMION = [['vecesCamion', 'Cuántas veces más combustible gasta', 0.1], ['alquilerCamion', 'Alquiler del camión por viaje (Gs.)', 0]]
const GENERAL = [['viajes', 'Viajes de ida y vuelta por pedido', 1], ['manoObra', 'Mano de obra por pedido (Gs.)', 0]]

export default function Envios({ config }) {
  const l0 = config.logistica
  const [l, setL] = useState(() => ({ ...l0, ...Object.fromEntries([...AUTO, ...CAMION, ...GENERAL].map(([k]) => [k, String(l0[k]).replace('.', ',')])) }))
  const [aviso, setAviso] = useState('')
  const poner = (c) => { setL((a) => ({ ...a, ...c })); setAviso('') }
  const numeros = () => Object.fromEntries([...AUTO, ...CAMION, ...GENERAL].map(([k]) => [k, l[k].trim() === '' ? NaN : Number(l[k].replace(',', '.'))]))
  const n = { ...l, ...numeros() }
  const mal = [...AUTO, ...CAMION, ...GENERAL].find(([k, , min]) => !(n[k] >= min))
  const guardar = (e) => {
    e.preventDefault()
    if (mal) return setAviso(`Revisá "${mal[1]}": tiene que ser un número${mal[2] ? ' mayor que cero' : ''}.`)
    try { guardarConfig({ ...config, logistica: n }); setAviso('Cambios guardados. Los próximos cálculos usan estos valores.') } catch (x) { setAviso(x.message) }
  }
  const campos = (lista) => <div className="ciudades">{lista.map(([k, t]) => <label key={k} className="campo"><span>{t}</span><input name={k} inputMode="decimal" value={l[k]} onChange={(e) => poner({ [k]: e.target.value })} /></label>)}</div>
  return (
    <form className="precios" onSubmit={guardar}>
      <p className="nota">Con estos datos, cada pedido calcula solo cuánto cuesta llevar y retirar la pizarra. Los valores cargados son de ejemplo.</p>
      <h3>Desde dónde salen</h3>
      <Mapa punto={l.origen} ciudad="" titulo="Tocá el mapa donde guardan las pizarras." onPunto={(origen) => poner({ origen, origenEjemplo: false })} />
      {l.origenEjemplo && <p className="ayuda">Ahora está marcado un punto de ejemplo.</p>}
      <h3>Auto</h3>
      <label className="campo corto"><span>Combustible</span><select value={l.combustible} onChange={(e) => poner({ combustible: e.target.value })}>{['Nafta', 'Diésel', 'Flex', 'Gas'].map((x) => <option key={x}>{x}</option>)}</select></label>
      {campos(AUTO)}
      <h3>Camión</h3>{campos(CAMION)}
      <h3>Viajes</h3>
      <p className="ayuda">Son 2 porque la pizarra se lleva y después se retira.</p>{campos(GENERAL)}
      <h3>Cómo se lleva cada pizarra</h3>
      {!mal && <div className="tabla"><table><thead><tr><th>Pizarra</th><th>Vehículo</th><th>Ejemplo a 10 km</th></tr></thead><tbody>{PIZARRAS.map((p) => { const v = entraEnAuto(p, n) ? 'auto' : 'camion'; return <tr key={p.id}><td>{p.grupo}, {medida(p)}</td><td>{v === 'auto' ? 'Auto' : 'Camión'}</td><td>{gs(costoEnvio(10, v, n).total)}</td></tr> })}</tbody></table></div>}
      <div className="acciones"><button className="boton">Guardar cambios</button></div>
      <p role="status">{aviso}</p>
    </form>
  )
}
