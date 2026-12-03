interface CrateProps {
  x: number
  y: number
  w: number
  h: number
  /** Which edge carries the wider lid bar. */
  lid: 'top' | 'bottom'
}

const LID = 7

function Crate({ x, y, w, h, lid }: CrateProps) {
  const bodyY = lid === 'top' ? y + LID : y
  const lidY = lid === 'top' ? y : y + h - LID
  return (
    <g className="contact-crate">
      <rect x={x + 3} y={bodyY} width={w - 6} height={h - LID} rx="3" />
      <rect x={x} y={lidY} width={w} height={LID} rx="2" />
    </g>
  )
}

/** Faint outlined crates in the corners of the navy panel (decorative only). */
export default function CratesDecor() {
  return (
    <>
      <svg className="contact-decor contact-decor-top" viewBox="0 0 202 122" aria-hidden="true">
        <Crate x={1} y={1} w={98} h={58} lid="bottom" />
        <Crate x={104} y={1} w={96} h={55} lid="bottom" />
        <Crate x={54} y={64} w={94} h={50} lid="bottom" />
      </svg>
      <svg className="contact-decor contact-decor-bottom" viewBox="0 0 204 116" aria-hidden="true">
        <Crate x={52} y={1} w={98} h={56} lid="top" />
        <Crate x={1} y={58} w={98} h={57} lid="top" />
        <Crate x={104} y={58} w={99} h={57} lid="top" />
      </svg>
    </>
  )
}
