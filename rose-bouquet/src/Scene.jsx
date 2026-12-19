import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bloom, DepthOfField, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import Bouquet from './Bouquet.jsx'
import Kiss from './Kiss.jsx'
import Sparkles from './Sparkles.jsx'
import { buildBouquet } from './shapes/buildBouquet.js'
import { glowFragment, glowVertex } from './shaders/particles.js'
import { fadeAt, LAYOUT, smoothstep, TIMELINE as T } from './timeline.js'
import { makeMaterial } from './pointsMaterial.js'

// Address bar options: ?t=14 freezes at 14s, ?solo shows one big rose.
const params = new URLSearchParams(window.location.search)
const frozenTime = params.get('t') === null ? null : Number(params.get('t'))
const solo = params.has('solo')

// Runs first every frame: moves time on, the camera, the focus and the message.
function Clock({ timeRef, replayKey, messageRef, focusRef, hero }) {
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

    // focus on the main rose, then on the kiss
    const k = smoothstep(T.kissStart + 1, T.kissStart + 3.5, t)
    focusRef.current?.target?.lerpVectors(new THREE.Vector3(...hero), new THREE.Vector3(...LAYOUT.lips), k)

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
  const focusRef = useRef()
  const data = useMemo(() => buildBouquet({ solo }), [])

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, alpha: false }}
      camera={{ fov: 35, position: [0, -0.1, 11.8], near: 0.1, far: 100 }}
    >
      <color attach="background" args={['#000000']} />
      <Clock timeRef={timeRef} replayKey={replayKey} messageRef={messageRef} focusRef={focusRef} hero={data.hero} />
      <Glow timeRef={timeRef} />
      <Sparkles timeRef={timeRef} />
      <Bouquet data={data} timeRef={timeRef} />
      {!solo && <Kiss data={data} timeRef={timeRef} />}
      <EffectComposer>
        <DepthOfField ref={focusRef} target={[0, 0, 0]} worldFocusRange={2.2} bokehScale={2.2} />
        <Bloom intensity={0.5} luminanceThreshold={0.42} luminanceSmoothing={0.3} mipmapBlur radius={0.6} />
      </EffectComposer>
    </Canvas>
  )
}
