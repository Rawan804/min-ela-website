type LogoProps = {
  size?: number
  className?: string
}

export default function Logo({
  size = 72,
  className = '',
}: LogoProps) {
  return (
    <img
      src="/logo.jpg"
      alt="من إلى"
      width={size}
      height={size}
      className={`object-contain ${className}`}
    />
  )
}