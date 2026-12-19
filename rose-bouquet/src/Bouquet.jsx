import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { buildBouquet } from './shapes/buildBouquet.js'
import { particleFragment, particleVertex } from './shaders/particles.js'
import { TIMELINE as T } from './timeline.js'

// Optional ?t=12 in the address bar freezes the animation at that second.
// ?solo shows one big rose (for tuning its shape).
const params = new URLSearchParams(window.location.search)
const frozenTime = params.get('t') === null ? null : Number(params.get('t'))
const solo = params.has('solo')

export function fadeAt(t) {
  return 1 - THREE.MathUtils.smoothstep(t, T.holdUntil, T.holdUntil + T.fadeDuration)
}

export default function Bouquet({ replayKey, timeRef }) {
  const group = useRef()

  const { geometry, material } = useMemo(() => {
    const { arrays } = buildBouquet({ solo })
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(arrays.position, 3))
    geometry.setAttribute('aBud', new THREE.BufferAttribute(arrays.bud, 3))
    geometry.setAttribute('aOrigin', new THREE.BufferAttribute(arrays.origin, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(arrays.color, 3))
    geometry.setAttribute('aInfo', new THREE.BufferAttribute(arrays.info, 4))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(arrays.size, 1))
    geometry.setAttribute('aDur', new THREE.BufferAttribute(arrays.dur, 1))

    const material = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      uniforms: {
        uTime: { value: 0 },
        uPx: { value: 1000 },
        uFade: { value: 1 },
        uOpenDur: { value: T.openDuration },
      },
    })
    return { geometry, material }
  }, [])

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useEffect(() => {
    timeRef.current = 0
  }, [replayKey, timeRef])

  useFrame((state, delta) => {
    let t = timeRef.current + Math.min(delta, 0.1)
    if (t > T.loop) t = 0
    if (frozenTime !== null) t = frozenTime
    timeRef.current = t

    const fov = THREE.MathUtils.degToRad(state.camera.fov)
    material.uniforms.uTime.value = t
    material.uniforms.uFade.value = fadeAt(t)
    material.uniforms.uPx.value = (state.size.height * state.viewport.dpr) / (2 * Math.tan(fov / 2))

    group.current.rotation.y = Math.sin(t * 0.25) * 0.12
    group.current.rotation.z = Math.sin(t * 0.4) * 0.015
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
