import { useState } from 'react'
import Scene from './Scene.jsx'

export default function App() {
  const [replayKey, setReplayKey] = useState(0)
  return (
    <div className="page">
      <div className="frame">
        <Scene replayKey={replayKey} />
        <button className="replay" onClick={() => setReplayKey((k) => k + 1)}>
          ↻ Replay
        </button>
      </div>
    </div>
  )
}
