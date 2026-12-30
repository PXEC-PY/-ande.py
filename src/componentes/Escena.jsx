import { useId, useState } from 'react'
import { GLOBOS, medida, pizarraPorId } from '../datos/catalogo.js'
import { Tablero, useFuentes } from './Pizarra.jsx'

const FLORES = ['#efe6d6', '#d99a86', '#c9973f']
const Flor = ({ x, y, r, c }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy={-r * 0.58} rx={r * 0.36} ry={r * 0.56} transform={`rotate(${a})`} fill={c} stroke="#5a3a20" strokeOpacity=".25" strokeWidth=".3" />)}
    <circle r={r * 0.3} fill="#7a4b22" />
  </g>
)
const Hoja = ({ x, y, a, l }) => <path transform={`translate(${x} ${y}) rotate(${a})`} d={`M0 0C${l * 0.3} ${-l * 0.32} ${l * 0.8} ${-l * 0.24} ${l} 0C${l * 0.8} ${l * 0.24} ${l * 0.3} ${l * 0.32} 0 0`} fill="#71815c" />

function Cesto({ x, base, k, demora = 0, trama }) {
  return (
    <g className="cae" style={{ animationDelay: `${demora}s` }}><g transform={`translate(${x} ${base}) scale(${k})`}>
      <ellipse rx="19" ry="3" cy="0" fill="#2a1c10" opacity=".28" />
      {[-150, -128, -105, -88, -72, -50, -28].map((a, i) => <Hoja key={a} x={(i - 3) * 3} y={-22} a={a} l={27 - Math.abs(i - 3) * 2} />)}
      {[[-13, -33, 7, 0], [0, -43, 8.5, 1], [13, -34, 7.5, 2], [-5, -28, 6, 2], [7, -26, 6, 0], [-17, -25, 5, 1], [18, -24, 5, 1]].map(([a, b, r, c], i) => <Flor key={i} x={a} y={b} r={r} c={FLORES[c]} />)}
      <path d="M-19-22H19L14 0H-14Z" fill="#b98a54" /><path d="M-19-22H19L14 0H-14Z" fill={`url(#${trama})`} />
      <rect x="-20.5" y="-24.5" width="41" height="4.6" rx="2.3" fill="#94683a" />
    </g></g>
  )
}

// Columna de globos: x, y (sobre el piso) y radio
const RACIMO = [[-15, 13, 13], [9, 12, 12], [27, 11, 10], [-3, 28, 13], [20, 29, 12], [-20, 34, 10], [6, 46, 12], [25, 48, 10], [-9, 55, 10], [15, 64, 11], [0, 73, 9], [21, 80, 8.5], [9, 90, 8], [-17, 5, 5.5], [36, 27, 6], [-12, 71, 5]]
function Globos({ x, base, colores, k }) {
  const [rotos, setRotos] = useState([])
  const pinchar = (i) => { if (rotos.includes(i)) return; setRotos((r) => [...r, i]); setTimeout(() => setRotos((r) => r.filter((n) => n !== i)), 1400) }
  return (
    <g transform={`translate(${x} ${base}) scale(${k})`}>
      <ellipse cx="7" rx="36" ry="3.4" fill="#2a1c10" opacity=".28" />
      {RACIMO.map(([a, b, r], i) => {
        const c = GLOBOS[colores[i % colores.length]].hex
        return (
          <g key={i} className="sube" style={{ animationDelay: `${i * 0.05}s` }}><g className="flota" style={{ animationDelay: `${-i * 0.7}s` }}>
            <g className={rotos.includes(i) ? 'globo roto' : 'globo'} style={{ transformOrigin: `${a}px ${-b}px` }} onClick={() => pinchar(i)}>
              <ellipse cx={a} cy={-b} rx={r * 0.94} ry={r} fill={c} className="tinte" />
              <ellipse cx={a} cy={-b} rx={r * 0.94} ry={r} fill="url(#brillo-globo)" />
            </g></g></g>)
      })}
    </g>
  )
}

function Luces({ x, y, W, H }) {
  const top = y - 3, izq = x - 4, der = x + W + 4, baja = y + H * 0.72, paños = Math.max(2, Math.round(W / 38))
  const puntos = []
  for (let i = 0; i < 6; i++) puntos.push([izq - Math.sin(i) * 1.6, baja - (i * (baja - top)) / 6])
  for (let p = 0; p < paños; p++) for (let i = 0; i < 4; i++) { const t = i / 4; puntos.push([izq + ((p + t) * (der - izq)) / paños, top + Math.sin(t * Math.PI) * 9]) }
  for (let i = 0; i <= 6; i++) puntos.push([der + Math.sin(i) * 1.6, top + (i * (baja - top)) / 6])
  return (
    <g className="luces">
      <polyline points={puntos.map((p) => p.join()).join(' ')} fill="none" stroke="#4b3420" strokeWidth=".7" />
      {puntos.map(([a, b], i) => <g key={i} className="foco" style={{ animationDelay: `${i * 0.035}s, ${1 + (i % 7) * 0.6}s` }}><circle cx={a} cy={b} r="8" fill="url(#halo)" /><circle cx={a} cy={b} r="1.7" fill="#ffe2a0" /></g>)}
    </g>
  )
}

/** El rincón del evento: pared, piso, pizarra y lo que se le va sumando. */
export default function Escena({ pizarraId, texto, tenue, extras = {}, globos = [], escribir, cotas }) {
  useFuentes()
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pz = pizarraPorId(pizarraId), { alto: H, ancho: W } = pz
  const grande = W > H
  const vbW = grande ? 340 : 210, vbH = grande ? 250 : 222
  const base = vbH - 26, x = (vbW - W) / 2, y = base - H
  const colores = globos.length ? globos : ['beige', 'blanco']
  const lista = Object.keys(extras).filter((k) => extras[k]).join(', ')
  return (
    <svg className="escena" data-noche={!!extras.luces} viewBox={`0 0 ${vbW} ${vbH}`} preserveAspectRatio="xMidYMax meet" role="img"
      aria-label={`Vista de la pizarra de ${medida(pz)} que dice: ${texto.replace(/\n/g, ', ')}${lista ? `. Con ${lista}` : ''}`}>
      <defs>
        <pattern id={`tabla${u}`} width="34" height="400" patternUnits="userSpaceOnUse"><rect width="34" height="400" fill="#f1e9db" /><path d="M0 0V400" stroke="#e2d5bf" strokeWidth=".8" /><path d="M9 0C11 120 7 240 10 400M23 0C21 160 25 260 22 400" stroke="#ece2d1" strokeWidth=".6" fill="none" /></pattern>
        <pattern id={`piso${u}`} width="120" height="22" patternUnits="userSpaceOnUse" y={base - 12}><rect width="120" height="22" fill="#a97f57" /><path d="M0 0H120M0 11H120M34 0V11M92 11V22" stroke="#7d5735" strokeWidth=".8" /><path d="M4 5C30 3 60 8 118 5M2 17C40 14 70 20 116 16" stroke="#936a45" strokeWidth=".6" fill="none" /></pattern>
        <pattern id={`trama${u}`} width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.2H3M3 3.7H6" stroke="#7d5530" strokeWidth="1.3" /></pattern>
        <radialGradient id="halo"><stop stopColor="#ffd27a" stopOpacity=".75" /><stop offset="1" stopColor="#ffb84d" stopOpacity="0" /></radialGradient>
        <radialGradient id={`foco${u}`}><stop stopColor="#ffc56b" stopOpacity=".6" /><stop offset="1" stopColor="#ffb14a" stopOpacity="0" /></radialGradient>
        <radialGradient id="brillo-globo" cx=".34" cy=".28" r=".8"><stop stopColor="#fff" stopOpacity=".75" /><stop offset=".28" stopColor="#fff" stopOpacity=".12" /><stop offset=".7" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1c0f06" stopOpacity=".32" /></radialGradient>
      </defs>
      <rect x="-2500" y="-2000" width="5400" height={2000 + base - 12} fill={`url(#tabla${u})`} />
      <rect x="-2500" y={base - 12} width="5400" height="900" fill={`url(#piso${u})`} />
      <rect x="-2500" y={base - 18} width="5400" height="6" fill="#fbf7ef" /><rect x="-2500" y={base - 12} width="5400" height="2" fill="#5b3b20" opacity=".35" />
      <rect className="penumbra" x="-2500" y="-2000" width="5400" height="4000" fill="#22150b" />
      <ellipse className="resplandor" cx={vbW / 2} cy={y + H * 0.4} rx={W * 0.95 + 40} ry={H * 0.75} fill={`url(#foco${u})`} />

      {extras.alfombra && <g className="desenrolla" style={{ transformOrigin: `${vbW / 2}px ${base + 3}px` }}>
        <ellipse cx={vbW / 2} cy={base + 3.6} rx={W / 2 + 44} ry="13.5" fill="#6b4a2c" opacity=".45" />
        {[['#d9c19a', 1], ['#c4a67a', 0.86], ['#e3cfab', 0.74], ['#b7966a', 0.56], ['#dcc6a0', 0.45]].map(([c, r], i) => <ellipse key={i} cx={vbW / 2} cy={base + 2.6} rx={(W / 2 + 44) * r} ry={13 * r} fill={c} />)}
      </g>}
      <Tablero pizarraId={pizarraId} x={x} base={base} texto={texto} tenue={tenue} escribir={escribir} />
      {extras.luces && <Luces x={x} y={y} W={W} H={H} />}
      {extras.globos && <Globos x={x + W + (grande ? 12 : 13)} base={base + 7} colores={colores} k={grande ? 1.15 : 0.95} />}
      {extras.cestos && <><Cesto x={x - (grande ? 14 : 15)} base={base + 7} k={1.12} trama={`trama${u}`} /><Cesto x={x + W * (grande ? 0.12 : 0.2)} base={base + 13} k={0.7} demora={0.18} trama={`trama${u}`} /></>}
      {cotas && <text className="cota" x={vbW / 2} y={Math.max(12, y - 9)} textAnchor="middle" fontSize={grande ? 9 : 7}>{medida(pz).replace(' × ', ' de alto × ').replace(' m', ' de ancho, en metros')}</text>}
    </svg>
  )
}
