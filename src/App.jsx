import { useEffect, useState } from 'react'
import Inicio from './componentes/Inicio.jsx'
import Panel from './admin/Panel.jsx'

const enPanel = () => window.location.hash.startsWith('#/panel')
export default function App() {
  const [panel, setPanel] = useState(enPanel)
  useEffect(() => {
    const f = () => setPanel((antes) => { if (antes !== enPanel()) window.scrollTo(0, 0); return enPanel() })
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return (
    <>
      {panel ? <Panel /> : <Inicio />}
    </>
  )
}
