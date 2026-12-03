export default function InfoNotice({ title, text }: { title: string; text: string }) {
  return <div className="rounded-3xl bg-sand p-5"><h3 className="text-xl font-bold">{title}</h3><p className="mt-3 text-sm">{text}</p></div>
}
