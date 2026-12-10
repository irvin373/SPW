import Sprite from './sprite.jsx'

// Lower rows are dimmed: poses still waiting for real Peach frames.
export default function Ghost() {
  return <Sprite from="peach" to="peach" cycle={0} ghostRows={4} scale={0.4} />
}
