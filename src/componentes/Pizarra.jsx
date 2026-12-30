import { useEffect, useId, useState } from 'react'
import { pizarraPorId } from '../datos/catalogo.js'
import MEDIDAS from '../datos/medidas3d.json'

const RAD = Math.PI / 180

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

/** Una pieza renderizada en 3D. x, y = punto de apoyo en el piso, en cm. */
export function Pieza({ nombre, x = 0, y = 0, sx = 1, sy = sx, ...resto }) {
  const [a, b, w, h] = MEDIDAS[nombre]
  return <image href={`./3d/${nombre}.webp`} width={w} height={h} transform={`translate(${x} ${y}) scale(${sx} ${sy}) translate(${a} ${b})`} preserveAspectRatio="none" {...resto} />
}

/** Dónde queda la superficie para escribir: misma geometría que render/escena3d.py. */
function superficie({ alto: H, ancho: W, forma }) {
  if (forma === 'colgante') {
    const s8 = Math.sin(8 * RAD), c8 = Math.cos(8 * RAD), s12 = Math.sin(12 * RAD), c12 = Math.cos(12 * RAD)
    return { w: W - 15.4, h: H * 0.76 * c12, y: -((H * c8 - 10.7) * c12 + H * s8 * s12) }
  }
  const k = Math.cos((forma === 'gigante' ? 7 : 4) * RAD)
  return { w: W - 8.4, h: (H * 0.87 - 6.3) * k, y: -(H - 4.2) * k }
}

/** Pizarra renderizada con el texto en tiza encima. x = centro, base = línea de apoyo, en cm. */
export function Tablero({ pizarraId, x, base, texto = '', tenue = false, escribir = false, tapaArriba = false }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pz = pizarraPorId(pizarraId), s = superficie(pz)
  const p = { x: x - s.w / 2, y: base + s.y, w: s.w, h: s.h }
  const m = { x: p.w * 0.09, y: p.h * 0.09 }
  const t = tapaArriba ? { arriba: 13, der: pz.ancho > pz.alto ? 0 : 9 } : { arriba: 0, der: 0 }
  const filas = texto.trim() ? componer(texto, p.w - m.x * 2 - t.der, p.h - m.y * 2 - t.arriba) : []
  const e = Math.min(p.w, p.h) * 0.0032
  const esquinas = [[p.x + 2, p.y + 2, 1, 1], [p.x + p.w - 2, p.y + 2, -1, 1], [p.x + 2, p.y + p.h - 2, 1, -1], [p.x + p.w - 2, p.y + p.h - 2, -1, -1]]
  return (
    <g>
      <defs><filter id={`t${u}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="4" result="r" />
        <feDisplacementMap in="SourceGraphic" in2="r" scale=".7" result="d" />
        <feColorMatrix in="r" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.9 2.45" result="g" />
        <feComposite in="d" in2="g" operator="in" result="tiza" />
        <feGaussianBlur in="d" stdDeviation="1.1" result="polvo" /><feComponentTransfer in="polvo" result="polvo"><feFuncA type="linear" slope=".2" /></feComponentTransfer>
        <feMerge><feMergeNode in="polvo" /><feMergeNode in="tiza" /></feMerge>
      </filter></defs>
      <Pieza nombre={pizarraId} x={x} y={base} />
      <g filter={`url(#t${u})`}>
        <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" />
        {esquinas.slice(tapaArriba ? 2 : 0).map(([a, b, sx, sy], i) => <g key={i} transform={`translate(${a} ${b}) scale(${sx * e} ${sy * e})`}><Esquina /></g>)}
        {filas.map((f, i) => <text key={i} className={escribir ? 'escribe' : undefined} style={escribir ? { animationDelay: `${0.5 + i * 0.55}s` } : undefined} x={x - t.der / 2} y={p.y + m.y + t.arriba + f.y} fontSize={f.tam} fontFamily={`"${f.e.fam}"`} fontWeight={f.e.peso} textAnchor="middle" fill={f.e.c} opacity={tenue ? 0.55 : 1}>{f.t}</text>)}
      </g>
    </g>
  )
}

/** Pizarra suelta, a escala. Sirve para comparar tamaños. */
export default function Pizarra({ pizarraId, texto }) {
  useFuentes()
  const pz = pizarraPorId(pizarraId)
  return (
    <svg className="suelta" style={{ '--alto': pz.alto + 6, '--ancho': pz.ancho + 12 }} viewBox={`${-pz.ancho / 2 - 6} ${-pz.alto - 4} ${pz.ancho + 12} ${pz.alto + 6}`} aria-hidden="true">
      <Tablero pizarraId={pizarraId} x={0} base={0} texto={texto} />
    </svg>
  )
}
