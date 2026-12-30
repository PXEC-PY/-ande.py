import { useMemo, useRef, useState } from 'react'
import { ACCESOS, EXTRAS, FLORES, GLOBOS, LUGAR_GLOBOS, MAX_GLOBOS, OCASIONES, PIZARRAS, TEMPORADAS, medida, temporadaDe } from '../datos/catalogo.js'
import { gs, presupuestar } from '../logica/precio.js'
import { crearPedido, useDatos } from '../logica/almacen.js'
import { CIUDADES, FUERA, sugerirCiudad } from '../logica/zonas.js'
import { enlaceWhatsApp, mensajeWhatsApp, telefonoPy } from '../logica/pedido.js'
import { MAX_FOTOS, comprimirFoto } from '../logica/imagen.js'
import Escena from './Escena.jsx'
import Mapa from './Mapa.jsx'
import Monto from './Monto.jsx'

const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const VACIO = {
  ocasion: 'cumple', texto: '', extras: {}, globos: ['dorado', 'blanco'], lugarGlobos: 'abajo', flor: '', ejemplos: [], fecha: '', fechaEstimada: false, hora: '',
  punto: null, ciudad: '', direccion: '', acceso: 'facil', nombre: '', telefono: '', notas: '',
}
const Error = ({ id, children }) => (children ? <p className="error" id={id}>{children}</p> : null)

export default function Pedido({ pizarraId, onPizarra, onListo }) {
  const { config } = useDatos()
  const [d, setD] = useState(VACIO)
  const [errores, setErrores] = useState({}), [errorFoto, setErrorFoto] = useState(''), [falla, setFalla] = useState('')
  const form = useRef(null)
  const temporada = temporadaDe(d.fecha || hoy())
  const flores = config.temporadas[temporada]
  const flor = flores.includes(d.flor) ? d.flor : '' // si cambia la fecha y esa flor ya no es de temporada, vuelve a la mezcla
  const f = { ...d, pizarraId, flor, temporada }
  const poner = (c) => { setD((a) => ({ ...a, ...c })); setErrores((e) => { const n = { ...e }; for (const k in c) delete n[k]; return n }) }
  const pre = useMemo(() => presupuestar({ pizarraId, extras: d.extras, globos: d.globos, lugarGlobos: d.lugarGlobos, flor, temporada }, config), [pizarraId, d.extras, d.globos, d.lugarGlobos, flor, temporada, config])
  const activos = Object.fromEntries(Object.keys(EXTRAS).map((k) => [k, !!d.extras[k] && config.extras[k].activo]))

  const elegirGlobo = (id) => poner({ globos: d.globos.includes(id) ? d.globos.filter((g) => g !== id) : [...d.globos, id].slice(0, MAX_GLOBOS) })
  const subirFotos = async (e) => {
    const archivos = [...e.target.files]; e.target.value = ''; setErrorFoto('')
    const lugar = MAX_FOTOS - d.ejemplos.length
    try {
      const nuevas = await Promise.all(archivos.slice(0, lugar).map(comprimirFoto))
      setD((a) => ({ ...a, ejemplos: [...a.ejemplos, ...nuevas].slice(0, MAX_FOTOS) }))
      if (archivos.length > lugar) setErrorFoto(`Se pueden subir hasta ${MAX_FOTOS} fotos. Quedaron las primeras.`)
    } catch (x) { setErrorFoto(x.message) }
  }
  const enviar = (e) => {
    e.preventDefault(); setFalla('')
    const n = {}
    if (!f.texto.trim()) n.texto = 'Escribí qué querés que diga la pizarra.'
    if (activos.globos && !f.globos.length) n.globos = 'Elegí al menos un color de globos.'
    if (!f.fecha) n.fecha = 'Elegí la fecha del evento.'
    else if (f.fecha < hoy()) n.fecha = 'Esa fecha ya pasó. Elegí una desde hoy.'
    if (!f.ciudad) n.ciudad = 'Marcá el lugar en el mapa o elegí la ciudad.'
    if (!f.direccion.trim()) n.direccion = 'Escribí la dirección o el nombre del salón.'
    if (!f.nombre.trim()) n.nombre = 'Escribí tu nombre.'
    if (!telefonoPy(f.telefono)) n.telefono = 'Escribí un celular de Paraguay, por ejemplo 0981 123 456.'
    setErrores(n)
    const primero = Object.keys(n)[0]
    if (primero) { form.current.querySelector(`[name="${primero}"]`)?.focus(); return }
    const datos = { ...f, extras: activos, globos: activos.globos ? f.globos : [], telefono: telefonoPy(f.telefono), presupuesto: pre }
    for (const k of ['texto', 'direccion', 'nombre', 'notas']) datos[k] = datos[k].trim()
    try {
      const pedido = crearPedido(datos)
      window.open(enlaceWhatsApp(config.whatsapp, mensajeWhatsApp(pedido)), '_blank', 'noopener')
      onListo(pedido)
    } catch (x) { setFalla(x.message) }
  }
  const campo = (k) => ({ name: k, value: f[k], onChange: (e) => poner({ [k]: e.target.value }), 'aria-invalid': !!errores[k] || undefined, 'aria-describedby': errores[k] ? `e-${k}` : undefined })

  return (
    <form className="pedido" id="pedido" ref={form} onSubmit={enviar} noValidate>
      <div className="rincon"><div className="rincon-fijo">
        <Escena pizarraId={pizarraId} texto={f.texto.trim() ? f.texto : OCASIONES[f.ocasion].ejemplo} tenue={!f.texto.trim()} extras={activos} globos={f.globos} lugarGlobos={f.lugarGlobos} flor={flor} temporada={temporada} cotas />
        <div className="papel" aria-label="Presupuesto">
          <ul>{pre.lineas.map((l) => <li key={l.id}><span>{l.nombre}</span><span>{gs(l.precio)}</span></li>)}
            <li className="aparte"><span>Envío y retiro</span><span>Lo cotiza Ñande</span></li></ul>
          <p className="suma"><span>Subtotal</span><span aria-hidden="true"><Monto valor={pre.subtotal} />{!pre.completo && ' +'}</span><span className="oculto" aria-live="polite">{gs(pre.subtotal)}</span></p>
        </div>
      </div></div>

      <div className="pasos">
        <h2>Armá la tuya</h2>
        <p className="intro">Elegí la pizarra, sumale lo que quieras y escribí el texto. Del diseño se encarga Ñande.</p>

        <section><h3>¿Qué pizarra querés?</h3>
          <label className="campo"><span>Modelo y tamaño</span><select name="pizarraId" value={pizarraId} onChange={(e) => onPizarra(e.target.value)}>{PIZARRAS.map((p) => <option key={p.id} value={p.id}>{p.grupo}, {medida(p)}, {gs(config.precios[p.id])}</option>)}</select></label>
          <p className="ayuda"><a href="#modelos">Comparar todas las pizarras y precios</a></p>
        </section>

        <section><h3>¿Cuándo es el evento?</h3>
          <div className="fila">
            <label className="campo"><span>Fecha</span><input type="date" min={hoy()} {...campo('fecha')} /><Error id="e-fecha">{errores.fecha}</Error></label>
            <label className="campo"><span>Hora en que tiene que estar lista, opcional</span><input type="time" {...campo('hora')} /></label>
          </div>
          <label className="tilde"><input type="checkbox" checked={f.fechaEstimada} onChange={(e) => poner({ fechaEstimada: e.target.checked })} />Todavía es una fecha estimada</label>
        </section>

        <section><h3>¿Qué festejan y qué va a decir?</h3>
          <fieldset className="campo"><legend>Ocasión</legend><div className="opciones">
            {Object.entries(OCASIONES).map(([id, o]) => <label key={id} className="opcion"><input type="radio" name="ocasion" checked={f.ocasion === id} onChange={() => poner({ ocasion: id })} /><span>{o.nombre}</span></label>)}
          </div></fieldset>
          <label className="campo"><span>Texto de la pizarra</span><textarea rows="4" maxLength="140" placeholder={OCASIONES[f.ocasion].ejemplo} {...campo('texto')} /><Error id="e-texto">{errores.texto}</Error></label>
          <p className="ayuda">Lo que ves en la pizarra es una idea. Ñande hace el diseño y te lo presenta antes de pintarlo.</p>
        </section>

        <section><h3>¿Le sumamos algo?</h3>
          <div className="extras">{Object.entries(EXTRAS).filter(([id]) => config.extras[id].activo).map(([id, x]) => (
            <label key={id} className="extra"><input type="checkbox" name={`extra-${id}`} checked={!!d.extras[id]} onChange={(e) => poner({ extras: { ...d.extras, [id]: e.target.checked } })} />
              <span><b>{x.nombre}</b><small>{id === 'cestos' ? `Flores de ${TEMPORADAS[temporada]}, elegís cuáles.` : x.detalle}</small><i>{gs(config.extras[id].precio)}</i></span></label>))}</div>
          {activos.cestos && <fieldset className="campo colores-globos"><legend>Flores de {TEMPORADAS[temporada]}, {d.fecha ? 'la temporada de tu evento' : 'la temporada actual'}</legend>
            <div className="ramos">{['', ...flores].map((id) => <label key={id} className="ramo"><input type="radio" name="flor" checked={flor === id} onChange={() => poner({ flor: id })} /><span><img src={`./3d/${id ? `flor-${id}` : `cesto-${temporada}`}.webp`} alt="" />{id ? FLORES[id] : 'Mezcla'}</span></label>)}</div>
            {!d.fecha && <p className="ayuda">Si elegís la fecha del evento, te mostramos las flores de esa temporada.</p>}</fieldset>}
          {activos.globos && <fieldset className="campo colores-globos"><legend>Colores de los globos, hasta {MAX_GLOBOS}</legend>
            <div className="colores">{Object.entries(GLOBOS).map(([id, c]) => { const si = d.globos.includes(id); return (
              <label key={id} className="color"><input type="checkbox" name="globos" checked={si} disabled={!si && d.globos.length >= MAX_GLOBOS} onChange={() => elegirGlobo(id)} /><span style={{ '--c': c.hex }} /><small>{c.nombre}</small></label>) })}</div>
            {d.globos.length >= MAX_GLOBOS && <p className="ayuda">Para cambiar un color, primero sacá uno de los elegidos.</p>}
            <Error>{errores.globos}</Error></fieldset>}
          {activos.globos && <fieldset className="campo colores-globos"><legend>¿Dónde van los globos?</legend><div className="opciones">
            {Object.entries(LUGAR_GLOBOS).map(([id, n]) => <label key={id} className="opcion"><input type="radio" name="lugarGlobos" checked={f.lugarGlobos === id} onChange={() => poner({ lugarGlobos: id })} /><span>{n}</span></label>)}
          </div></fieldset>}
        </section>

        <section><h3>¿Tenés una foto de ejemplo?</h3>
          <p className="ayuda antes">Es opcional. Sirve para entender tu gusto, no para copiarla igual. También podés subir un logo.</p>
          <div className="fotos-ejemplo">
            {d.ejemplos.map((x, i) => <figure key={i}><img src={x.src} alt={`Ejemplo ${i + 1}: ${x.nombre}`} /><button type="button" className="enlace" aria-label={`Quitar ejemplo ${i + 1}`} onClick={() => poner({ ejemplos: d.ejemplos.filter((_, n) => n !== i) })}>Quitar</button></figure>)}
            {d.ejemplos.length < MAX_FOTOS && <label className="subir">Subir fotos<small>Hasta {MAX_FOTOS}</small><input type="file" multiple accept="image/png,image/jpeg,image/webp" onChange={subirFotos} /></label>}
          </div><Error>{errorFoto}</Error>
        </section>

        <section><h3>¿Dónde la llevamos?</h3>
          <Mapa punto={f.punto} ciudad={f.ciudad} onPunto={(punto) => poner({ punto, ciudad: sugerirCiudad(punto) })} />
          <div className="fila">
            <label className="campo"><span>Ciudad</span><select {...campo('ciudad')}><option value="" disabled>Elegí la ciudad</option>{CIUDADES.map((c) => <option key={c}>{c}</option>)}<option>{FUERA}</option></select><Error id="e-ciudad">{errores.ciudad}</Error></label>
            <label className="campo ancho"><span>Dirección o salón, con una referencia</span><input maxLength="120" autoComplete="street-address" {...campo('direccion')} /><Error id="e-direccion">{errores.direccion}</Error></label>
          </div>
          <fieldset className="campo"><legend>¿Cómo es llegar hasta el lugar?</legend><div className="opciones">
            {Object.entries(ACCESOS).map(([id, n]) => <label key={id} className="opcion"><input type="radio" name="acceso" checked={f.acceso === id} onChange={() => poner({ acceso: id })} /><span>{n}</span></label>)}
          </div></fieldset>
          <p className="ayuda">Con esto Ñande cotiza el envío y el retiro.</p>
        </section>

        <section><h3>¿A quién le pasamos el presupuesto?</h3>
          <div className="fila">
            <label className="campo ancho"><span>Nombre</span><input maxLength="60" autoComplete="name" {...campo('nombre')} /><Error id="e-nombre">{errores.nombre}</Error></label>
            <label className="campo"><span>WhatsApp</span><input type="tel" maxLength="20" autoComplete="tel" placeholder="0981 123 456" {...campo('telefono')} /><Error id="e-telefono">{errores.telefono}</Error></label>
          </div>
          <label className="campo"><span>Algo más que tengamos que saber, opcional</span><textarea rows="2" maxLength="400" {...campo('notas')} /></label>
        </section>

        <button className="boton grande">Crear ticket y abrir WhatsApp</button>
        <Error>{falla}</Error>
        <p className="ayuda">Todavía no pagás ni reservás nada. Ñande te confirma la fecha y el total.</p>
      </div>
    </form>
  )
}
