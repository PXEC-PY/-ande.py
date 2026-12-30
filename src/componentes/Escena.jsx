import { useId } from 'react'
import { GLOBOS, medida, pizarraPorId } from '../datos/catalogo.js'
import { Pieza, Tablero, useFuentes } from './Pizarra.jsx'

/** Los globos están renderizados en gris: este filtro les da color y respeta sombras y brillos. */
function Tinte({ id, hex }) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const tabla = (v) => [0, v * 0.38, v * 0.8, Math.min(1, v * 1.06), 1].map((n) => n.toFixed(3)).join(' ')
  return <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB"><feComponentTransfer>
    <feFuncR type="table" tableValues={tabla(c[0])} /><feFuncG type="table" tableValues={tabla(c[1])} /><feFuncB type="table" tableValues={tabla(c[2])} /></feComponentTransfer></filter>
}

function Luces({ x, y, W, H, halo }) {
  const top = y - 2, izq = x - 3, der = x + W + 3, baja = y + H * 0.74, panos = Math.max(2, Math.round(W / 36))
  const puntos = []
  for (let i = 0; i < 7; i++) puntos.push([izq - Math.sin(i * 1.3) * 1.5, baja - (i * (baja - top)) / 7])
  for (let p = 0; p < panos; p++) for (let i = 0; i < 4; i++) { const t = i / 4; puntos.push([izq + ((p + t) * (der - izq)) / panos, top + Math.sin(t * Math.PI) * 9]) }
  for (let i = 0; i <= 7; i++) puntos.push([der + Math.sin(i * 1.3) * 1.5, top + (i * (baja - top)) / 7])
  const hilo = puntos.reduce((d, [a, b], i) => { if (!i) return `M${a} ${b}`; const [c, e] = puntos[i - 1]; return `${d}Q${(a + c) / 2} ${(b + e) / 2 + 1.6} ${a} ${b}` }, '')
  return (
    <g className="luces">
      <path d={hilo} fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1" transform="translate(1.2 1.4)" /><path d={hilo} fill="none" stroke="#2a1d12" strokeWidth=".75" />
      {puntos.map(([a, b], i) => <g key={i} className="foco" style={{ animationDelay: `${i * 0.035}s, ${1 + (i % 7) * 0.6}s` }}><circle cx={a} cy={b + 2.6} r="13" fill={`url(#${halo})`} /><Pieza nombre="foco" x={a} y={b} sx={1.02} /></g>)}
    </g>
  )
}

/** El rincón del evento, armado con piezas renderizadas en 3D que comparten luz, cámara y escala. */
export default function Escena({ pizarraId, texto, tenue, extras = {}, globos = [], lugarGlobos = 'abajo', flor = '', temporada = 'verano', escribir, cotas }) {
  useFuentes()
  const u = useId().replace(/[^a-zA-Z0-9]/g, '')
  const pz = pizarraPorId(pizarraId), { alto: H, ancho: W } = pz
  const grande = W > H
  const vbW = grande ? 350 : 222, vbH = grande ? 252 : 226
  const base = vbH - 30, cx = vbW / 2, izq = cx - W / 2, y = base - H
  const [c1, c2 = c1] = globos.length ? globos : ['blanco']
  const cesto = `cesto-${flor || temporada}`, arriba = lugarGlobos === 'arriba'
  const lista = Object.keys(extras).filter((k) => extras[k]).join(', ')
  return (
    <svg className="escena" data-noche={!!extras.luces} viewBox={`0 0 ${vbW} ${vbH}`} preserveAspectRatio="xMidYMax meet" role="img"
      aria-label={`Vista de la pizarra de ${medida(pz)} que dice: ${texto.replace(/\n/g, ', ')}${lista ? `. Con ${lista}` : ''}`}>
      <defs>
        <radialGradient id={`h${u}`}><stop stopColor="#ffcf7d" stopOpacity=".8" /><stop offset=".25" stopColor="#ffbe5c" stopOpacity=".42" /><stop offset="1" stopColor="#ffab3d" stopOpacity="0" /></radialGradient>
        <radialGradient id={`f${u}`}><stop stopColor="#ffc56b" stopOpacity=".62" /><stop offset=".5" stopColor="#ffb450" stopOpacity=".26" /><stop offset="1" stopColor="#ffa53a" stopOpacity="0" /></radialGradient>
        <Tinte id={`a${u}`} hex={GLOBOS[c1].hex} /><Tinte id={`b${u}`} hex={GLOBOS[c2].hex} />
      </defs>
      {/* pared y piso; las copias espejadas cubren pantallas anchas o altas sin que se note el corte */}
      {[1, -1].map((v) => <g key={v} transform={v === 1 ? undefined : `translate(0 ${2 * (base - 329)}) scale(1 -1)`}>
        <Pieza nombre="fondo" x={cx - 999} y={base} sx={-1} sy={1} /><Pieza nombre="fondo" x={cx + 999} y={base} sx={-1} sy={1} /><Pieza nombre="fondo" x={cx} y={base} /></g>)}
      <rect className="penumbra" x="-2500" y="-2000" width="5400" height="4000" fill="#1c1008" />
      <ellipse className="resplandor" cx={cx} cy={y + H * 0.45} rx={W * 0.9 + 62} ry={H * 0.8 + 10} fill={`url(#f${u})`} />

      <g className="cosas">
        {extras.alfombra && <g className="desenrolla" style={{ transformOrigin: `${cx}px ${base}px` }}><Pieza nombre="alfombra" x={cx} y={base - 2} sx={(W + 98) / 164} sy={grande ? 1.12 : 1} /></g>}
        <Tablero pizarraId={pizarraId} x={cx} base={base} texto={texto} tenue={tenue} escribir={escribir} tapaArriba={extras.globos && arriba} />
      </g>
      {extras.luces && <Luces x={izq} y={y} W={W} H={H} halo={`h${u}`} />}
      <g className="cosas">
        {extras.globos && <g key={lugarGlobos} className="sube"><g className="flota">
          {[['a', c1], ['b', c2]].map(([k, c]) => <Pieza key={k} nombre={`globos-${arriba ? 'alto-' : ''}${k}`} x={arriba ? izq + W : izq + W + 19} y={arriba ? y + 1 : base + 7} sx={arriba ? (grande ? 1.25 : 0.62 + W / 220) : grande ? 1.2 : 1} filter={`url(#${k}${u})`} data-color={c} />)}
        </g></g>}
        {extras.cestos && <g key={cesto}><g className="cae"><Pieza nombre={cesto} x={izq - 13} y={base + 6} sx={1.12} /></g><g className="cae" style={{ animationDelay: '.16s' }}><Pieza nombre={cesto} x={izq + (grande ? 24 : 15)} y={base + 13} sx={-0.76} sy={0.76} /></g></g>}
      </g>
      {cotas && <text className="cota" x={cx} y={Math.max(11, y - (extras.globos && arriba ? 27 : 9))} textAnchor="middle" fontSize={grande ? 9 : 7}>{medida(pz).replace(' × ', ' de alto × ').replace(' m', ' de ancho, en metros')}</text>}
    </svg>
  )
}
