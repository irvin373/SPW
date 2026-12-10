import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Original generic pixel figure (not a Nintendo asset). Letters map to palette slots.
export const MAP = [
  '....HHHHHH....',
  '...HHHHHHHH...',
  '..HHHHHHHHHH..',
  '..HHSSSSSSHH..',
  '..HHSSSSSSHH..',
  '...HSSSSSSH...',
  '....SSSSSS....',
  '...DDDDDDDD...',
  '..DDDDDDDDDD..',
  '.WDDDDBBDDDDW.',
  '.WDDDDBBDDDDW.',
  '..DDDDDDDDDD..',
  '..DDDDDDDDDD..',
  '.DDDDDDDDDDDD.',
  'DDDDDDDDDDDDDD',
  'DDDDDDDDDDDDDD',
  '..SS......SS..',
  '..SS......SS..',
]

export const PALETTES = {
  plumber: { H: '#d62b2b', S: '#f2b98f', D: '#2f4fd1', B: '#ffd23f', W: '#ffffff' },
  peach: { H: '#ffd45e', S: '#f6c6a0', D: '#ff7ac6', B: '#5ec8ff', W: '#ffffff' },
  fire: { H: '#ffd45e', S: '#f6c6a0', D: '#f7f7ff', B: '#ff6a2b', W: '#ffffff' },
}

const cells = []
MAP.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') cells.push({ x, y, c }) }))

/**
 * Voxel sprite. `palette(time)` returns { from, to, t } so callers choose how
 * colours blend; `ghostRows` renders the last N rows as dim ghost cubes.
 */
export default function Sprite({ from = 'plumber', to = 'peach', cycle = 4, ghostRows = 0, spin = true, scale = 0.32 }) {
  const mesh = useRef()
  const group = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const a = useMemo(() => new THREE.Color(), [])
  const b = useMemo(() => new THREE.Color(), [])

  useLayoutEffect(() => {
    cells.forEach((cell, i) => {
      dummy.position.set(cell.x - 6.5, (MAP.length - cell.y) - MAP.length / 2, 0)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [dummy])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // 0 -> 1 -> hold -> 0 pulse between the two palettes
    const k = cycle ? THREE.MathUtils.smoothstep(Math.sin((t / cycle) * Math.PI * 2) * 1.6, -0.8, 0.8) : 1
    cells.forEach((cell, i) => {
      a.set(PALETTES[from][cell.c]); b.set(PALETTES[to][cell.c])
      a.lerp(b, k)
      const ghost = ghostRows && cell.y >= MAP.length - ghostRows
      if (ghost) a.lerp(new THREE.Color('#6b5a8a'), 0.55 + 0.25 * Math.sin(t * 4 + cell.x))
      mesh.current.setColorAt(i, a)
    })
    mesh.current.instanceColor.needsUpdate = true
    if (spin) group.current.rotation.y = Math.sin(t * 0.6) * 0.6
    group.current.position.y = Math.sin(t * 1.4) * 0.15
  })

  return (
    <group ref={group} scale={scale}>
      <instancedMesh ref={mesh} args={[null, null, cells.length]}>
        <boxGeometry args={[0.94, 0.94, 0.94]} />
        <meshStandardMaterial roughness={0.6} />
      </instancedMesh>
    </group>
  )
}
