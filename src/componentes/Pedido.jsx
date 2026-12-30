import { useMemo, useRef, useState } from 'react'
import { COLORES, DECORACIONES, LETRAS, OCASIONES, PIZARRAS, medida } from '../datos/catalogo.js'
import { calcular, gs } from '../logica/precio.js'
import { crearPedido, useDatos } from '../logica/almacen.js'
import { CIUDADES, FUERA, sugerirCiudad } from '../logica/zonas.js'
import { enlaceWhatsApp, mensajeWhatsApp, telefonoPy } from '../logica/pedido.js'
import { procesarLogo } from '../logica/logo.js'
import Pizarra from './Pizarra.jsx'
import Mapa from './Mapa.jsx'

const hoy = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
const VACIO = {
  fecha: '', fechaEstimada: false, ocasion: 'cumple', pizarraId: 'madera-150', arriba: OCASIONES.cumple.arriba, principal: '', abajo: '',
  letra: 'tiza', colorLetra: 'blanco', decoracion: 'flores', colorDeco: 'dorado', logo: null, colorLogo: 'blanco',
  punto: null, ciudad: '', direccion: '', nombre: '', telefono: '', notas: '',
}
const grupos = [...new Set(PIZARRAS.map((p) => p.grupo))]

function Colores({ nombre, titulo, valor, onChange, original }) {
  return (
    <fieldset className="campo"><legend>{titulo}</legend>
      <div className="colores">
        {original && <label className="opcion chica"><input type="radio" name={nombre} checked={valor === 'original'} onChange={() => onChange('original')} /><span>Colores originales</span></label>}
        {Object.entries(COLORES).map(([id, c]) => (
          <label key={id} className="color" title={c.nombre}><input type="radio" name={nombre} checked={valor === id} onChange={() => onChange(id)} aria-label={c.nombre} /><span style={{ background: c.hex }} /></label>
        ))}
        <span className="color-nombre">{COLORES[valor]?.nombre}</span>
      </div>
    </fieldset>
  )
}
const Error = ({ id, children }) => (children ? <p className="error" id={id}>{children}</p> : null)

export default function Pedido({ onListo }) {
  const { config } = useDatos()
  const [f, setF] = useState(VACIO)
  const [errores, setErrores] = useState({})
  const [errorLogo, setErrorLogo] = useState('')
  const [falla, setFalla] = useState('')
  const form = useRef(null)
  const poner = (c) => { setF((a) => ({ ...a, ...c })); setErrores((e) => { const n = { ...e }; for (const k in c) delete n[k]; return n }) }
  const precio = useMemo(() => calcular(f, config), [f.pizarraId, f.ciudad, config]) // eslint-disable-line
  const oc = OCASIONES[f.ocasion]
  const previa = { ...f, principal: f.principal.trim() || oc.ejemplo, esEjemplo: !f.principal.trim() }

  const elegirOcasion = (id) => poner({ ocasion: id, ...(f.arriba === oc.arriba ? { arriba: OCASIONES[id].arriba } : {}) })
  const subirLogo = async (e) => {
    const a = e.target.files[0]; e.target.value = ''
    if (!a) return
    setErrorLogo('')
    try { poner({ logo: await procesarLogo(a) }) } catch (x) { setErrorLogo(x.message) }
  }

  const enviar = (e) => {
    e.preventDefault(); setFalla('')
    const n = {}
    if (!f.fecha) n.fecha = 'Elegí la fecha del evento.'
    else if (f.fecha < hoy()) n.fecha = 'Esa fecha ya pasó. Elegí una desde hoy.'
    if (!f.principal.trim()) n.principal = 'Escribí el texto principal de la pizarra.'
    if (!f.ciudad) n.ciudad = 'Marcá el lugar en el mapa o elegí la ciudad.'
    if (!f.direccion.trim()) n.direccion = 'Escribí la dirección o el nombre del salón.'
    if (!f.nombre.trim()) n.nombre = 'Escribí tu nombre.'
    if (!telefonoPy(f.telefono)) n.telefono = 'Escribí un celular de Paraguay, por ejemplo 0981 123 456.'
    setErrores(n)
    const primero = Object.keys(n)[0]
    if (primero) { form.current.querySelector(`[name="${primero}"]`)?.focus(); return }
    const datos = { ...f, telefono: telefonoPy(f.telefono), precio }
    for (const k of ['arriba', 'principal', 'abajo', 'direccion', 'nombre', 'notas']) datos[k] = datos[k].trim()
    try {
      const pedido = crearPedido(datos)
      window.open(enlaceWhatsApp(config.whatsapp, mensajeWhatsApp(pedido)), '_blank', 'noopener')
      onListo(pedido)
    } catch (x) { setFalla(x.message) }
  }
  const campo = (k) => ({ name: k, value: f[k], onChange: (e) => poner({ [k]: e.target.value }), 'aria-invalid': !!errores[k] || undefined, 'aria-describedby': errores[k] ? `e-${k}` : undefined })

  return (
    <form className="pedido" id="pedido" ref={form} onSubmit={enviar} noValidate>
      <div className="pared">
        <div className="pared-fija">
          <Pizarra p={previa} />
          <dl className="cuenta" aria-live="polite">
            <div><dt>Alquiler <small>(ejemplo)</small></dt><dd>{gs(precio.alquiler)}</dd></div>
            <div><dt>Envío{precio.zona && `, ${precio.zona.toLowerCase()} en ${precio.transporte}`} <small>(ejemplo)</small></dt><dd>{f.ciudad ? gs(precio.envio) : 'Falta la ubicación'}</dd></div>
            <div className="total"><dt>Total estimado</dt><dd>{f.ciudad ? gs(precio.total) : gs(precio.alquiler) + ' + envío'}</dd></div>
          </dl>
        </div>
      </div>

      <div className="pasos">
        <h2>Armá tu pizarra</h2>
        <p className="intro">Es una vista aproximada. Después Ñande prepara el diseño final y te lo presenta.</p>

        <section><h3>¿Cuándo es el evento?</h3>
          <div className="fila">
            <label className="campo"><span>Fecha</span><input type="date" min={hoy()} {...campo('fecha')} /><Error id="e-fecha">{errores.fecha}</Error></label>
            <label className="tilde"><input type="checkbox" checked={f.fechaEstimada} onChange={(e) => poner({ fechaEstimada: e.target.checked })} />Todavía es una fecha estimada</label>
          </div>
          <fieldset className="campo"><legend>Ocasión</legend><div className="opciones">
            {Object.entries(OCASIONES).map(([id, o]) => <label key={id} className="opcion"><input type="radio" name="ocasion" checked={f.ocasion === id} onChange={() => elegirOcasion(id)} /><span>{o.nombre}</span></label>)}
          </div></fieldset>
        </section>

        <section><h3>¿Qué pizarra querés?</h3>
          {grupos.map((g) => <fieldset key={g} className="campo"><legend>{g}</legend><div className="opciones medidas">
            {PIZARRAS.filter((p) => p.grupo === g).map((p) => (
              <label key={p.id} className="opcion medida"><input type="radio" name="pizarraId" checked={f.pizarraId === p.id} onChange={() => poner({ pizarraId: p.id })} />
                <span><i style={{ width: p.ancho / 5, height: p.alto / 5 }} className={p.marco} aria-hidden="true" /><b>{medida(p)}</b>{gs(config.precios[p.id])}</span></label>
            ))}
          </div></fieldset>)}
        </section>

        <section><h3>¿Qué va a decir?</h3>
          <label className="campo"><span>Frase de arriba, opcional</span><input maxLength="40" {...campo('arriba')} /></label>
          <label className="campo"><span>Texto principal</span><input maxLength="50" placeholder={`Ej.: ${oc.ejemplo}`} {...campo('principal')} /><Error id="e-principal">{errores.principal}</Error></label>
          <label className="campo"><span>Frase de abajo, opcional</span><input maxLength="50" placeholder={`Ej.: ${oc.abajo}`} {...campo('abajo')} /></label>
          <fieldset className="campo"><legend>Tipo de letra</legend><div className="opciones letras">
            {Object.entries(LETRAS).map(([id, l]) => <label key={id} className="opcion"><input type="radio" name="letra" checked={f.letra === id} onChange={() => poner({ letra: id })} /><span style={{ fontFamily: `"${l.principal}"`, fontWeight: l.peso }}>{l.nombre}</span></label>)}
          </div></fieldset>
          <Colores nombre="colorLetra" titulo="Color de la letra" valor={f.colorLetra} onChange={(c) => poner({ colorLetra: c })} />
        </section>

        <section><h3>¿Con decoración?</h3>
          <fieldset className="campo"><legend>Dibujo</legend><div className="opciones">
            {Object.entries(DECORACIONES).map(([id, n]) => <label key={id} className="opcion"><input type="radio" name="decoracion" checked={f.decoracion === id} onChange={() => poner({ decoracion: id })} /><span>{n}</span></label>)}
          </div></fieldset>
          <Colores nombre="colorDeco" titulo="Color del dibujo y las frases" valor={f.colorDeco} onChange={(c) => poner({ colorDeco: c })} />
        </section>

        <section><h3>¿Querés agregar un logo?</h3>
          <div className="fila logo-fila">
            <label className="boton claro subir">{f.logo ? 'Cambiar logo' : 'Subir logo'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={subirLogo} /></label>
            {f.logo ? <><span className="archivo">{f.logo.nombre}</span><button type="button" className="enlace" onClick={() => poner({ logo: null })}>Quitar</button></> : <span className="ayuda">Es opcional. PNG, JPG o WEBP.</span>}
          </div>
          <Error>{errorLogo}</Error>
          {f.logo && <Colores nombre="colorLogo" titulo="Color del logo" valor={f.colorLogo} original onChange={(c) => poner({ colorLogo: c })} />}
        </section>

        <section><h3>¿Dónde la entregamos?</h3>
          <Mapa punto={f.punto} ciudad={f.ciudad} onPunto={(punto) => poner({ punto, ciudad: sugerirCiudad(punto) })} />
          <div className="fila">
            <label className="campo"><span>Ciudad</span><select {...campo('ciudad')}><option value="" disabled>Elegí la ciudad</option>{CIUDADES.map((c) => <option key={c}>{c}</option>)}<option>{FUERA}</option></select><Error id="e-ciudad">{errores.ciudad}</Error></label>
            <label className="campo ancho"><span>Dirección o salón, con una referencia</span><input maxLength="120" autoComplete="street-address" {...campo('direccion')} /><Error id="e-direccion">{errores.direccion}</Error></label>
          </div>
          {f.punto && f.ciudad && <p className="ayuda">La ciudad se calcula según el punto que marcaste. Si no es correcta, cambiala.</p>}
          {f.ciudad && precio.envio === null && <p className="nota">Para este lugar y tamaño, Ñande te cotiza el envío por WhatsApp.</p>}
        </section>

        <section><h3>¿A quién contactamos?</h3>
          <div className="fila">
            <label className="campo ancho"><span>Nombre</span><input maxLength="60" autoComplete="name" {...campo('nombre')} /><Error id="e-nombre">{errores.nombre}</Error></label>
            <label className="campo"><span>WhatsApp</span><input type="tel" maxLength="20" autoComplete="tel" placeholder="0981 123 456" {...campo('telefono')} /><Error id="e-telefono">{errores.telefono}</Error></label>
          </div>
          <label className="campo"><span>Algo más que tengamos que saber, opcional</span><textarea rows="3" maxLength="400" {...campo('notas')} /></label>
        </section>

        <button className="boton grande">Crear ticket y abrir WhatsApp</button>
        <Error>{falla}</Error>
        <p className="ayuda">El total es estimado. Ñande lo confirma con vos antes de reservar la fecha.</p>
      </div>
    </form>
  )
}
