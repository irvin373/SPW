import Sprite from './sprite.jsx'

// Lower rows are dimmed: poses still waiting for real Peach frames.
export default function Ghost() {
  return <Sprite ghostRows={7} scale={0.2} />
}
