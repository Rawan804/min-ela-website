import scanWide from '../../../shared/assets/box-scan-wide.avif'
export default function PrivacyNotice() {
  return <aside className="space-y-5"><img src={scanWide} alt="مسح رمز QR" className="h-[clamp(12rem,30vh,20rem)] w-full rounded-3xl object-cover" />
    <div className="rounded-3xl bg-navy p-6 text-white"><h3 className="text-2xl font-bold">أغراضك... خصوصيتك</h3><p className="mt-4 leading-8">القائمة متاحة لصاحب الطلب فقط، أو لقائد الفريق عند اختيار التعبئة من الشركة.</p><p className="mt-6 text-sm text-teal">نسجل أسماء الأغراض فقط. بلا صور، وبلا كميات.</p></div></aside>
}
