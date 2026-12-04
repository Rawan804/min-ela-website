type LogoProps = {
  size?: number
  className?: string
}

export default function Logo({
  size = 100,
  className = '',
}: LogoProps) {
  return (
    <img
      src="/logo.png"
      alt="من إلى"
      width={size}
      height={size}
      className={`object-contain shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        transform: 'scale(1.3)',
      }}
    />
  )
}