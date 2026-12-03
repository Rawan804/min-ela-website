export default function FormError({ message }: { message: string | null }) {
  return message ? <p className="au-form-error" role="alert">{message}</p> : null
}
