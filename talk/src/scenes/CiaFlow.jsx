import { useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import * as THREE from 'three'

// Mac -> 2DS: .sfc (your ROM) + .ips (Peach patch) -> VC Injector -> .cia -> installed on the 2DS XL.
const CONSOLE_SRC = `${import.meta.env.BASE_URL}2ds-xl.png`
const CONSOLE_W = 2.6, CONSOLE_H = CONSOLE_W * (539 / 700)
const CART_SRC = `${import.meta.env.BASE_URL}smw-cart.png`
const CART_W = 2.2, CART_H = CART_W * (526 / 800)
const SIGN_SRC = `${import.meta.env.BASE_URL}vc-sign.png`
const SIGN_W = 2.9, SIGN_H = SIGN_W * (208 / 864)
const XS = [-4.8, -1.6, 1.6, 4.8]
const STEPS = [
  { label: '.sfc', sub: 'tu ROM', color: '#5ec8ff' },
  { label: '.ips', sub: 'parche Peach', color: '#ff7ac6' },
  { label: '.cia', sub: 'VC Injector', color: '#ff9d5c' },
]

function Label({ text, sub, w = 1.7 }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 192
    const g = c.getContext('2d')
    g.fillStyle = '#fff'; g.textAlign = 'center'
    g.font = 'bold 84px "JetBrains Mono", monospace'; g.fillText(text, 128, 100)
    g.font = '600 26px "JetBrains Mono", monospace'; g.globalAlpha = 0.85; g.fillText(sub, 128, 150)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [text, sub])
  return (
    <mesh position={[0, 0, 0.23]}>
      <planeGeometry args={[w, w * 0.75]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  )
}

// Super Mario World cartridge photo replaces the first (.sfc) block.
function Cart() {
  const tex = useLoader(THREE.TextureLoader, CART_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  return (
    <>
      <mesh>
        <planeGeometry args={[CART_W, CART_H]} />
        <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -CART_H / 2 - 0.3, 0]}>
        <planeGeometry args={[1.5, 0.5]} />
        <LabelTex text=".sfc" />
      </mesh>
    </>
  )
}

// Virtual Console sign replaces the third (.cia) block.
function Sign() {
  const tex = useLoader(THREE.TextureLoader, SIGN_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  return (
    <>
      <mesh>
        <planeGeometry args={[SIGN_W, SIGN_H]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -SIGN_H / 2 - 0.3, 0]}>
        <planeGeometry args={[1.5, 0.5]} />
        <LabelTex text=".cia" color="#ff9d5c" />
      </mesh>
    </>
  )
}

function LabelTex({ text, color = '#5ec8ff' }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 86
    const g = c.getContext('2d')
    g.fillStyle = color; g.textAlign = 'center'
    g.font = 'bold 64px "JetBrains Mono", monospace'; g.fillText(text, 128, 66)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [text, color])
  return <meshBasicMaterial map={tex} transparent toneMapped={false} />
}

function Packets() {
  const refs = useRef([])
  const N = 9
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      const t = (clock.elapsedTime * 0.3 + i / N) % 1
      const x = XS[0] + 1 + t * (XS[3] - 1.7 - XS[0] - 1)
      m.position.set(x, Math.sin(t * Math.PI * 6) * 0.2, 0.1)
      m.scale.setScalar(0.6 + Math.sin(t * Math.PI) * 0.5)
    })
  })
  return Array.from({ length: N }, (_, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)}>
      <boxGeometry args={[0.22, 0.22, 0.22]} />
      <meshStandardMaterial color="#fff" emissive="#ff7ac6" emissiveIntensity={0.7} />
    </mesh>
  ))
}

function Console() {
  const ref = useRef()
  const tex = useLoader(THREE.TextureLoader, CONSOLE_SRC)
  tex.colorSpace = THREE.SRGBColorSpace
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    ref.current.position.y = Math.sin(t + 2) * 0.1
    ref.current.rotation.y = Math.sin(t * 0.7) * 0.25
  })
  return (
    <mesh ref={ref} position={[XS[3], 0, 0]}>
      <planeGeometry args={[CONSOLE_W, CONSOLE_H]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.02} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  )
}

export default function CiaFlow() {
  const boxes = useRef([])
  useFrame(({ clock }) => {
    boxes.current.forEach((b, i) => { if (b) b.position.y = Math.sin(clock.elapsedTime * 1.2 + i) * 0.1 })
  })
  return (
    <group scale={0.9}>
      {STEPS.map((s, i) => (
        <group key={s.label} position={[XS[i], 0, 0]} ref={(el) => (boxes.current[i] = el)}>
          {i === 0 ? <Cart /> : i === 2 ? <Sign /> : (
            <>
              <mesh>
                <boxGeometry args={[1.9, 1.5, 0.4]} />
                <meshStandardMaterial color={s.color} roughness={0.5} />
              </mesh>
              <Label text={s.label} sub={s.sub} />
            </>
          )}
        </group>
      ))}
      <Packets />
      <Console />
    </group>
  )
}
