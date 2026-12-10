import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function heartCells(n = 15) {
  const out = []
  for (let x = -n; x <= n; x++) for (let y = -n; y <= n; y++) {
    const px = x / (n * 0.62), py = y / (n * 0.62)
    if ((px * px + py * py - 1) ** 3 - px * px * py ** 3 <= 0) out.push([x, y])
  }
  return out
}

export default function Heart({ scale = 0.2, tint = '#ff4fa3' }) {
  const mesh = useRef()
  const group = useRef()
  const cells = useMemo(() => heartCells(), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])

  useLayoutEffect(() => {
    cells.forEach(([x, y], i) => {
      col.set(tint).offsetHSL(0, 0, (y / 40) * 0.5)
      mesh.current.setColorAt(i, col)
    })
    mesh.current.instanceColor.needsUpdate = true
  }, [cells, col, tint])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const beat = 1 + Math.max(0, Math.sin(t * 3)) ** 6 * 0.14
    group.current.scale.setScalar(scale * beat)
    group.current.rotation.y = Math.sin(t * 0.5) * 0.7
    cells.forEach(([x, y], i) => {
      dummy.position.set(x, y, Math.sin(t * 2 + x * 0.4 + y * 0.3) * 0.5)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[null, null, cells.length]}>
        <boxGeometry args={[0.9, 0.9, 0.9]} />
        <meshStandardMaterial roughness={0.5} />
      </instancedMesh>
    </group>
  )
}
