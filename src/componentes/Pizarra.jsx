import { useEffect, useId, useState } from 'react'
import { pizarraPorId } from '../datos/catalogo.js'

const TIZA = '#f4f1ea', DORADO = '#e6c063'
// Mezcla de letras como en las pizarras reales. Es solo una idea: el diseño lo hace Ñande.
const ESTILOS = [
  { fam: 'Caveat Brush', peso: 400, c: TIZA },
  { fam: 'Kaushan Script', peso: 400, c: DORADO },
  { fam: 'Amatic SC', peso: 700, c: TIZA, mayus: true },
]
const lienzo = document.createElement('canvas').getContext('2d')
const ancho100 = (t, e) => { lienzo.font = `${e.peso} 100px "${e.fam}"`; return lienzo.measureText(t).width || 1 }

/** Reparte palabras en hasta n renglones parejos. */
function partir(texto, n) {
  const w = texto.split(/\s+/).filter(Boolean)
  let mejor = [texto], costo = Infinity
  const ir = (i, filas) => {
    if (filas.length === n - 1 || i >= w.length) {
      const f = i < w.length ? [...filas, w.slice(i).join(' ')] : filas
      const c = Math.max(...f.map((l) => l.length)) + f.length * 1.5
      if (c < costo) { costo = c; mejor = f }
      return
    }
    for (let j = i + 1; j <= w.length; j++) ir(j, [...filas, w.slice(i, j).join(' ')])
  }
  if (w.length > 1 && w.length <= 24) ir(0, [])
  return mejor
}
function componer(texto, w, h) {
  let lineas = texto.split('\n').map((l) => l.trim()).filter(Boolean)
  if (lineas.length === 1) lineas = partir(lineas[0], 4)
  lineas = lineas.flatMap((l) => (l.length > 20 ? partir(l, 2) : [l]))
  const filas = lineas.map((l, i) => {
    const e = ESTILOS[lineas.length === 1 ? 1 : i % 3], t = e.mayus ? l.toLocaleUpperCase('es') : l
    return { t, e, tam: Math.min(h * (l.length <= 5 && i < lineas.length - 1 ? 0.16 : 0.27), (w / ancho100(t, e)) * 100) }
  })
  const alto = () => filas.reduce((s, f) => s + f.tam * 1.06, 0)
  const k = Math.min(1, h / alto())
  filas.forEach((f) => { f.tam *= k })
  let y = (h - alto()) / 2
  for (const f of filas) { f.y = y + f.tam * 0.82; y += f.tam * 1.06 }
  return filas
}

let fuentes
const cargar = () => (fuentes ??= Promise.all(ESTILOS.map((e) => document.fonts.load(`${e.peso} 40px "${e.fam}"`, 'Ñáa'))))
export function useFuentes() {
  const [, listo] = useState(false)
  useEffect(() => { let vivo = true; cargar().then(() => vivo && listo(true)); return () => { vivo = false } }, [])
}

const Esquina = () => <path d="M4 60V26C4 10 12 4 28 4H60M4 40C14 40 24 34 22 24C20 16 11 19 14 25M40 4C40 14 34 24 24 22" fill="none" stroke={TIZA} strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" />

/** Dibuja la pizarra dentro de un svg. x = borde izquierdo, base = línea del piso, en cm. */
export function Tablero({ pizarraId, x, base, texto = '', tenue = false, escribir = false }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { alto: H, ancho: W, marco, forma } = pizarraPorId(pizarraId)
  const y = base - H, g = 4, colg = forma === 'colgante'
  const lado = colg ? 10 : g
  const p = { x: x + lado, y: y + (colg ? 13 : g), w: W - lado * 2 }
  p.h = H * (colg ? 0.85 : 0.88) - (p.y - y)
  const m = { x: p.w * 0.09, y: p.h * 0.1 }
  const filas = texto.trim() ? componer(texto, p.w - m.x * 2, p.h - m.y * 2) : []
  const e = Math.min(p.w, p.h) * 0.0032
  const palo = marco === 'madera' ? '#9c6433' : '#1d1b19', viga = `url(#m${u})`
  return (
    <g>
      <defs>
        <linearGradient id={`m${u}`} x1="0" x2="1" y1="0" y2="1">{marco === 'madera' ? <><stop stopColor="#c08a50" /><stop offset="1" stopColor="#8a5528" /></> : <><stop stopColor="#3a3733" /><stop offset="1" stopColor="#131211" /></>}</linearGradient>
        <filter id={`t${u}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="r" />
          <feDisplacementMap in="SourceGraphic" in2="r" scale=".55" result="d" />
          <feColorMatrix in="r" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 2.35" result="g" />
          <feComposite in="d" in2="g" operator="in" />
        </filter>
      </defs>
      <ellipse cx={x + W / 2} cy={base} rx={W * 0.58} ry="3.2" fill="#2a1c10" opacity=".3" />
      {forma === 'caballete' && <path d={`M${x + W * 0.3} ${y + H * 0.85}L${x + W * 0.34} ${base - 3}M${x + W * 0.7} ${y + H * 0.85}L${x + W * 0.66} ${base - 3}`} stroke={marco === 'madera' ? '#65401f' : '#0f0e0d'} strokeWidth="3" />}
      <path fill={palo} d={`M${x} ${y}h${g}v${H}h${-g}zM${x + W - g} ${y}h${g}v${H}h${-g}z`} />
      <rect x={x} y={y} width={W} height={g} fill={viga} />
      <g className={colg ? 'cuelga' : undefined} style={colg ? { transformOrigin: `${x + W / 2}px ${y + g}px` } : undefined}>
        {colg && <path d={`M${p.x + 8} ${y + g}v${p.y - y - g}M${p.x + p.w - 8} ${y + g}v${p.y - y - g}`} stroke="#8d6b43" strokeWidth="1.2" />}
        <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="#191816" />
        <g filter={`url(#t${u})`}>
          <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" />
          {[[p.x + 2, p.y + 2, 1, 1], [p.x + p.w - 2, p.y + 2, -1, 1], [p.x + 2, p.y + p.h - 2, 1, -1], [p.x + p.w - 2, p.y + p.h - 2, -1, -1]].map(([a, b, sx, sy], i) => <g key={i} transform={`translate(${a} ${b}) scale(${sx * e} ${sy * e})`}><Esquina /></g>)}
          {filas.map((f, i) => <text key={i} className={escribir ? 'escribe' : undefined} style={escribir ? { animationDelay: `${0.5 + i * 0.55}s` } : undefined} x={p.x + p.w / 2} y={p.y + m.y + f.y} fontSize={f.tam} fontFamily={`"${f.e.fam}"`} fontWeight={f.e.peso} textAnchor="middle" fill={f.e.c} opacity={tenue ? 0.5 : 1}>{f.t}</text>)}
        </g>
      </g>
      <rect x={x} y={colg ? y + H * 0.93 : p.y + p.h} width={W} height={g} fill={viga} />
    </g>
  )
}

/** Pizarra suelta, recortada justo a su medida. Sirve para comparar tamaños. */
export default function Pizarra({ pizarraId, texto }) {
  useFuentes()
  const pz = pizarraPorId(pizarraId)
  return (
    <svg className="suelta" style={{ '--alto': pz.alto + 6, '--ancho': pz.ancho + 12 }} viewBox={`-6 0 ${pz.ancho + 12} ${pz.alto + 6}`} aria-hidden="true">
      <Tablero pizarraId={pizarraId} x={0} base={pz.alto + 2} texto={texto} />
    </svg>
  )
}
