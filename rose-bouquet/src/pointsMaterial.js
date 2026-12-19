import * as THREE from 'three'

// Pixel scale for dot sizes: makes `size` mean world units.
export function pxScale(state) {
  const fov = THREE.MathUtils.degToRad(state.camera.fov)
  return (state.size.height * state.viewport.dpr) / (2 * Math.tan(fov / 2))
}

export function makeGeometry(attributes) {
  const g = new THREE.BufferGeometry()
  for (const [name, [array, itemSize]] of Object.entries(attributes)) {
    g.setAttribute(name, new THREE.BufferAttribute(array, itemSize))
  }
  return g
}

export function makeMaterial(vertexShader, fragmentShader, uniforms, additive = false) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, v]) => [k, { value: v }])),
    ...(additive && { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
  })
}
