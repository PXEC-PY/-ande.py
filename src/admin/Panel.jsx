import { useState } from 'react'
import { PIZARRAS, medida, pizarraPorId } from '../datos/catalogo.js'
import { borrarTodo, cambiarPedido, guardarConfig, useDatos } from '../logica/almacen.js'
import { ESTADOS, INCLUIDAS, choques, enlaceWhatsApp, fechaLarga, limpiarId, nombreVersion, resumen } from '../logica/pedido.js'
import { gs } from '../logica/precio.js'
import Pizarra from '../componentes/Pizarra.jsx'

const enlaceSeguro = (t) => { try { const u = new URL(t.trim()); return u.protocol === 'https:' ? u.href : '' } catch { return '' } }
const soloNumero = (t) => { const d = t.replace(/\D/g, ''); return d === '' ? null : Number(d) }

function Detalle({ p, todos, volver }) {
  const [enlace, setEnlace] = useState(''), [error, setError] = useState('')
  const [final, setFinal] = useState(String(p.precioFinal ?? p.precio.total ?? ''))
  const e = ESTADOS[p.estado], otros = choques(p, todos), abierto = !['cerrado', 'cancelado'].includes(p.estado)
  const hechas = Math.max(0, p.versiones.length - 1)
  const agregar = (ev) => {
    ev.preventDefault()
    const url = enlaceSeguro(enlace)
    if (!url) return setError('Pegá el enlace completo de Canva, empezando con https://')
    cambiarPedido(p.id, { versiones: [...p.versiones, { url, fecha: new Date().toISOString() }] }); setEnlace(''); setError('')
  }
  const saludo = `Hola ${p.nombre}, te escribimos de Ñande por tu ticket *${p.id}*.`
  const enviarVersion = (v, i) => enlaceWhatsApp(p.telefono, `${saludo}\n${nombreVersion(i)}: ${v.url}`)
  return (
    <article className="detalle">
      <button className="enlace volver" onClick={volver}>Volver a la lista</button>
      <header><div><h2>{p.id}</h2><p>{p.nombre}, +{p.telefono}</p></div><span className={`estado ${p.estado}`}>{e.nombre}</span></header>
      {otros.length > 0 && abierto && <p className="nota">Esta misma pizarra ya está tomada para ese día en {otros.map((o) => o.id).join(', ')}. Revisá si tenés otra unidad.</p>}
      <div className="acciones">
        <a className="boton" href={enlaceWhatsApp(p.telefono, saludo)} target="_blank" rel="noreferrer">Escribir por WhatsApp</a>
        {e.sigue && <button className="boton claro" disabled={p.estado === 'confirmado' && !p.versiones.length} onClick={() => cambiarPedido(p.id, { estado: e.sigue })}>{e.accion}</button>}
        {abierto && <button className="enlace" onClick={() => window.confirm(`¿Cancelar el pedido ${p.id}?`) && cambiarPedido(p.id, { estado: 'cancelado' })}>Cancelar pedido</button>}
      </div>
      {p.estado === 'confirmado' && !p.versiones.length && <p className="ayuda">Para aprobar el diseño, primero cargá una versión.</p>}
      <div className="detalle-cuerpo">
        <div className="detalle-pizarra"><Pizarra p={p} /></div>
        <div>
          <h3>Lo que pidió</h3>
          <dl className="datos">{resumen(p).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}{p.notas && <div><dt>Notas</dt><dd>{p.notas}</dd></div>}</dl>
          <p className="enlaces">
            {p.punto && <a href={`https://www.google.com/maps?q=${p.punto.lat},${p.punto.lng}`} target="_blank" rel="noreferrer">Ver el punto en Google Maps</a>}
            {p.logo && <a href={p.logo.original} download={`logo-${p.id}.webp`}>Descargar el logo</a>}
          </p>
          <h3>Precio</h3>
          <dl className="datos"><div><dt>Alquiler</dt><dd>{gs(p.precio.alquiler)}</dd></div><div><dt>Envío en {p.precio.transporte}</dt><dd>{gs(p.precio.envio)}</dd></div><div><dt>Total estimado</dt><dd>{gs(p.precio.total)}</dd></div></dl>
          <form className="fila" onSubmit={(ev) => { ev.preventDefault(); cambiarPedido(p.id, { precioFinal: soloNumero(final) }) }}>
            <label className="campo"><span>Precio final acordado (Gs.)</span><input inputMode="numeric" value={final} onChange={(ev) => setFinal(ev.target.value)} /></label>
            <button className="boton claro">Guardar precio</button>
          </form>
          {p.precioFinal !== null && <p className="ayuda">Guardado: {gs(p.precioFinal)}</p>}
          <h3>Diseños de Canva</h3>
          <p>{p.versiones.length === 0 ? 'Todavía no cargaste la primera presentación.' : hechas >= INCLUIDAS ? 'Ya usó las 3 modificaciones incluidas. Si pide otra, acordá el costo antes.' : `Usó ${hechas} de ${INCLUIDAS} modificaciones.`}</p>
          <ol className="versiones">{p.versiones.map((v, i) => <li key={i}><a href={v.url} target="_blank" rel="noreferrer">{nombreVersion(i)}</a><span>{new Date(v.fecha).toLocaleDateString('es-PY')}</span><a href={enviarVersion(v, i)} target="_blank" rel="noreferrer">Enviar por WhatsApp</a></li>)}</ol>
          {['nuevo', 'confirmado'].includes(p.estado) && <form className="fila" onSubmit={agregar}>
            <label className="campo ancho"><span>Enlace de {nombreVersion(p.versiones.length).toLowerCase()}</span><input value={enlace} onChange={(ev) => setEnlace(ev.target.value)} placeholder="https://www.canva.com/…" /></label>
            <button className="boton claro">Cargar diseño</button>{error && <p className="error">{error}</p>}
          </form>}
        </div>
      </div>
    </article>
  )
}

function Precios({ config }) {
  const [c, setC] = useState(config), [aviso, setAviso] = useState('')
  const cambiar = (n) => { setC(n); setAviso('') }
  const num = (v, f, et) => <input aria-label={et} inputMode="numeric" value={v ?? ''} placeholder="A cotizar" onChange={(e) => f(soloNumero(e.target.value))} />
  const guardar = (e) => {
    e.preventDefault()
    const w = c.whatsapp.replace(/\D/g, '')
    if (w && !/^\d{10,15}$/.test(w)) return setAviso('El WhatsApp tiene que llevar el código de país, por ejemplo 595981123456.')
    try { guardarConfig({ ...c, whatsapp: w }); setC({ ...c, whatsapp: w }); setAviso('Cambios guardados. La web ya usa estos valores.') } catch (x) { setAviso(x.message) }
  }
  return (
    <form className="precios" onSubmit={guardar}>
      <p className="nota">Los valores que vienen cargados son de ejemplo. Si dejás un precio vacío, la web muestra "A cotizar".</p>
      <label className="campo"><span>WhatsApp de Ñande que recibe los pedidos</span><input inputMode="tel" value={c.whatsapp} placeholder="595981123456" onChange={(e) => cambiar({ ...c, whatsapp: e.target.value })} /></label>
      <h3>Pizarras</h3>
      <div className="tabla"><table><thead><tr><th>Pizarra</th><th>Alquiler (Gs.)</th><th>Se lleva en</th></tr></thead><tbody>{PIZARRAS.map((p) => <tr key={p.id}><td>{p.grupo}, {medida(p)}</td>
        <td>{num(c.precios[p.id], (v) => cambiar({ ...c, precios: { ...c.precios, [p.id]: v } }), `Alquiler de ${p.grupo} ${medida(p)}`)}</td>
        <td><select aria-label={`Transporte de ${p.grupo} ${medida(p)}`} value={c.transporte[p.id]} onChange={(e) => cambiar({ ...c, transporte: { ...c.transporte, [p.id]: e.target.value } })}><option value="auto">Auto</option><option value="camioncito">Camioncito</option></select></td></tr>)}</tbody></table></div>
      <h3>Tarifa de envío por zona</h3>
      <div className="tabla"><table><thead><tr><th>Zona</th><th>En auto (Gs.)</th><th>En camioncito (Gs.)</th></tr></thead><tbody>{Object.entries(c.zonas).map(([id, z]) => <tr key={id}><td>{z.nombre}</td>
        {['auto', 'camioncito'].map((t) => <td key={t}>{num(z[t], (v) => cambiar({ ...c, zonas: { ...c.zonas, [id]: { ...z, [t]: v } } }), `${z.nombre} en ${t}`)}</td>)}</tr>)}</tbody></table></div>
      <h3>Qué ciudad va en cada zona</h3>
      <div className="ciudades">{Object.entries(c.ciudadZona).map(([ciudad, z]) => <label key={ciudad} className="campo"><span>{ciudad}</span><select value={z} onChange={(e) => cambiar({ ...c, ciudadZona: { ...c.ciudadZona, [ciudad]: e.target.value } })}>{Object.entries(c.zonas).map(([id, x]) => <option key={id} value={id}>{x.nombre}</option>)}<option value="">A cotizar</option></select></label>)}</div>
      <div className="acciones"><button className="boton">Guardar cambios</button><button type="button" className="enlace" onClick={() => { if (window.confirm('¿Borrar todos los pedidos de prueba y volver a los valores de ejemplo?')) { borrarTodo(); window.location.reload() } }}>Reiniciar la demo</button></div>
      <p role="status">{aviso}</p>
    </form>
  )
}

export default function Panel() {
  const { pedidos, config } = useDatos()
  const [vista, setVista] = useState('pedidos'), [abierto, setAbierto] = useState(null), [busca, setBusca] = useState(''), [estado, setEstado] = useState('')
  const q = busca.trim().toLowerCase(), qid = limpiarId(busca), qtel = busca.replace(/\D/g, '').replace(/^0/, '')
  const lista = pedidos.filter((p) => (!estado || p.estado === estado) && (!q || (qid && limpiarId(p.id).includes(qid)) || p.nombre.toLowerCase().includes(q) || (qtel.length > 3 && p.telefono.includes(qtel))))
  const p = pedidos.find((x) => x.id === abierto)
  const buscar = (e) => { e.preventDefault(); if (lista.length === 1) setAbierto(lista[0].id) }
  return (
    <div className="panel">
      <header className="panel-cabecera"><img src="./logo-palabra.png" alt="Ñande" /><nav>
        <button aria-current={vista === 'pedidos' ? 'page' : undefined} onClick={() => { setVista('pedidos'); setAbierto(null) }}>Pedidos</button>
        <button aria-current={vista === 'precios' ? 'page' : undefined} onClick={() => setVista('precios')}>Precios y envíos</button></nav></header>
      <main>
        {vista === 'precios' ? <><h1>Precios y envíos</h1><Precios config={config} /></> : p ? <Detalle key={p.id} p={p} todos={pedidos} volver={() => setAbierto(null)} /> : <>
          <h1>Pedidos</h1>
          <form className="buscador" onSubmit={buscar}>
            <label className="campo ancho"><span>Buscar por ticket, nombre o celular</span><input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="ND-7K4Q2M" autoFocus /></label>
            <label className="campo"><span>Estado</span><select value={estado} onChange={(e) => setEstado(e.target.value)}><option value="">Todos</option>{Object.entries(ESTADOS).map(([id, x]) => <option key={id} value={id}>{x.nombre}</option>)}</select></label>
            <button className="boton">Buscar</button>
          </form>
          {lista.length === 0 ? <p className="vacio">{pedidos.length ? 'Ningún pedido coincide. Revisá el número o cambiá el estado.' : <>Todavía no hay pedidos. <a href="#inicio">Hacé uno de prueba en la web</a> y aparece acá.</>}</p>
            : <div className="tabla"><table className="lista"><thead><tr><th>Ticket</th><th>Cliente</th><th>Evento</th><th>Pizarra</th><th>Total</th><th>Estado</th></tr></thead><tbody>{lista.map((x) => { const pz = pizarraPorId(x.pizarraId); return (
              <tr key={x.id} onClick={() => setAbierto(x.id)}><td><button className="enlace">{x.id}</button></td><td>{x.nombre}</td><td>{fechaLarga(x.fecha)}{x.fechaEstimada && ' (estimada)'}</td><td>{pz.grupo}, {medida(pz)}</td><td>{gs(x.precioFinal ?? x.precio.total)}</td><td><span className={`estado ${x.estado}`}>{ESTADOS[x.estado].nombre}</span></td></tr>) })}</tbody></table></div>}
        </>}
      </main>
    </div>
  )
}
