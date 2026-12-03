import type { ReactNode } from 'react'

/** Isometric projection helpers: world (x, y, z) → screen. x runs right-down, y left-down, z up. */
export const pt = (x: number, y: number, z: number): [number, number] => [(x - y) * 0.866, (x + y) * 0.5 - z]
type P3 = [number, number, number]
export const poly = (points: P3[]) => points.map(([x, y, z]) => pt(x, y, z).map((n) => n.toFixed(1)).join(',')).join(' ')

export interface Shade { top: string; left: string; right: string }

interface CuboidProps { x: number; y: number; z?: number; w: number; d: number; h: number; c: Shade; round?: number; children?: ReactNode }

/** A soft-3D box: three shaded faces with rounded joins (stroke = fill). Children are drawn on top. */
export function Cuboid({ x, y, z = 0, w, d, h, c, round = 2.5, children }: CuboidProps) {
  const t = z + h
  const stroke = { strokeWidth: round, strokeLinejoin: 'round' as const }
  return (
    <g>
      <polygon points={poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]])} fill={c.left} stroke={c.left} {...stroke} />
      <polygon points={poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]])} fill={c.right} stroke={c.right} {...stroke} />
      <polygon points={poly([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={c.top} stroke={c.top} {...stroke} />
      {children}
    </g>
  )
}

/** Draw 2D shapes on the face of a box that looks towards +y (u runs along x, v is height). */
export function FaceY({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: ReactNode }) {
  const [ox, oy] = pt(x, y, z)
  return <g transform={`matrix(0.866 0.5 0 -1 ${ox} ${oy})`}>{children}</g>
}
/** Face that looks towards +x (u runs along y, v is height). */
export function FaceX({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: ReactNode }) {
  const [ox, oy] = pt(x, y, z)
  return <g transform={`matrix(-0.866 0.5 0 -1 ${ox} ${oy})`}>{children}</g>
}
/** The ground plane (u along x, v along y). */
export function Floor({ x, y, z = 0, children }: { x: number; y: number; z?: number; children: ReactNode }) {
  const [ox, oy] = pt(x, y, z)
  return <g transform={`matrix(0.866 0.5 -0.866 0.5 ${ox} ${oy})`}>{children}</g>
}

/** Window on a face plane: white frame, glass (tinted by the theme) and a warm light that breathes. */
export function Pane({ u, v, w, h }: { u: number; v: number; w: number; h: number }) {
  return (
    <g>
      <rect x={u - 2} y={v - 2} width={w + 4} height={h + 4} rx={2.5} fill="#fff" />
      <rect x={u} y={v} width={w} height={h} rx={1.5} fill="var(--au-glass)" />
      <rect className="au-glow" x={u} y={v} width={w} height={h} rx={1.5} fill="#FFD98A" />
      <path d={`M${u + w / 2} ${v}V${v + h}M${u} ${v + h / 2}H${u + w}`} stroke="#fff" strokeWidth={1.6} />
    </g>
  )
}
