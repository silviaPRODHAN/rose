import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import * as THREE from 'three'
import Bouquet, { fadeAt } from './Bouquet.jsx'
import { glowFragment, glowVertex } from './shaders/particles.js'

function Glow({ timeRef }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: glowVertex,
        fragmentShader: glowFragment,
        uniforms: { uFade: { value: 1 } },
        depthWrite: false,
      }),
    []
  )
  useFrame(() => {
    material.uniforms.uFade.value = fadeAt(timeRef.current)
  })
  return (
    <mesh position={[0, 0, -4]} material={material} renderOrder={-1}>
      <planeGeometry args={[20, 20]} />
    </mesh>
  )
}

export default function Scene({ replayKey }) {
  const timeRef = useRef(0)
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, alpha: false }}
      camera={{ fov: 35, position: [0, -0.15, 11.2], near: 0.1, far: 100 }}
      onCreated={({ camera }) => camera.lookAt(0, -0.15, 0)}
    >
      <color attach="background" args={['#000000']} />
      <Glow timeRef={timeRef} />
      <Bouquet replayKey={replayKey} timeRef={timeRef} />
      <EffectComposer>
        <Bloom intensity={0.35} luminanceThreshold={0.3} luminanceSmoothing={0.4} mipmapBlur radius={0.5} />
      </EffectComposer>
    </Canvas>
  )
}
