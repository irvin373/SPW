import Sprite from './sprite.jsx'

// Same model, before/after: the buggy Fire Peach palette fades into the fixed one (white dress). 6 s loop.
export const FIREBUG_CYCLE = 6
export default function FireBug() {
  return <Sprite bug cycle={FIREBUG_CYCLE} scale={0.2} />
}
