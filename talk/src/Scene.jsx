import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import Hero from './scenes/Hero.jsx'
import Heart from './scenes/Heart.jsx'
import Swap from './scenes/Swap.jsx'
import Pipeline from './scenes/Pipeline.jsx'
import Bytes from './scenes/Bytes.jsx'
import Bugs from './scenes/Bugs.jsx'
import Ghost from './scenes/Ghost.jsx'
import Credits from './scenes/Credits.jsx'

const scenes = { hero: Hero, heart: Heart, swap: Swap, pipeline: Pipeline, bytes: Bytes, bugs: Bugs, ghost: Ghost, credits: Credits }

function Stars({ count = 220 }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      a[i * 3] = (Math.random() - 0.5) * 30
      a[i * 3 + 1] = (Math.random() - 0.5) * 20
      a[i * 3 + 2] = -Math.random() * 10 - 2
    }
    return a
  }, [count])
  useFrame((_, dt) => { ref.current.rotation.z += dt * 0.01 })
  return (
    <points ref={ref}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial size={0.09} color="#8e7cff" sizeAttenuation transparent opacity={0.55} />
    </points>
  )
}

export default function Scene({ name }) {
  const Active = scenes[name]
  return (
    <Canvas camera={{ position: [0, 0, 12], fov: 45 }} dpr={[1, 2]} gl={{ alpha: true }} resize={{ offsetSize: true }} style={{ width: '100%', height: '100%' }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[4, 6, 6]} intensity={2} />
      <pointLight position={[-6, -2, 4]} intensity={30} color="#ff4fa3" />
      <Stars />
      <group scale={{ pipeline: 1.05, bytes: 1.15, bugs: 0.95 }[name] ?? 0.8}><Active key={name} /></group>
    </Canvas>
  )
}
