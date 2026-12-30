import { useEffect, useRef, useState } from 'react'
export const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
/** true la primera vez que el elemento entra en pantalla. */
export function useVisible(margen = '0px 0px -18% 0px') {
  const ref = useRef(null)
  const [visto, setVisto] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisto(true); o.disconnect() } }, { rootMargin: margen })
    o.observe(ref.current)
    return () => o.disconnect()
  }, [margen])
  return [ref, visto]
}
