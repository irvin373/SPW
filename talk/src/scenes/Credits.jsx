import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Heart from './Heart.jsx'

const names = ['#ff7ac6', '#ffd45e', '#5ec8ff', '#9be564']

export default function Credits() {
  const ring = useRef()
  useFrame((_, dt) => { ring.current.rotation.y += dt * 0.6 })
  return (
    <>
      <Heart scale={0.14} />
      <group ref={ring}>
        {names.map((c, i) => {
          const a = (i / names.length) * Math.PI * 2
          return (
            <mesh key={c} position={[Math.cos(a) * 4, Math.sin(a * 2) * 0.8, Math.sin(a) * 4]}>
              <boxGeometry args={[0.7, 0.7, 0.7]} />
              <meshStandardMaterial color={c} />
            </mesh>
          )
        })}
      </group>
    </>
  )
}
