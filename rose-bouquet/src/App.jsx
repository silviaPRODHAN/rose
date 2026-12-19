import { useRef, useState } from 'react'
import Scene from './Scene.jsx'

// Change this to your own message.
const MESSAGE = 'For you'

export default function App() {
  const [replayKey, setReplayKey] = useState(0)
  const messageRef = useRef()
  return (
    <div className="page">
      <div className="frame">
        <Scene replayKey={replayKey} messageRef={messageRef} />
        <div className="message" ref={messageRef}>{MESSAGE}</div>
        <button className="replay" onClick={() => setReplayKey((k) => k + 1)}>
          ↻ Replay
        </button>
      </div>
    </div>
  )
}
