import { useCallback, useEffect, useState } from 'react'
import Scene from './Scene.jsx'
import { slides } from './slides.js'

export default function App() {
  const [i, setI] = useState(0)
  const go = useCallback((n) => setI((c) => Math.min(slides.length - 1, Math.max(0, typeof n === 'function' ? n(c) : n))), [])

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) go((c) => c + 1)
      if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) go((c) => c - 1)
      if (e.key === 'Home') go(0)
      if (e.key === 'End') go(slides.length - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const s = slides[i]
  return (
    <div className="stage">
      <div className="canvas"><Scene name={s.scene} /></div>
      <div className="overlay">
        <section className="slide" key={i}>
          <p className="kicker">{s.kicker}</p>
          <h1>{s.title}</h1>
          <ul>{s.body.map((t) => <li key={t}>{t}</li>)}</ul>
          {s.foot && <p className="foot">{s.foot}</p>}
        </section>
      </div>
      <div className="count">{i + 1} / {slides.length}</div>
      <div className="hud">
        <button className="nav" onClick={() => go(i - 1)} aria-label="Anterior">◀</button>
        {slides.map((_, n) => (
          <button key={n} className={'dot' + (n === i ? ' on' : '')} onClick={() => go(n)} aria-label={`Slide ${n + 1}`} />
        ))}
        <button className="nav" onClick={() => go(i + 1)} aria-label="Siguiente">▶</button>
      </div>
    </div>
  )
}
