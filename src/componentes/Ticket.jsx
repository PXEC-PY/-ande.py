import { useEffect, useRef } from 'react'
import { enlaceWhatsApp, mensajeWhatsApp, resumen } from '../logica/pedido.js'
import { useDatos } from '../logica/almacen.js'
import { gs } from '../logica/precio.js'
import Escena from './Escena.jsx'

export default function Ticket({ pedido: p, onOtro }) {
  const { config } = useDatos()
  const titulo = useRef(null)
  useEffect(() => { titulo.current.focus({ preventScroll: true }); document.getElementById('ticket').scrollIntoView() }, [])
  return (
    <section className="ticket-zona" id="ticket">
      <div className="ticket">
        <div className="ticket-escena"><Escena pizarraId={p.pizarraId} texto={p.texto} extras={p.extras} globos={p.globos} lugarGlobos={p.lugarGlobos} flor={p.flor} temporada={p.temporada} /></div>
        <div className="ticket-datos">
          <h2 ref={titulo} tabIndex={-1}>Tu pedido ya tiene ticket</h2>
          <p className="ticket-id">{p.id}</p>
          <p>Mandá el mensaje que se abrió en WhatsApp. Con este número, Ñande encuentra tu pedido y te responde con el total.</p>
          <dl className="datos">{resumen(p).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <dl className="datos cuentas">{p.presupuesto.lineas.map((l) => <div key={l.id}><dt>{l.nombre}</dt><dd>{gs(l.precio)}</dd></div>)}
            <div><dt>Envío y retiro</dt><dd>Lo cotiza Ñande</dd></div>
            <div className="total"><dt>Subtotal</dt><dd>{gs(p.presupuesto.subtotal)}</dd></div></dl>
          <div className="acciones no-imprimir">
            <a className="boton" target="_blank" rel="noreferrer" href={enlaceWhatsApp(config.whatsapp, mensajeWhatsApp(p))}>Abrir WhatsApp de nuevo</a>
            <button className="boton claro" onClick={() => window.print()}>Imprimir ticket</button>
            <button className="enlace" onClick={onOtro}>Hacer otro pedido</button>
          </div>
        </div>
      </div>
    </section>
  )
}
