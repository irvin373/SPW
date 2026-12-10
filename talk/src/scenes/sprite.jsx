import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Peach sprite from the "SMW-style Princess Peach sprites" sheet by WizToad and GatetcVerde
// (made for Mario Worlds Delta, Green Baron Games). Please keep the credit on the credits slide.
// The first standing "BIG" sprite is cropped from the sheet and voxelised at runtime, 1 pixel = 1 cube.
const SRC = `${import.meta.env.BASE_URL}peach-sheet.png`
const CROP = { x: 8, y: 123, w: 22, h: 37 }

function loadCells() {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onerror = reject
    img.onload = () => {
      const cv = document.createElement('canvas')
      cv.width = CROP.w; cv.height = CROP.h
      const ctx = cv.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, CROP.x, CROP.y, CROP.w, CROP.h, 0, 0, CROP.w, CROP.h)
      const d = ctx.getImageData(0, 0, CROP.w, CROP.h).data
      const bg = [d[0], d[1], d[2]] // top-left corner is sheet background
      // Flood-fill the background from the crop edges only. A global colour key would also
      // delete the face, whose skin tone is almost the same as the sheet's beige.
      const W = CROP.w, H = CROP.h
      const isBg = (i) => d[i + 3] < 128 || Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]) < 14
      const gone = new Uint8Array(W * H)
      const stack = []
      const push = (x, y) => {
        if (x < 0 || y < 0 || x >= W || y >= H || gone[y * W + x] || !isBg((y * W + x) * 4)) return
        gone[y * W + x] = 1
        stack.push(x, y)
      }
      for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1) }
      for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y) }
      while (stack.length) {
        const y = stack.pop(), x = stack.pop()
        push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1)
      }
      const cells = []
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (gone[y * W + x]) continue
        const i = (y * W + x) * 4
        cells.push({ x, y, r: d[i], g: d[i + 1], b: d[i + 2] })
      }
      resolve(cells)
    }
    img.src = SRC
  })
}

// Pink/magenta dress pixels -> white dress (Fire Peach), keeping the shading.
function toFire(c) {
  const hsl = {}
  c.getHSL(hsl, THREE.SRGBColorSpace)
  const pink = (hsl.h > 0.86 || hsl.h < 0.03) && hsl.s > 0.4 && hsl.l < 0.65
  if (!pink) return c.clone()
  return new THREE.Color().setHSL(0.66, 0.12, 0.6 + 0.4 * hsl.l, THREE.SRGBColorSpace)
}

// The old Fire Peach palette bug: dark hair, magenta eyes, red crown, orange dress.
function toBug(c, cell) {
  const hsl = {}
  c.getHSL(hsl, THREE.SRGBColorSpace)
  const dark = hsl.l < 0.35
  if (dark && cell.y >= 8 && cell.y <= 12 && cell.x >= 10 && cell.x <= 17) return new THREE.Color('#ff3fd0')
  const gold = hsl.h > 0.08 && hsl.h < 0.18 && hsl.s > 0.3
  if (gold) {
    return cell.y <= 4
      ? new THREE.Color().setHSL(0.0, 0.75, hsl.l * 0.8, THREE.SRGBColorSpace)
      : new THREE.Color().setHSL(0.0, 0.03, hsl.l * 0.32, THREE.SRGBColorSpace)
  }
  const pink = (hsl.h > 0.86 || hsl.h < 0.03) && hsl.s > 0.4 && hsl.l < 0.65
  if (pink) return new THREE.Color().setHSL(0.055, 0.9, Math.min(0.62, hsl.l + 0.08), THREE.SRGBColorSpace)
  return c.clone()
}

function Voxels({ cells, cycle, ghostRows, spin, scale, bug }) {
  const mesh = useRef()
  const group = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const tmp = useMemo(() => new THREE.Color(), [])
  const ghost = useMemo(() => new THREE.Color('#6b5a8a'), [])
  const base = useMemo(() => cells.map((c) => new THREE.Color().setRGB(c.r / 255, c.g / 255, c.b / 255, THREE.SRGBColorSpace)), [cells])
  const fire = useMemo(() => base.map(toFire), [base])
  // `from` colours: normal Peach, or the buggy palette when `bug` is set.
  const from = useMemo(() => (bug ? base.map((c, i) => toBug(c, cells[i])) : base), [bug, base, cells])

  useLayoutEffect(() => {
    cells.forEach((c, i) => {
      dummy.position.set(c.x - CROP.w / 2, CROP.h / 2 - c.y, 0)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  }, [cells, dummy])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    // bug mode starts on the bug (k=0), holds it, fades to the fix, holds, and back
    const phase = Math.sin((t / cycle) * Math.PI * 2) * 1.6
    const k = cycle ? THREE.MathUtils.smoothstep(bug ? -Math.cos((t / cycle) * Math.PI * 2) * 1.6 : phase, -0.8, 0.8) : 0
    cells.forEach((c, i) => {
      tmp.copy(from[i]).lerp(fire[i], k)
      if (ghostRows && c.y >= CROP.h - ghostRows) tmp.lerp(ghost, 0.55 + 0.25 * Math.sin(t * 4 + c.x))
      mesh.current.setColorAt(i, tmp)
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

/** cycle: seconds per Peach <-> Fire Peach fade (0 = stay Peach). ghostRows dims the lowest rows. */
export default function Sprite({ cycle = 0, ghostRows = 0, spin = true, scale = 0.2, bug = false }) {
  const [cells, setCells] = useState(null)
  useEffect(() => {
    let alive = true
    loadCells().then((c) => alive && setCells(c)).catch(() => {})
    return () => { alive = false }
  }, [])
  if (!cells) return null
  return <Voxels cells={cells} cycle={cycle} ghostRows={ghostRows} spin={spin} scale={scale} bug={bug} />
}
