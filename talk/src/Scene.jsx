import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import Hero from './scenes/Hero.jsx'
import Heart from './scenes/Heart.jsx'
import Swap from './scenes/Swap.jsx'
import Pipeline from './scenes/Pipeline.jsx'
import Bytes from './scenes/Bytes.jsx'
import Bugs from './scenes/Bugs.jsx'
import Ghost from './scenes/Ghost.jsx'
import Credits from './scenes/Credits.jsx'

const scenes = { hero: Hero, heart: Heart, swap: Swap, pipeline: Pipeline, bytes: Bytes, bugs: Bugs, ghost: Ghost, credits: Credits }

function Stars({ count = 700 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 60
      a[i * 3 + 1] = (Math.random() - 0.5) * 36
      a[i * 3 + 2] = -Math.random() * 30 - 2
    }
    return a
  }, [count])
  useFrame((_, dt) => { ref.current.rotation.z += dt * 0.01 })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.09} color="#ffb3e0" sizeAttenuation transparent opacity={0.8} />
    </points>
  )
}

// Eases the camera toward a mild mouse-parallax position.
function Rig() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 1.2 + 2.2 - camera.position.x) * 0.04
    camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.04
    camera.lookAt(2.4, 0, 0)
  })
  return null
}

export default function Scene({ name }) {
  const Active = scenes[name]
  return (
    <Canvas camera={{ position: [2.2, 0, 11], fov: 50 }} dpr={[1, 2]}>
      <color attach="background" args={['#0b0714']} />
      <fog attach="fog" args={['#0b0714', 14, 38]} />
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 6]} intensity={2} />
      <pointLight position={[-6, -2, 4]} intensity={30} color="#ff4fa3" />
      <Stars />
      <Rig />
      <group position={[5.2, 0, 0]} scale={0.72}><Active key={name} /></group>
    </Canvas>
  )
}

export { THREE }
