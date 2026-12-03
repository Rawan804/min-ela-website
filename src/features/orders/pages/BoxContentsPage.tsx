import { useBoxItems } from '../hooks/useBoxItems'
import BoxItemsCard from '../components/BoxItemsCard'
import PrivacyNotice from '../components/PrivacyNotice'
import InfoNotice from '../components/InfoNotice'
export default function BoxContentsPage() {
  const { items, isLoading, addItem, renameItem, removeItem } = useBoxItems()
  return <div className="page-shell">
    <p className="page-crumbs">طلباتي / صناديقي / الصندوق ٠٢٤</p><h1 className="page-title">كل غرض... معروف مكانه</h1><p className="page-lead">امسح رمز QR على الصندوق للوصول إلى قائمة محتوياته بأمان.</p>
    <p role="note" className="card mt-5 text-sm">قائمة تجريبية محلية؛ لا يتوفر endpoint لمحتويات الصناديق في Backend.</p>
    {isLoading && <p role="status" className="mt-4">جارٍ تحميل محتويات الصندوق التجريبية…</p>}
    <div className="page-block grid gap-5 lg:grid-cols-[1.9fr_1fr]"><BoxItemsCard items={items} onAdd={addItem} onRename={renameItem} onRemove={removeItem} /><PrivacyNotice /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[1.9fr_1fr]"><InfoNotice title="عند بدء فحص الإرجاع" text="تم قفل التعديل: بدأت عملية فحص الإرجاع، القائمة للقراءة فقط." /><InfoNotice title="محتوى خاص ومحمّي" text="لا تملك صلاحية عرض محتويات هذا الصندوق." /></div></div>
}
