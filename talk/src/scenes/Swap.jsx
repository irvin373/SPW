import Sprite from './sprite.jsx'

// Peach's dress cross-fades to Fire Peach's white palette.
export default function Swap() {
  return <Sprite cycle={5} scale={0.2} />
}
