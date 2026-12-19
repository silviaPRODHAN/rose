import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import Bouquet from './Bouquet.jsx'
import Kiss from './Kiss.jsx'
import Sparkles from './Sparkles.jsx'
import { buildBouquet } from './shapes/buildBouquet.js'
import { glowFragment, glowVertex } from './shaders/particles.js'
import { fadeAt, smoothstep, TIMELINE as T } from './timeline.js'
import { makeMaterial } from './pointsMaterial.js'

// Address bar options: ?t=14 freezes at 14s, ?solo shows one big rose.
const params = new URLSearchParams(window.location.search)
const frozenTime = params.get('t') === null ? null : Number(params.get('t'))
const solo = params.has('solo')

// Runs first every frame: moves time on, the camera and the message.
function Clock({ timeRef, replayKey, messageRef }) {
  useEffect(() => {
    timeRef.current = 0
  }, [replayKey, timeRef])

  useFrame((state, delta) => {
    let t = timeRef.current + Math.min(delta, 0.1)
    if (t > T.loop) t = 0
    if (frozenTime !== null) t = frozenTime
    timeRef.current = t

    // slow dolly in while the flowers open
    state.camera.position.z = 11.8 - 1.0 * smoothstep(0, T.kissStart, t)
    state.camera.lookAt(0, -0.1, 0)

    const el = messageRef.current
    if (el) {
      const show = smoothstep(T.text, T.text + 1.6, t) * fadeAt(t)
      el.style.opacity = show
      el.style.transform = `translate(-50%, ${(1 - show) * 12}px)`
    }
  }, -1)
  return null
}

function Glow({ timeRef }) {
  const material = useMemo(() => makeMaterial(glowVertex, glowFragment, { uFade: 1 }), [])
  useFrame(() => {
    material.uniforms.uFade.value = fadeAt(timeRef.current)
  })
  return (
    <mesh position={[0, 0, -4]} material={material} renderOrder={-1}>
      <planeGeometry args={[20, 20]} />
    </mesh>
  )
}

export default function Scene({ replayKey, messageRef }) {
  const timeRef = useRef(0)
  const data = useMemo(() => buildBouquet({ solo }), [])

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, alpha: false }}
      camera={{ fov: 35, position: [0, -0.1, 11.8], near: 0.1, far: 100 }}
    >
      <color attach="background" args={['#000000']} />
      <Clock timeRef={timeRef} replayKey={replayKey} messageRef={messageRef} />
      <Glow timeRef={timeRef} />
      <Sparkles timeRef={timeRef} />
      <Bouquet data={data} timeRef={timeRef} />
      {!solo && <Kiss data={data} timeRef={timeRef} />}
      <EffectComposer>
        <Bloom intensity={0.85} luminanceThreshold={0.32} luminanceSmoothing={0.25} mipmapBlur radius={0.55} />
      </EffectComposer>
    </Canvas>
  )
}
