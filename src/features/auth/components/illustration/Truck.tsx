import { Cuboid, FaceX, FaceY } from './iso'

const CARGO = { top: '#FFFFFF', left: '#E8F0EE', right: '#CBD9D6' }
const CAB = { top: '#3A7396', left: '#2C5F7F', right: '#1F4760' }
const CHASSIS = { top: '#1A3345', left: '#122533', right: '#0D1C27' }

function Wheel({ u }: { u: number }) {
  return <g><circle cx={u} cy={0} r={9} fill="#0E1C27" /><circle cx={u} cy={0} r={4} fill="#9FB3BD" /></g>
}

/** Modern furniture truck heading towards +x (the new home). Faces are built from the shared isometric primitives. */
export default function Truck({ x, y }: { x: number; y: number }) {
  const w = 62, cabW = 30, d = 40, z0 = 11
  return (
    <g>
      <Cuboid x={x} y={y + 2} z={6} w={w + cabW} d={d - 4} h={7} c={CHASSIS} round={1.5} />
      <Cuboid x={x} y={y} z={z0} w={w} d={d} h={42} c={CARGO}>
        <FaceY x={x} y={y + d} z={z0}>
          <rect x={0} y={9} width={w} height={7} fill="#72CCD0" />
          <rect x={9} y={21} width={22} height={9} rx={2.5} fill="#F0785D" />
          <rect x={36} y={22.5} width={16} height={2.5} rx={1.2} fill="#173044" opacity={0.55} />
          <rect x={36} y={27} width={11} height={2.5} rx={1.2} fill="#173044" opacity={0.35} />
        </FaceY>
      </Cuboid>
      <Cuboid x={x + w} y={y + 2} z={z0} w={cabW} d={d - 4} h={27} c={CAB} round={2}>
        <FaceY x={x + w} y={y + d - 2} z={z0}>
          <path d={`M5 14 H19 L25 14 V22 H5 Z`} fill="#BFEFF1" />
          <rect x={26} y={4} width={3} height={5} rx={1} fill="#F0785D" />
        </FaceY>
        <FaceX x={x + w + cabW} y={y + 2} z={z0}>
          <rect x={5} y={14} width={d - 14} height={10} rx={2} fill="#BFEFF1" />
          <rect x={4} y={3} width={8} height={4} rx={1.5} fill="#FFE9A8" />
          <rect x={d - 18} y={3} width={8} height={4} rx={1.5} fill="#FFE9A8" />
        </FaceX>
      </Cuboid>
      <FaceY x={x} y={y + d - 2} z={z0 - 2}>
        <Wheel u={16} /><Wheel u={w + 16} />
      </FaceY>
    </g>
  )
}
