import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const COLS = 16, ROWS = 8

// Grid of "bytes" that periodically merge into fewer, longer runs (LZ2-style).
export default function Bytes() {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  const data = useMemo(() => {
    const out = []
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      out.push({ r, c, run: Math.floor(c / 4), h: 0.4 + Math.random() })
    }
    return out
  }, [])

  useLayoutEffect(() => {
    data.forEach((d, i) => { col.setHSL(0.9 - d.run * 0.07, 0.8, 0.6); mesh.current.setColorAt(i, col) })
    mesh.current.instanceColor.needsUpdate = true
  }, [data, col])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const k = THREE.MathUtils.smoothstep(Math.sin(t * 0.7) * 1.5, -0.8, 0.8) // 0 raw -> 1 packed
    data.forEach((d, i) => {
      const rawX = d.c - COLS / 2 + 0.5
      const packedX = d.run * 4 - COLS / 2 + 1.5
      dummy.position.set(THREE.MathUtils.lerp(rawX, packedX, k) * 0.62, (d.r - ROWS / 2) * 0.6, 0)
      dummy.scale.set(THREE.MathUtils.lerp(0.55, 0.62, k), 0.5, THREE.MathUtils.lerp(d.h, 0.5, k))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.rotation.y = Math.sin(t * 0.35) * 0.35
    mesh.current.rotation.x = -0.25
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, data.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.45} />
    </instancedMesh>
  )
}
