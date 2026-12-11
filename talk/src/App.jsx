import { useCallback, useEffect, useState } from 'react'
import Scene from './Scene.jsx'
import { slides } from './slides.js'

function useStageScale() {
  const [k, setK] = useState(1)
  useEffect(() => {
    const fit = () => setK(Math.min(window.innerWidth / 1280, window.innerHeight / 720))
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])
  return k
}

function Slide({ s, active, n, total, theme }) {
  if (s.type === 'title') {
    return (
      <section className={'slide title' + (active ? ' on' : '')}>
        <div className="kicker">{s.kicker}</div>
        <h1>{s.title[0]} <span>{s.title[1]}</span></h1>
        <p dangerouslySetInnerHTML={{ __html: s.body }} />
        <div className="row">{s.chips.map((c) => <span key={c} className="chip">{c}</span>)}</div>
        <div className="hero">{active && <Scene name={s.scene} theme={theme} />}</div>
        <div className="n">{n} / {total}</div>
      </section>
    )
  }
  return (
    <section className={'slide' + (active ? ' on' : '')}>
      <div className="kicker">{s.kicker}</div>
      <h2>{s.title}</h2>
      {s.sub && <div className="sub">{s.sub}</div>}
      <div className="body" style={s.wide ? { gridTemplateColumns: '1fr 700px' } : s.gif ? { gridTemplateColumns: '1fr' } : undefined}>
        {s.type === 'credits' ? (
          <div className="grid2">
            {s.cards.map((c) => (
              <div className="card" key={c.h}><h3>{c.h}</h3><p>{c.p}</p></div>
            ))}
          </div>
        ) : s.gif ? null : (
          <div className={'card ' + (s.tone || '')}>
            <ul>{s.body.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        )}
        <div className={'viz' + (s.gif ? ' solo' : '')}>{s.gif ? <img className="gif" src={`${import.meta.env.BASE_URL}${s.gif}`} alt="Gameplay de Super Peach World" /> : active && <Scene name={s.scene} theme={theme} />}{s.caption && <div className="cap">{s.caption}</div>}
          {active && s.beforeAfter && (<><span className="lab bug">Antes · bug</span><span className="lab ok">Después · corregido</span></>)}
          {s.thumb && <img className="thumb" src={`${import.meta.env.BASE_URL}${s.thumb}`} alt="Captura original del bug (izquierda) y la corrección (derecha)" />}</div>
      </div>
      <div className="n">{n} / {total}</div>
    </section>
  )
}

export default function App() {
  const [i, setI] = useState(0)
  const k = useStageScale()
  const [theme, setTheme] = useState(() => localStorage.getItem('spw-theme') || 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('spw-theme', theme)
  }, [theme])
  const toggle = useCallback(() => setTheme((t) => (t === 'light' ? 'dark' : 'light')), [])
  const go = useCallback((n) => setI((c) => Math.min(slides.length - 1, Math.max(0, typeof n === 'function' ? n(c) : n))), [])

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) go((c) => c + 1)
      if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) go((c) => c - 1)
      if (e.key === 'Home') go(0)
      if (e.key === 'End') go(slides.length - 1)
      if (e.key === 't' || e.key === 'T') toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, toggle])

  return (
    <>
      <div id="bar" style={{ width: `${((i + 1) / slides.length) * 100}%` }} />
      <div id="viewport">
        <div id="stage" style={{ transform: `scale(${k})` }}>
          {slides.map((s, n) => <Slide key={n} s={s} active={n === i} n={n + 1} total={slides.length} theme={theme} />)}
        </div>
      </div>
      <div id="ctl">
        <button onClick={() => go(i - 1)}>◀ Anterior</button>
        <button onClick={() => go(i + 1)}>Siguiente ▶</button>
        <button onClick={toggle} aria-label="Cambiar tema">{theme === 'light' ? '🌙 Oscuro' : '☀️ Claro'}</button>
      </div>
    </>
  )
}
