import Sprite from './sprite.jsx'

// Generic palette swap: warm "plumber" colours cross-fade into Peach's.
export default function Swap() {
  return <Sprite from="plumber" to="peach" cycle={5} scale={0.4} />
}
