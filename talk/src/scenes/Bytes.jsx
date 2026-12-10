import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

const COLS = 16, ROWS = 8
const MASCOT_SRC = `${import.meta.env.BASE_URL}claude-mascot.png`
const MASCOT_W = 1.5, MASCOT_H = MASCOT_W * (161 / 256)

// Claude pet scanning the byte grid with a magnifying glass; bytes under the lens light up.
function Pet({ pos }) {
  const ref = useRef()
  const tex = useLoader(THREE.TextureLoader, MASCOT_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    pos.x = Math.sin(t * 0.55) * 4.4
    pos.y = Math.sin(t * 1.3) * 1.5
    const hop = Math.abs(Math.sin(t * 6)) * 0.12 // little steps while searching
    ref.current.position.set(pos.x, pos.y + hop, 1.1)
    ref.current.rotation.z = Math.sin(t * 6) * 0.05
    ref.current.scale.x = Math.cos(t * 0.55) >= 0 ? 1 : -1 // face walking direction
  })
  return (
    <group ref={ref}>
      <mesh>
        <planeGeometry args={[MASCOT_W, MASCOT_H]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* magnifying glass */}
      <group position={[0.95, -0.15, 0.05]} rotation={[0, 0, -0.5]}>
        <mesh>
          <torusGeometry args={[0.38, 0.06, 12, 32]} />
          <meshStandardMaterial color="#14172e" />
        </mesh>
        <mesh>
          <circleGeometry args={[0.36, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.25} />
        </mesh>
        <mesh position={[0, -0.7, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.6, 8]} />
          <meshStandardMaterial color="#14172e" />
        </mesh>
      </group>
    </group>
  )
}

// Grid of "bytes" that periodically merge into fewer, longer runs (LZ2-style).
export default function Bytes() {
  const wrap = useRef()
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  const white = useMemo(() => new THREE.Color('#ffffff'), [])
  const pet = useMemo(() => ({ x: 0, y: 0 }), [])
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
      const x = THREE.MathUtils.lerp(rawX, packedX, k) * 0.62
      const y = (d.r - ROWS / 2) * 0.6
      const near = Math.max(0, 1 - Math.hypot(x - pet.x, y - pet.y) / 1.1) // 1 under the lens
      dummy.position.set(x, y, near * 0.5)
      dummy.scale.set(THREE.MathUtils.lerp(0.55, 0.62, k), 0.5, THREE.MathUtils.lerp(d.h, 0.5, k))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      col.setHSL(0.9 - d.run * 0.07, 0.8, 0.6).lerp(white, near * 0.65)
      mesh.current.setColorAt(i, col)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.instanceColor.needsUpdate = true
    wrap.current.rotation.y = Math.sin(t * 0.35) * 0.35
    wrap.current.rotation.x = -0.25
  })

  return (
    <group ref={wrap}>
      <instancedMesh ref={mesh} args={[null, null, data.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.45} />
      </instancedMesh>
      <Pet pos={pet} />
    </group>
  )
}
