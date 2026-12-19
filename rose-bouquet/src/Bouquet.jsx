import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { particleFragment, particleVertex } from './shaders/particles.js'
import { fadeAt, smoothstep, TIMELINE as T } from './timeline.js'
import { makeGeometry, makeMaterial, pxScale } from './pointsMaterial.js'

export default function Bouquet({ data, timeRef }) {
  const group = useRef()

  const { geometry, material } = useMemo(() => {
    const a = data.arrays
    const geometry = makeGeometry({
      position: [a.position, 3],
      aBud: [a.bud, 3],
      aOrigin: [a.origin, 3],
      color: [a.color, 3],
      aInfo: [a.info, 4],
      aSize: [a.size, 1],
      aDur: [a.dur, 1],
    })
    const material = makeMaterial(particleVertex, particleFragment, {
      uTime: 0, uPx: 1000, uFade: 1, uDim: 1, uOpenDur: T.openDuration,
    })
    return { geometry, material }
  }, [data])

  useEffect(() => () => { geometry.dispose(); material.dispose() }, [geometry, material])

  useFrame((state) => {
    const t = timeRef.current
    const u = material.uniforms
    u.uTime.value = t
    u.uFade.value = fadeAt(t)
    u.uPx.value = pxScale(state)
    // bouquet steps back a little while the kiss forms
    u.uDim.value = 1 - 0.45 * smoothstep(T.kissStart + 0.5, T.kissStart + 3, t)

    // gentle turn, settling to still before the kiss (so the dots line up)
    const settle = 1 - smoothstep(T.openStart + 4.5, T.kissStart, t)
    group.current.rotation.y = Math.sin(t * 0.35) * 0.22 * settle
    group.current.rotation.z = Math.sin(t * 0.4) * 0.01 * settle
  })

  return (
    <group ref={group}>
      <points geometry={geometry} material={material} frustumCulled={false} />
    </group>
  )
}
