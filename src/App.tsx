import { useState } from 'react'
import { tapLabel } from './tapLabel'

export default function App() {
  const [taps, setTaps] = useState(0)

  return (
    <div className="app">
      <header className="app-header">
        <h1>Training</h1>
      </header>

      <main className="app-main">
        <section className="card">
          <h2>Skeleton</h2>
          <p className="muted">
            Empty app. Running and Gym screens come in later phases.
          </p>
          <p>{tapLabel(taps)}</p>
        </section>
      </main>

      {/* Main actions sit at the bottom, in thumb reach */}
      <footer className="app-actions">
        <button type="button" className="btn" onClick={() => setTaps(0)}>
          Reset
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setTaps((n) => n + 1)}
        >
          Tap me
        </button>
      </footer>
    </div>
  )
}
