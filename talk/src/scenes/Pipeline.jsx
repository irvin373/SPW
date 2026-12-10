import { useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// New Nintendo 2DS XL (Poke Ball Edition) product photo, background removed. 700x539.
const CONSOLE_SRC = `${import.meta.env.BASE_URL}2ds-xl.png`
const CONSOLE_W = 3.2, CONSOLE_H = CONSOLE_W * (539 / 700)

// Generic laptop photo (the Mac running the recomp), background removed. 593x424.
const LAPTOP_SRC = `${import.meta.env.BASE_URL}laptop.png`
const LAPTOP_W = 3, LAPTOP_H = LAPTOP_W * (424 / 593), LAPTOP_X = -0.6

// Claude pixel mascot (256x161, transparent): the first object of the pipeline.
const MASCOT_SRC = `${import.meta.env.BASE_URL}claude-mascot.png`
const MASCOT_W = 2.4, MASCOT_H = MASCOT_W * (161 / 256), MASCOT_X = -4.6

const CONSOLE_X = 3.9
const START = MASCOT_X + 1.2, END = CONSOLE_X - 1.2

function Packets() {
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const t = (clock.elapsedTime * 0.35 + i / refs.current.length) % 1
      m.position.x = START + t * (END - START)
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

function Laptop() {
  const ref = useRef()
  const tex = useLoader(THREE.TextureLoader, LAPTOP_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.y = Math.sin(t + 1) * 0.12
    ref.current.rotation.y = Math.sin(t * 0.7 + 1) * 0.25
  })
  return (
    <mesh ref={ref} position={[LAPTOP_X, 0, 0]}>
      <planeGeometry args={[LAPTOP_W, LAPTOP_H]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Mascot() {
  const ref = useRef()
  const tex = useLoader(THREE.TextureLoader, MASCOT_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.magFilter = THREE.NearestFilter
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.y = Math.sin(t) * 0.12
    ref.current.rotation.y = Math.sin(t * 0.7) * 0.3
  })
  return (
    <mesh ref={ref} position={[MASCOT_X, 0, 0]}>
      <planeGeometry args={[MASCOT_W, MASCOT_H]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Console() {
  const ref = useRef()
  const tex = useLoader(THREE.TextureLoader, CONSOLE_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.y = Math.sin(t + 2) * 0.12
    ref.current.rotation.y = Math.sin(t * 0.7) * 0.25
  })
  return (
    <mesh ref={ref} position={[CONSOLE_X, 0, 0]}>
      <planeGeometry args={[CONSOLE_W, CONSOLE_H]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

export default function Pipeline() {
  const orb = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    orb.current.position.set(Math.cos(t * 0.9) * 5, 2.9 + Math.sin(t * 1.8) * 0.3, Math.sin(t * 0.9) * 1.5)
  })
  return (
    <group scale={0.85}>
      <Mascot />
      <Packets />
      <Laptop />
      <Console />
      <mesh ref={orb}>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshStandardMaterial color="#ff9d5c" emissive="#ff6a2b" emissiveIntensity={0.6} flatShading />
      </mesh>
    </group>
  )
}
