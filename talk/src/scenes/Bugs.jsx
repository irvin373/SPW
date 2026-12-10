import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const W = 24, D = 8, LOGO = 5

// Water tiles wave calmly; every few seconds the logo "steals" the tiles under it and they glitch.
export default function Bugs() {
  const water = useRef()
  const logo = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  const tiles = useMemo(() => Array.from({ length: W * D }, (_, i) => ({ x: i % W, z: Math.floor(i / W) })), [])

  useLayoutEffect(() => { logo.current.rotation.x = -0.1 }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const phase = (t % 6) / 6
    const glitching = phase > 0.45 && phase < 0.85
    const lx = Math.floor(W / 2 - LOGO / 2)
    tiles.forEach((tile, i) => {
      const hit = glitching && tile.x >= lx && tile.x < lx + LOGO && tile.z < 4
      const y = Math.sin(t * 2 + tile.x * 0.5 + tile.z * 0.7) * 0.18
      dummy.position.set((tile.x - W / 2) * 0.55, y + (hit ? Math.random() * 0.3 : 0), (tile.z - D / 2) * 0.55)
      dummy.scale.set(0.52, 0.2, 0.52)
      dummy.updateMatrix()
      water.current.setMatrixAt(i, dummy.matrix)
      if (hit) col.setHSL(Math.random(), 1, 0.5)
      else col.set('#2a6bd1').offsetHSL(0, 0, y * 0.4)
      water.current.setColorAt(i, col)
    })
    water.current.instanceMatrix.needsUpdate = true
    water.current.instanceColor.needsUpdate = true
    logo.current.position.y = 1.5 + Math.sin(t * 1.2) * 0.12
  })

  return (
    <group rotation={[0.35, -0.25, 0]}>
      <instancedMesh ref={water} args={[null, null, tiles.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.3} />
      </instancedMesh>
      <group ref={logo} position={[0, 1.5, -0.6]}>
        {Array.from({ length: LOGO }, (_, i) => (
          <mesh key={i} position={[(i - (LOGO - 1) / 2) * 0.6, 0, 0]}>
            <boxGeometry args={[0.52, 0.9, 0.52]} />
            <meshStandardMaterial color="#ff7ac6" />
          </mesh>
        ))}
      </group>
    </group>
  )
}
