import { useEffect, useRef, useState } from 'react'
import { gs } from '../logica/precio.js'
import { quieto } from '../logica/visible.js'
/** Precio que corre hasta el valor nuevo cuando cambia. */
export default function Monto({ valor }) {
  const [v, setV] = useState(valor), antes = useRef(valor)
  useEffect(() => {
    const de = antes.current; antes.current = valor
    if (de === valor || de === null || valor === null || quieto()) { setV(valor); return }
    let id; const t0 = performance.now()
    const paso = (t) => { const k = Math.min(1, Math.max(0, (t - t0) / 420)); setV(k === 1 ? valor : Math.round((de + (valor - de) * (1 - (1 - k) ** 3)) / 1000) * 1000); if (k < 1) id = requestAnimationFrame(paso) }
    id = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(id)
  }, [valor])
  return <>{gs(v)}</>
}
