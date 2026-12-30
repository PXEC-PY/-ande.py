import { useEffect, useRef, useState } from 'react'
import { INCLUIDAS } from '../logica/pedido.js'
import { quieto, useVisible } from '../logica/visible.js'
import Escena from './Escena.jsx'
import Modelos from './Modelos.jsx'
import Pedido from './Pedido.jsx'
import Ticket from './Ticket.jsx'

const FOTOS = [
  ['buen-viaje-espana', 'España te espera', 'Pizarra de madera con flores y abanico para una despedida a España'],
  ['mascaras-gabriella-17', 'Noche de máscaras', 'Pizarra colgante con una máscara veneciana, luces y globos'],
  ['happy-birthday-ali', 'Happy birthday Ali', 'Pizarra de marco negro con flores lilas y hojas verdes'],
  ['dap-diseno-arte', 'Diseño, arte y publicidad', 'Tres pizarras con letras y dibujos de tiza en un evento'],
  ['mis-ultimos-20s', 'Mis últimos 20', 'Pizarra con corona dorada y letras rojas, junto a globos'],
  ['buen-viaje-london', 'London is calling', 'Pizarra negra con el London Eye y el Big Ben dibujados'],
  ['mascaras-gabriella-detalle', 'La máscara, de cerca', 'Detalle de la máscara veneciana dibujada a mano'],
  ['vamos-paraguay', 'Vamos Paraguay', 'Pizarra con pelota y bandera paraguaya, junto a globos'],
]

/** Portada: el rincón se arma solo y al final se prenden las luces. Después las maneja quien mira. */
function Portada() {
  const [paso, setPaso] = useState(() => (quieto() ? 4 : 0))
  const [luces, setLuces] = useState(false)
  useEffect(() => {
    if (quieto()) return
    const t = [1900, 2400, 2900].map((ms, i) => setTimeout(() => setPaso(i + 1), ms))
    t.push(setTimeout(() => setLuces(true), 4100))
    return () => t.forEach(clearTimeout)
  }, [])
  return (
    <header className="portada" id="inicio" data-noche={luces}>
      <nav><a href="#inicio" className="marca"><img src="./logo-palabra.png" alt="Ñande" /></a><a href="#trabajos">Trabajos</a><a href="#modelos">Precios</a></nav>
      <div className="portada-escena"><Escena pizarraId="madera-150" texto={'Bienvenidos\na la\nfiesta'} escribir extras={{ alfombra: paso > 0, cestos: paso > 1, globos: paso > 2, luces }} globos={['dorado', 'blanco']} temporada="primavera" /></div>
      <div className="portada-texto">
        <h1>Arte y calidez para tus eventos</h1>
        <p>Pizarras pintadas a mano para alquilar. Elegí la tuya, sumale luces, flores o globos y pedí tu presupuesto.</p>
        <div className="acciones"><a className="boton grande" href="#pedido">Armar mi pizarra</a>
          <button className="llave" role="switch" aria-checked={luces} onClick={() => setLuces(!luces)}><i aria-hidden="true" />{luces ? 'Apagar las luces' : 'Prender las luces'}</button></div>
      </div>
    </header>
  )
}

function Como() {
  const [ref, visto] = useVisible()
  return (
    <section className={visto ? 'como visto' : 'como'} id="pasos" ref={ref}><div className="como-pizarra"><h2>Cómo funciona</h2>
      <ol>
        <li><b>Armás tu pizarra</b>Elegís modelo, texto y lo que quieras sumarle.</li>
        <li><b>Mandás el ticket</b>Llega por WhatsApp y Ñande cotiza el envío y el retiro.</li>
        <li><b>Ves el diseño</b>Una vista previa digital, con hasta {INCLUIDAS} modificaciones.</li>
        <li><b>Disfrutás tu evento</b>La llevamos lista y después la retiramos.</li>
      </ol></div>
    </section>
  )
}

export default function Inicio() {
  const [pedido, setPedido] = useState(null)
  const [pizarraId, setPizarraId] = useState('madera-150')
  const [foto, setFoto] = useState(0)
  const visor = useRef(null)
  const mover = (n) => setFoto((i) => (i + n + FOTOS.length) % FOTOS.length)
  const irAlPedido = () => requestAnimationFrame(() => document.getElementById('pedido')?.scrollIntoView())
  return (
    <>
      <Portada />
      <main>
        <section className="trabajos" id="trabajos"><h2>Pizarras que ya hicimos</h2>
          <div className="fotos">{FOTOS.map(([a, t, alt], i) => <button key={a} onClick={() => { setFoto(i); visor.current.showModal() }} aria-label={`Ampliar: ${t}`}><img src={`./fotos/${a}.jpg`} alt={alt} loading="lazy" /><span>{t}</span></button>)}</div>
        </section>
        {pedido ? <Ticket pedido={pedido} onOtro={() => { setPedido(null); irAlPedido() }} /> : <Pedido pizarraId={pizarraId} onPizarra={setPizarraId} onListo={setPedido} />}
        <Modelos elegida={pizarraId} onElegir={(id) => { setPizarraId(id); setPedido(null); irAlPedido() }} />
        <Como />

      </main>
      <dialog ref={visor} className="visor" aria-label="Foto ampliada" onClick={(e) => e.target === visor.current && visor.current.close()} onKeyDown={(e) => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1) }}>
        <img src={`./fotos/${FOTOS[foto][0]}.jpg`} alt={FOTOS[foto][2]} />
        <div><button className="boton claro" onClick={() => mover(-1)}>Anterior</button><span>{FOTOS[foto][1]}</span><button className="boton claro" onClick={() => mover(1)}>Siguiente</button><button className="boton claro" onClick={() => visor.current.close()}>Cerrar</button></div>
      </dialog>
      <footer><img src="./logo.png" alt="Ñande, el arte de lo nuestro" /><a href="https://www.instagram.com/nande_py_/" target="_blank" rel="noreferrer">@nande_py_ en Instagram</a><p className="prueba">Versión de prueba con precios de muestra. <a href="#/panel">Panel de Ñande</a></p></footer>
    </>
  )
}
