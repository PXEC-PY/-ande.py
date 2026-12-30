import { useEffect, useId, useState } from 'react'
import { COLORES, LETRAS, medida, pizarraPorId } from '../datos/catalogo.js'

const lienzo = document.createElement('canvas').getContext('2d')
const ancho100 = (texto, familia, peso) => { lienzo.font = `${peso} 100px "${familia}"`; return lienzo.measureText(texto).width }

/** Prueba 1, 2 y 3 líneas y se queda con la que permite la letra más grande que entra. */
function acomodar(texto, familia, peso, anchoMax, altoMax, tope, lineasMax = 3) {
  const palabras = texto.split(/\s+/).filter(Boolean)
  let mejor = { tam: 0, lineas: [] }
  const probar = (lineas) => {
    const w = Math.max(...lineas.map((l) => ancho100(l, familia, peso)))
    const tam = Math.min(tope, (anchoMax / w) * 100, altoMax / (lineas.length * 1.02))
    if (tam > mejor.tam + 0.01) mejor = { tam, lineas }
  }
  const partir = (desde, lineas) => {
    if (lineas.length === lineasMax - 1 || desde >= palabras.length) {
      probar(desde < palabras.length ? [...lineas, palabras.slice(desde).join(' ')] : lineas); return
    }
    for (let i = desde + 1; i <= palabras.length; i++) partir(i, [...lineas, palabras.slice(desde, i).join(' ')])
  }
  if (palabras.length) partir(0, [])
  return mejor
}

let fuentes
const cargarFuentes = () => (fuentes ??= Promise.all(Object.values(LETRAS).flatMap((l) => [
  document.fonts.load(`${l.peso} 40px "${l.principal}"`, 'Ñáa'), document.fonts.load(`${l.pesoApoyo ?? 400} 40px "${l.apoyo}"`, 'Ñáa'),
])))

const Flor = ({ x, y, r, c }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((a) => <path key={a} d={`M0 0C${-r * 0.7} ${-r * 0.5} ${-r * 0.5} ${-r * 1.2} 0 ${-r}C${r * 0.5} ${-r * 1.2} ${r * 0.7} ${-r * 0.5} 0 0`} transform={`rotate(${a})`} fill={c} fillOpacity=".8" stroke={c} strokeWidth=".8" />)}
    <circle r={r * 0.2} fill="#161614" /><circle r={r * 0.1} fill="#e5bd45" />
  </g>
)
const Hoja = ({ x, y, a, l = 13, c }) => <g transform={`translate(${x} ${y}) rotate(${a})`}><path d={`M0 0C${l * 0.3} ${-l * 0.4} ${l * 0.8} ${-l * 0.3} ${l} 0C${l * 0.8} ${l * 0.3} ${l * 0.3} ${l * 0.4} 0 0`} fill={c} fillOpacity=".7" /><path d={`M0 0H${l}`} stroke="#161614" strokeWidth=".7" /></g>
// Ramo pensado en una esquina de 100 × 100, con el origen en la esquina superior izquierda
const Ramo = ({ c, h }) => (
  <g fill="none">
    <path d="M6 88C2 50 10 12 90 5" stroke={h} strokeWidth="1.6" />
    {[[5, 78, -50], [5, 74, -125], [6, 56, -35], [12, 38, -140], [52, 9, 40], [66, 7, -35], [74, 6, 38], [87, 5, 5], [6, 88, 80]].map(([x, y, a], i) => <Hoja key={i} x={x} y={y} a={a} c={h} />)}
    <Flor x={25} y={24} r={17} c={c} /><Flor x={48} y={16} r={9} c={c} /><Flor x={12} y={52} r={10} c={c} />
  </g>
)
const Voluta = ({ c }) => (
  <g fill="none" stroke={c} strokeWidth="2" strokeLinecap="round">
    <path d="M4 60V26C4 10 12 4 28 4H60" /><path d="M4 40C14 40 24 34 22 24C20 16 11 19 14 25" /><path d="M40 4C40 14 34 24 24 22" /><path d="M60 4C66 4 68 11 62 11" /><path d="M4 60C4 66 11 68 11 62" />
  </g>
)
const estrella = 'M0-10L2.6-3.2L9.6-3L4 1.4L6 8.4L0 4.3L-6 8.4L-4 1.4L-9.6-3L-2.6-3.2Z'

export default function Pizarra({ p, cotas = true }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const [, listo] = useState(false)
  useEffect(() => { let vivo = true; cargarFuentes().then(() => vivo && listo(true)); return () => { vivo = false } }, [])

  const { alto: H, ancho: W, marco, forma } = pizarraPorId(p.pizarraId)
  const letra = LETRAS[p.letra], color = COLORES[p.colorLetra].hex, deco = COLORES[p.colorDeco].hex
  const grande = W > H
  // Todas las verticales comparten escala: se nota cuál es más grande
  const vbW = grande ? W + 40 : 128, vbH = grande ? H + 34 : 200
  const x0 = (vbW - W) / 2 + (cotas ? 6 : 0), y0 = vbH - 20 - H

  const g = 4 // grosor del marco
  const lado = forma === 'colgante' ? 10 : g
  const pan = { x: x0 + lado, y: y0 + (forma === 'colgante' ? 12 : g), w: W - lado * 2 }
  pan.h = H * (forma === 'gigante' ? 0.88 : forma === 'colgante' ? 0.86 : 0.88) - (pan.y - y0)

  // --- Contenido, en una columna centrada ---
  const conMarco = p.decoracion === 'volutas' || p.decoracion === 'flores'
  const util = { w: pan.w * (grande ? 0.86 : p.decoracion === 'volutas' ? 0.74 : p.decoracion === 'estrellas' ? 0.76 : 0.84), h: pan.h * (p.decoracion === 'flores' && !grande ? 0.68 : conMarco ? 0.8 : 0.86) }
  if (grande && p.decoracion === 'flores') util.w = pan.w * 0.66
  const may = (t) => (letra.mayus ? t.toLocaleUpperCase('es') : t)
  const filas = []
  if (p.logo) {
    const h = Math.min(util.h * 0.2, (util.w * 0.7) / p.logo.proporcion)
    filas.push({ tipo: 'logo', h, w: h * p.logo.proporcion })
  }
  if (p.decoracion === 'corona') filas.push({ tipo: 'corona', h: Math.min(util.h * 0.13, util.w * 0.3) })
  const pesoApoyo = letra.pesoApoyo ?? 400
  const apoyo = (t) => {
    if (!t) return
    const a = acomodar(t, letra.apoyo, pesoApoyo, util.w * 0.92, util.h * 0.13, util.h * 0.1, 2)
    filas.push({ tipo: 'texto', ...a, familia: letra.apoyo, peso: pesoApoyo, h: a.tam * a.lineas.length, c: deco })
  }
  apoyo(p.arriba)
  const usado = filas.reduce((s, f) => s + f.h, 0) + (p.abajo ? util.h * 0.13 : 0) + util.h * 0.04 * (filas.length + 1)
  const pr = acomodar(may(p.principal || ' '), letra.principal, letra.peso, util.w, (util.h - usado) * 0.94, util.h * 0.34)
  if (pr.lineas.length) filas.push({ tipo: 'texto', ...pr, familia: letra.principal, peso: letra.peso, h: pr.tam * 1.02 * pr.lineas.length, c: color, tenue: p.esEjemplo })
  apoyo(p.abajo)
  const sep = util.h * 0.04
  const total = filas.reduce((s, f) => s + f.h, 0) + sep * (filas.length - 1)
  const cx = pan.x + pan.w / 2
  let y = pan.y + (pan.h - total) / 2
  for (const f of filas) { f.y = y; y += f.h + sep }

  const e = Math.min(pan.w, pan.h) * 0.0044 * (grande ? 1.05 : 1.2) // escala de adornos de 100 u.
  const esquinas = (n) => [[pan.x + 1.5, pan.y + 1.5, 1, 1], [pan.x + pan.w - 1.5, pan.y + pan.h - 1.5, -1, -1], [pan.x + pan.w - 1.5, pan.y + 1.5, -1, 1], [pan.x + 1.5, pan.y + pan.h - 1.5, 1, -1]].slice(0, n)
  const madera = `url(#m${uid})`
  const texto = [p.arriba, p.principal, p.abajo].filter(Boolean).join(', ')

  return (
    <svg className="pizarra" viewBox={`0 0 ${vbW} ${vbH}`} role="img" aria-label={`Vista previa: ${texto}. Pizarra de ${medida({ alto: H, ancho: W })}`}>
      <defs>
        <linearGradient id={`m${uid}`} x1="0" x2="1" y1="0" y2="1">
          {marco === 'madera' ? <><stop stopColor="#c98a45" /><stop offset=".5" stopColor="#a9692c" /><stop offset="1" stopColor="#8a5222" /></> : <><stop stopColor="#33322f" /><stop offset="1" stopColor="#0f0f0e" /></>}
        </linearGradient>
        <filter id={`t${uid}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="r" />
          <feDisplacementMap in="SourceGraphic" in2="r" scale=".55" result="d" />
          <feColorMatrix in="r" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.35" result="g" />
          <feComposite in="d" in2="g" operator="in" />
        </filter>
        {p.logo && <mask id={`l${uid}`} maskUnits="userSpaceOnUse" x={pan.x} y={pan.y} width={pan.w} height={pan.h}>
          {filas.filter((f) => f.tipo === 'logo').map((f) => <image key="l" href={p.logo.silueta} x={cx - f.w / 2} y={f.y} width={f.w} height={f.h} />)}
        </mask>}
        <clipPath id={`c${uid}`}><rect x={pan.x} y={pan.y} width={pan.w} height={pan.h} /></clipPath>
      </defs>

      <ellipse cx={x0 + W / 2} cy={y0 + H} rx={W * 0.62} ry="3.4" fill="#23211c" opacity=".28" />
      {forma === 'caballete' && <path d={`M${x0 + W * 0.3} ${y0 + H * 0.85}L${x0 + W * 0.34} ${y0 + H - 3}M${x0 + W * 0.7} ${y0 + H * 0.85}L${x0 + W * 0.66} ${y0 + H - 3}`} stroke={marco === 'madera' ? '#6d4019' : '#0f0f0e'} strokeWidth="3" />}
      {/* postes y marco */}
      <path d={`M${x0 + g / 2} ${y0}V${y0 + H}M${x0 + W - g / 2} ${y0}V${y0 + H}`} stroke={madera} strokeWidth={g} />
      <path fill={marco === 'madera' ? '#a9692c' : '#1b1b19'} d={`M${x0} ${y0}h${g}v${H}h${-g}zM${x0 + W - g} ${y0}h${g}v${H}h${-g}z`} />
      <rect x={x0} y={y0} width={W} height={g} fill={madera} />
      {forma === 'colgante'
        ? <><path d={`M${pan.x + 8} ${y0 + g}v${pan.y - y0 - g}M${pan.x + pan.w - 8} ${y0 + g}v${pan.y - y0 - g}`} stroke="#d8c39c" strokeWidth="1" /><rect x={x0} y={y0 + H * 0.93} width={W} height={g} fill={madera} /></>
        : <rect x={x0} y={pan.y + pan.h} width={W} height={g} fill={madera} />}
      <rect x={pan.x} y={pan.y} width={pan.w} height={pan.h} fill="#161614" />

      <g clipPath={`url(#c${uid})`}>
        <g filter={`url(#t${uid})`}>
          {/* rect transparente: fija el área del filtro para que la textura no salte al escribir */}
          <rect x={pan.x} y={pan.y} width={pan.w} height={pan.h} fill="none" />
          {p.decoracion === 'flores' && esquinas(2).map(([x, yy, a, b], i) => <g key={i} transform={`translate(${x} ${yy}) scale(${a * e} ${b * e})`}><Ramo c={deco} h={p.colorDeco === 'verde' ? COLORES.blanco.hex : COLORES.verde.hex} /></g>)}
          {p.decoracion === 'volutas' && <>
            {esquinas(4).map(([x, yy, a, b], i) => <g key={i} transform={`translate(${x} ${yy}) scale(${a * e} ${b * e})`}><Voluta c={deco} /></g>)}
            <path d={`M${pan.x + 72 * e} ${pan.y + 3.2}H${pan.x + pan.w - 72 * e}M${pan.x + 72 * e} ${pan.y + pan.h - 3.2}H${pan.x + pan.w - 72 * e}M${pan.x + 3.2} ${pan.y + 72 * e}V${pan.y + pan.h - 72 * e}M${pan.x + pan.w - 3.2} ${pan.y + 72 * e}V${pan.y + pan.h - 72 * e}`} stroke={deco} strokeWidth=".7" />
          </>}
          {p.decoracion === 'estrellas' && [[.12, .07, 1], [.86, .1, .7], [.5, .05, .5], [.06, .3, .4], [.94, .34, .4], [.07, .84, .6], [.94, .8, .4], [.16, .93, .6], [.84, .93, 1], [.52, .96, .5]].map(([a, b, k], i) => <path key={i} d={estrella} fill={deco} transform={`translate(${pan.x + a * pan.w} ${pan.y + b * pan.h}) rotate(${i * 17}) scale(${k * Math.min(pan.w, pan.h) * 0.007})`} />)}
          {filas.map((f, i) => {
            if (f.tipo === 'logo') return p.colorLogo === 'original' ? null : <rect key={i} x={cx - f.w / 2} y={f.y} width={f.w} height={f.h} fill={COLORES[p.colorLogo].hex} mask={`url(#l${uid})`} />
            if (f.tipo === 'corona') return <g key={i} transform={`translate(${cx} ${f.y}) scale(${f.h / 50})`} fill="none" stroke={deco} strokeWidth="2.6" strokeLinejoin="round"><path d="M-46 14L-34 42H34L46 14L22 28L0 4L-22 28Z" /><path d="M-34 48H34" /><circle cx="-46" cy="10" r="3" fill={deco} /><circle cx="46" cy="10" r="3" fill={deco} /><circle cy="0" r="3" fill={deco} /></g>
            return f.lineas.map((l, n) => <text key={`${i}-${n}`} x={cx} y={f.y + f.tam * (0.82 + n * 1.02)} fontSize={f.tam} fontFamily={`"${f.familia}"`} fontWeight={f.peso} textAnchor="middle" fill={f.c} opacity={f.tenue ? 0.5 : 1}>{l}</text>)
          })}
        </g>
        {p.logo && p.colorLogo === 'original' && filas.filter((f) => f.tipo === 'logo').map((f) => <image key="o" href={p.logo.original} x={cx - f.w / 2} y={f.y} width={f.w} height={f.h} />)}
      </g>

      {cotas && <g className="cotas" stroke="currentColor" strokeWidth=".5" fill="none">
        <path d={`M${x0 - 9} ${y0}h6M${x0 - 9} ${y0 + H}h6M${x0 - 6} ${y0}V${y0 + H}`} />
        <path d={`M${x0} ${y0 + H + 5}v6M${x0 + W} ${y0 + H + 5}v6M${x0} ${y0 + H + 8}H${x0 + W}`} />
        <text transform={`translate(${x0 - 9} ${y0 + H / 2}) rotate(-90)`} textAnchor="middle" fontSize={grande ? 7.5 : 6}>{H} cm</text>
        <text x={x0 + W / 2} y={y0 + H + (grande ? 16.5 : 15.5)} textAnchor="middle" fontSize={grande ? 7.5 : 6}>{W} cm</text>
      </g>}
    </svg>
  )
}
