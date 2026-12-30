import { useRef, useState } from 'react'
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

export default function Inicio() {
  const [pedido, setPedido] = useState(null)
  const [foto, setFoto] = useState(0)
  const visor = useRef(null)
  const mover = (n) => setFoto((i) => (i + n + FOTOS.length) % FOTOS.length)
  return (
    <>
      <header className="cabecera" id="inicio">
        <nav><a href="#inicio" className="marca"><img src="./logo-palabra.png" alt="Ñande" /></a><a href="#trabajos">Trabajos</a><a href="#pasos">Cómo funciona</a></nav>
        <div className="portada">
          <div className="portada-texto">
            <h1>Arte y calidez para tus eventos</h1>
            <p>Alquilá una pizarra pintada a mano para tu cumpleaños, boda, show o fiesta.</p>
            <a className="boton grande" href="#pedido">Armar mi pizarra</a>
          </div>
          <img className="portada-foto" src="./fotos/buen-viaje-espana.jpg" alt={FOTOS[0][2]} />
          <img className="portada-foto baja" src="./fotos/mis-ultimos-20s.jpg" alt={FOTOS[4][2]} />
        </div>
      </header>
      <main>
        {pedido ? <Ticket pedido={pedido} onOtro={() => { setPedido(null); requestAnimationFrame(() => document.getElementById('pedido')?.scrollIntoView()) }} /> : <Pedido onListo={setPedido} />}

        <section className="como" id="pasos"><h2>Cómo funciona</h2>
          <ol>
            <li><b>Armás tu pizarra</b>Elegís fecha, tamaño, texto, estilo y lugar de entrega.</li>
            <li><b>Recibís un ticket</b>Lo mandás por WhatsApp y Ñande confirma precio y fecha.</li>
            <li><b>Ves el diseño</b>Te presentamos la primera versión y podés pedir hasta 3 modificaciones.</li>
            <li><b>Llega a tu evento</b>La entregamos y, cuando termina, la retiramos.</li>
          </ol>
        </section>

        <section className="trabajos" id="trabajos"><h2>Pizarras que ya hicimos</h2>
          <div className="fotos">{FOTOS.map(([a, t, alt], i) => <button key={a} onClick={() => { setFoto(i); visor.current.showModal() }} aria-label={`Ampliar: ${t}`}><img src={`./fotos/${a}.jpg`} alt={alt} loading="lazy" /><span>{t}</span></button>)}</div>
        </section>
      </main>
      <dialog ref={visor} className="visor" aria-label="Foto ampliada" onClick={(e) => e.target === visor.current && visor.current.close()} onKeyDown={(e) => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1) }}>
        <img src={`./fotos/${FOTOS[foto][0]}.jpg`} alt={FOTOS[foto][2]} />
        <div><button className="boton claro" onClick={() => mover(-1)}>Anterior</button><span>{FOTOS[foto][1]}</span><button className="boton claro" onClick={() => mover(1)}>Siguiente</button><button className="boton claro" onClick={() => visor.current.close()}>Cerrar</button></div>
      </dialog>
      <footer><img src="./logo.png" alt="Ñande, el arte de lo nuestro" /><a href="https://www.instagram.com/nande_py_/" target="_blank" rel="noreferrer">@nande_py_ en Instagram</a></footer>
    </>
  )
}
