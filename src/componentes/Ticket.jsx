import { useEffect, useRef } from 'react'
import { enlaceWhatsApp, mensajeWhatsApp, resumen } from '../logica/pedido.js'
import { useDatos } from '../logica/almacen.js'
import { gs } from '../logica/precio.js'
import Pizarra from './Pizarra.jsx'

export default function Ticket({ pedido, onOtro }) {
  const { config } = useDatos()
  const titulo = useRef(null)
  useEffect(() => { titulo.current.focus({ preventScroll: true }); document.getElementById('ticket').scrollIntoView() }, [])
  return (
    <section className="ticket-zona" id="ticket">
      <div className="ticket">
        <div className="ticket-pizarra"><Pizarra p={pedido} cotas={false} /></div>
        <div className="ticket-datos">
          <h2 ref={titulo} tabIndex={-1}>Tu pedido ya tiene ticket</h2>
          <p className="ticket-id">{pedido.id}</p>
          <p>Mandá el mensaje que se abrió en WhatsApp. Con este número, Ñande encuentra tu pedido y sigue la charla con vos.</p>
          <dl className="datos">{resumen(pedido).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            <div className="total"><dt>Total estimado</dt><dd>{gs(pedido.precio.total)}</dd></div></dl>
          <div className="acciones no-imprimir">
            <a className="boton" target="_blank" rel="noreferrer" href={enlaceWhatsApp(config.whatsapp, mensajeWhatsApp(pedido))}>Abrir WhatsApp de nuevo</a>
            <button className="boton claro" onClick={() => window.print()}>Imprimir ticket</button>
            <button className="enlace" onClick={onOtro}>Hacer otro pedido</button>
          </div>
        </div>
      </div>
    </section>
  )
}
