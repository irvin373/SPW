import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Recreates the original water-tile bug: a 40x25 tile SMW screen (sky, tower, grass platform, water).
const COLS = 40, ROWS = 25, T = 8
const PW = 10, PH = PW * (ROWS / COLS)
const PLAT_TOP = 75, PLAT_H = 22 // platform strip in canvas px
const WATER_ROW = 21, BUG_ROW = 22 // wave surface row; first row the logo tiles overwrite
const SHEET = { x: 8, y: 123, w: 22, h: 37 }

function drawBackground(g) {
  g.fillStyle = '#a9e3ea'; g.fillRect(0, 0, COLS * T, ROWS * T)
  // clouds
  g.fillStyle = '#ffffff'
  ;[[250, 18, 52, 14], [270, 30, 44, 12], [0, 40, 24, 12], [8, 50, 30, 10]].forEach(([x, y, w, h]) => g.fillRect(x, y, w, h))
  // hills either side of the tower
  g.fillStyle = '#58a73b'
  for (let i = 0; i < 22; i++) g.fillRect(0, PLAT_TOP + PLAT_H + i * 4 - 20, 22 - i, 4)
  g.fillRect(0, PLAT_TOP + PLAT_H, 14, 70)
  g.fillRect(COLS * T - 14, PLAT_TOP + PLAT_H, 14, 70)
  // tower: olive diamonds, narrower above the platform
  const tower = (x0, x1, y0, y1) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const d = Math.abs(((x + 4) % 16) - 8) + Math.abs(((y + 4) % 16) - 8)
      g.fillStyle = d < 6 ? '#a8a24e' : d < 9 ? '#8c8d3f' : '#6f7e3a'
      g.fillRect(x, y, 1, 1)
    }
    g.fillStyle = '#1a1a1a'; g.fillRect(x0 - 1, y0, 1, y1 - y0); g.fillRect(x1, y0, 1, y1 - y0)
  }
  tower(38, 244, 0, PLAT_TOP)
  tower(18, 306, PLAT_TOP + PLAT_H, WATER_ROW * T)
  // "?" block outline (dashed)
  g.strokeStyle = '#d9a441'; g.setLineDash([2, 2]); g.strokeRect(268.5, 4.5, 15, 15); g.setLineDash([])
  // grass platform
  g.fillStyle = '#000'; g.fillRect(0, PLAT_TOP, COLS * T, PLAT_H)
  g.fillStyle = '#6fd25f'; g.fillRect(0, PLAT_TOP + 2, COLS * T, PLAT_H - 4)
  g.fillStyle = '#e8ffe0'
  for (let x = 4; x < COLS * T; x += 14) { g.beginPath(); g.ellipse(x + 5, PLAT_TOP + PLAT_H / 2, 5, 3.5, 0, 0, 7); g.fill() }
}

function waterTile(g, x, y, row, t) {
  g.fillStyle = row === WATER_ROW ? '#8ec3f2' : '#2f6fd1'
  g.fillRect(x, y, T, T)
  if (row === WATER_ROW) {
    g.fillStyle = '#ffffff'; g.fillRect(x, y + 3 + Math.round(Math.sin(t * 2 + x * 0.2)), T, 1)
    g.fillStyle = '#1b4fa8'; g.fillRect(x, y + T - 2, T, 2)
  } else {
    g.fillStyle = '#4b8bea'; g.fillRect(x + ((row + Math.floor(t * 2)) % 2) * 4, y + 3, 3, 1)
  }
}

// Tiles the logo borrowed from the water: white cells with black grid lines.
function bugTile(g, x, y, flick) {
  g.fillStyle = flick ? '#d9d9d9' : '#ffffff'; g.fillRect(x, y, T, T)
  g.fillStyle = '#000'
  g.fillRect(x, y, T, 1); g.fillRect(x, y, 1, T); g.fillRect(x + 3, y, 1, T); g.fillRect(x, y + 3, T, 1)
}

// Tiny hand-drawn Yoshi (16x16, facing right).
const YOSHI = [
  '.......KKKK.....', '......KGGGGK....', '.....KGGGWWK....', '.....KGGGKWK....',
  '....KKGGGGGGKK..', '...KGGGGGGGGGGK.', '...KGGGGGGKKGGK.', '..KGGGGGGGGKKK..',
  '..KGGRRRGGWWK...', '.KGGGRRRGGWWWK..', '.KGGGGGGGGWWWK..', '..KGGGGGGGWWK...',
  '..KKGGGGGGKK....', '...KOOKKOOK.....', '..KOOOOKOOOOK...', '..KKKKK.KKKKK...',
]
const YPAL = { K: '#111', G: '#3fb83f', W: '#ffffff', R: '#d6244a', O: '#f08a1c' }
function makeYoshi() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16
  const g = c.getContext('2d')
  YOSHI.forEach((row, y) => [...row].forEach((ch, x) => { if (YPAL[ch]) { g.fillStyle = YPAL[ch]; g.fillRect(x, y, 1, 1) } }))
  return c
}

// Peach cut out of the sprite sheet: flood-fill the background from the crop edges only (keeps her face).
function loadPeach(cb) {
  const img = new Image()
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = SHEET.w; c.height = SHEET.h
    const g = c.getContext('2d'); g.drawImage(img, SHEET.x, SHEET.y, SHEET.w, SHEET.h, 0, 0, SHEET.w, SHEET.h)
    const d = g.getImageData(0, 0, SHEET.w, SHEET.h), p = d.data
    const bg = [p[0], p[1], p[2]]
    const near = (i) => Math.abs(p[i] - bg[0]) < 14 && Math.abs(p[i + 1] - bg[1]) < 14 && Math.abs(p[i + 2] - bg[2]) < 14
    const stack = []
    for (let x = 0; x < SHEET.w; x++) stack.push([x, 0], [x, SHEET.h - 1])
    for (let y = 0; y < SHEET.h; y++) stack.push([0, y], [SHEET.w - 1, y])
    while (stack.length) {
      const [x, y] = stack.pop()
      if (x < 0 || y < 0 || x >= SHEET.w || y >= SHEET.h) continue
      const i = (y * SHEET.w + x) * 4
      if (p[i + 3] === 0 || !near(i)) continue
      p[i + 3] = 0
      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1])
    }
    // dress pink -> white (matches the screenshot's Peach)
    for (let i = 0; i < p.length; i += 4) {
      if (p[i + 3] && p[i] > p[i + 1] + 40 && p[i + 2] > p[i + 1] + 10) {
        const l = Math.min(255, 175 + (p[i] - p[i + 1]) * 0.35)
        p[i] = l; p[i + 1] = l; p[i + 2] = Math.min(255, l + 8)
      }
    }
    g.putImageData(d, 0, 0)
    cb(c)
  }
  img.src = `${import.meta.env.BASE_URL}peach-sheet.png`
}

export default function Bugs() {
  const peach = useRef(null)
  const pos = useRef({ x: 14 }).current
  const yoshi = useMemo(makeYoshi, [])
  const { canvas, bg, tex } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = COLS * T; c.height = ROWS * T
    const b = document.createElement('canvas'); b.width = c.width; b.height = c.height
    drawBackground(b.getContext('2d'))
    const tx = new THREE.CanvasTexture(c)
    tx.magFilter = THREE.NearestFilter; tx.minFilter = THREE.NearestFilter; tx.colorSpace = THREE.SRGBColorSpace
    return { canvas: c, bg: b, tex: tx }
  }, [])
  useEffect(() => { loadPeach((c) => { peach.current = c }) }, [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const phase = (t % 7) / 7
    // 0-.3 clean, .3-.55 bug spreads left->right, .55-.85 glitched, .85-1 recovers
    const spread = phase < 0.3 ? 0 : phase < 0.55 ? (phase - 0.3) / 0.25 : phase < 0.85 ? 1 : 1 - (phase - 0.85) / 0.15
    const g = canvas.getContext('2d')
    g.imageSmoothingEnabled = false
    g.drawImage(bg, 0, 0)
    const cut = spread * COLS
    for (let r = WATER_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const bad = r >= BUG_ROW && c < cut && (spread < 1 || phase < 0.85)
      if (bad) bugTile(g, c * T, r * T, Math.random() < 0.06)
      else waterTile(g, c * T, r * T, r, t)
    }
    if (spread > 0.5) for (let i = 0; i < 8; i++) {
      g.fillStyle = Math.random() < 0.5 ? '#000' : '#ff3b3b'
      g.fillRect(Math.random() * COLS * T, (BUG_ROW + Math.random() * (ROWS - BUG_ROW)) * T, 1, 1)
    }
    if (peach.current) { // Peach paces on the platform; when the bug hits she stops, hops and calls for help
      const calling = spread > 0 && (spread < 1 || phase < 0.85)
      if (!calling) pos.x = 14 + (Math.sin(t * 0.5) * 0.5 + 0.5) * 120
      const x = pos.x
      const h = SHEET.h * 0.8, w = SHEET.w * 0.8
      const hop = calling ? Math.abs(Math.sin(t * 8)) * 4 : 0
      g.save()
      if (!calling && Math.cos(t * 0.5) < 0) { g.translate(x + w, 0); g.scale(-1, 1) } else g.translate(x, 0)
      g.drawImage(peach.current, 0, PLAT_TOP - h + 1 - hop, w, h)
      g.restore()
      if (calling) { // Yoshi pops in and out beside her (the "Yoshi vanished" bug)
        const on = Math.floor(t * 2.5) % 2 === 0
        const yx = Math.min(COLS * T - 30, x + w + 4), yh = 24
        if (on) g.drawImage(yoshi, yx, PLAT_TOP - yh + 1 - Math.abs(Math.sin(t * 5)) * 2, yh, yh)
        else for (let i = 0; i < 5; i++) { // puff of sparkles where he vanished
          g.fillStyle = i % 2 ? '#fff' : '#ffe14d'
          g.fillRect(yx + 4 + ((i * 7 + Math.floor(t * 12)) % 16), PLAT_TOP - 20 + ((i * 5 + Math.floor(t * 9)) % 16), 2, 2)
        }
      }
      if (calling && Math.floor(t * 3) % 4 !== 3) { // speech bubble, blinks
        const bw = 52, bh = 15, bx = Math.max(2, Math.min(COLS * T - bw - 2, x + w / 2 - bw / 2)), by = PLAT_TOP - h - bh - 6
        g.fillStyle = '#000'; g.fillRect(bx - 1, by - 1, bw + 2, bh + 2)
        g.fillStyle = '#fff'; g.fillRect(bx, by, bw, bh)
        g.fillStyle = '#000'; g.fillRect(x + w / 2 - 2, by + bh + 1, 5, 1)
        g.fillStyle = '#fff'; g.fillRect(x + w / 2 - 1, by + bh, 3, 1)
        g.fillStyle = '#d6244a'; g.textAlign = 'center'; g.textBaseline = 'middle'
        g.font = 'bold 9px "JetBrains Mono", monospace'; g.fillText('¡AYUDA!', bx + bw / 2, by + bh / 2 + 1)
      }
    }
    tex.needsUpdate = true
  })

  return (
    <mesh>
      <planeGeometry args={[PW, PH]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  )
}
