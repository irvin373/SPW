import { useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// A screenshot floating in a dark frame. DK default: Mike Mika's version where his daughter plays as Pauline (650x325).
export function ImagePanel({ src, aspect, width = 11 }) {
  const W = width, H = width / aspect
  const group = useRef()
  const tex = useLoader(THREE.TextureLoader, src)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  tex.minFilter = THREE.LinearFilter
  tex.generateMipmaps = false

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    group.current.rotation.y = Math.sin(t * 0.5) * 0.25
    group.current.rotation.x = Math.sin(t * 0.37) * 0.08
    group.current.position.y = Math.sin(t * 1.2) * 0.15
  })

  return (
    <group ref={group}>
      <mesh position={[0, 0, -0.12]}>
        <boxGeometry args={[W + 0.3, H + 0.3, 0.2]} />
        <meshStandardMaterial color="#14172e" roughness={0.5} />
      </mesh>
      <mesh>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function Photo() {
  return <ImagePanel src={`${import.meta.env.BASE_URL}dk-pauline.png`} aspect={2} />
}
