import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

const NODES = [
  { x: -4.2, color: '#5ec8ff', size: [2, 1.4, 1.2] }, // ROM
  { x: 0, color: '#ff7ac6', size: [1.8, 1.8, 1.8] },  // Recomp
  { x: 4.2, color: '#ffd45e', size: [1.2, 2, 0.5] },  // 2DS
]

function Packets() {
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.35 + i / refs.current.length) % 1
      m.position.x = -4.2 + t * 8.4
      m.position.y = Math.sin(t * Math.PI * 4) * 0.25
      m.scale.setScalar(0.7 + Math.sin(t * Math.PI) * 0.5)
    })
  })
  return Array.from({ length: 8 }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}>
      <boxGeometry args={[0.28, 0.28, 0.28]} />
      <meshStandardMaterial color="#fff" emissive="#ff7ac6" emissiveIntensity={0.7} />
    </mesh>
  ))
}

export default function Pipeline() {
  const orb = useRef()
  const boxes = useRef([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    orb.current.position.set(Math.cos(t * 0.9) * 5, 2.6 + Math.sin(t * 1.8) * 0.3, Math.sin(t * 0.9) * 1.5)
    boxes.current.forEach((b, i) => { if (b) { b.rotation.y = Math.sin(t * 0.7 + i) * 0.4; b.position.y = Math.sin(t + i) * 0.12 } })
  })
  return (
    <group scale={0.85}>
      {NODES.map((n, i) => (
        <mesh key={n.x} position={[n.x, 0, 0]} ref={(el) => (boxes.current[i] = el)}>
          <boxGeometry args={n.size} />
          <meshStandardMaterial color={n.color} roughness={0.4} />
        </mesh>
      ))}
      <Packets />
      <mesh ref={orb}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#ff9d5c" emissive="#ff6a2b" emissiveIntensity={0.6} flatShading />
      </mesh>
    </group>
  )
}
