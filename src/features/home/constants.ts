import type { HomeStep, ServiceHighlight } from './types/home.types'
export const SERVICE_HIGHLIGHTS: ServiceHighlight[] = [
  { title: 'تأجير صناديق فقط', description: '   صناديق متينة ، تصل الى بابك ونستلمها بعد الانتهاء ' },
   { title: 'تأجير صناديق + نقل', description: 'نوفّر الصناديق لتعبئة أغراضك وننقلها إلى الوجهة المحددة' },
  { title: 'نقل الأثاث فقط', description: 'نغلف أثاثك  وننقله بأمان إلى عنوانك الجديد' },
   { title: 'النقل الكامل', description: 'العملية كاملة ؛التغليف ،التعبئة ،النقل ،الفك والتركيب' }]
export const WHY_POINTS = ['تعرف محتوى كل صندوق عبر QR', 'صناديق تحمي أغراضك وتقلل الهدر', 'ضمان مسترد وشروط واضحة', 'فريق يعتني بالتفاصيل من البداية للنهاية']
export const HOME_STEPS: HomeStep[] = [
  { title: 'اختر خدمتك', description: 'حدد الصناديق والعناوين والموعد.' }, { title: 'نجهّز نقلتك', description: 'نؤكد التفاصيل ونوصل الصناديق.' }, { title: 'انتقل براحة', description: 'ننقل أغراضك، ثم نسترجع الصناديق.' }]
