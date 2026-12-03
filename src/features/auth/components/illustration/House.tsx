import { Cuboid, FaceX, FaceY, Pane, poly, type Shade } from './iso'

export interface HousePalette { body: Shade; roof: string; roofCap: string; door: string }

interface Props {
  x: number; y: number; w: number; d: number; h: number; roofH: number
  palette: HousePalette
  /** Door position along the front face and window positions (u offsets). */
  doorU: number; frontWindows: number[]; sideWindows: number[]
  chimney?: boolean
}

/** One house: box body, gable roof, door and windows. Used for both the old and the new home. */
export default function House({ x, y, w, d, h, roofH, palette, doorU, frontWindows, sideWindows, chimney }: Props) {
  const yF = y + d
  const ridgeY = y + d / 2
  return (
    <g>
      <Cuboid x={x} y={y} w={w} d={d} h={h} c={palette.body}>
        <FaceY x={x} y={yF}>
          <rect x={doorU} y={0} width={17} height={31} rx={3} fill={palette.door} />
          <circle cx={doorU + 13} cy={15} r={1.4} fill="#fff" />
          {frontWindows.map((u) => <Pane key={u} u={u} v={h * 0.42} w={15} h={17} />)}
        </FaceY>
        <FaceX x={x + w} y={y}>
          {sideWindows.map((u) => <Pane key={u} u={u} v={h * 0.42} w={15} h={17} />)}
        </FaceX>
      </Cuboid>
      {chimney && <Cuboid x={x + w - 22} y={ridgeY + 6} z={h + 16} w={10} d={10} h={24} c={{ top: '#B98F7C', left: '#9C7664', right: '#80604F' }} round={1.5} />}
      {/* gable wall, roof end, then the front slope with a small overhang */}
      <polygon points={poly([[x + w, y, h], [x + w, yF, h], [x + w, ridgeY, h + roofH]])} fill={palette.body.right} stroke={palette.body.right} strokeWidth={2} strokeLinejoin="round" />
      <polygon points={poly([[x - 5, yF + 6, h - 4], [x + w, yF + 6, h - 4], [x + w, ridgeY, h + roofH], [x - 5, ridgeY, h + roofH]])} fill={palette.roof} stroke={palette.roof} strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={poly([[x + w, yF + 6, h - 4], [x + w + 4, yF + 6, h - 6], [x + w + 4, ridgeY, h + roofH - 2], [x + w, ridgeY, h + roofH]])} fill={palette.roofCap} />
    </g>
  )
}
