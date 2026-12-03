import { Link } from 'react-router-dom'
import Logo from './Logo'
import { FOOTER_LINKS } from '../constants/navigation'

export default function Footer() {
  return (
    <footer dir="rtl" className="bg-navy text-white">
      <div className="site-footer-inner grid gap-8 py-8 md:grid-cols-[2fr_1fr_1fr] md:gap-10">
        <div>
          <Logo size={56} />
          <p className="mt-3 text-lg font-bold">من إلى... نقلة أهدأ، وبداية أجمل.</p>
          <p className="mt-2 max-w-md text-sm leading-7 text-white/80">
            صناديق ذكية قابلة لإعادة الاستخدام، ونقل يريح بالك.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 text-sm">
          <h4 className="mb-1 text-base font-bold text-teal">روابط سريعة</h4>
          {FOOTER_LINKS.map((link) => (
            <Link key={link.label} to={link.to} className="text-white/85 transition-colors hover:text-teal">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex flex-col items-start gap-3 text-sm">
          <h4 className="mb-1 text-base font-bold text-teal">تواصل معنا</h4>
          <span className="text-white/85">دمشق، سوريا</span>
          <span className="text-white/85">خدمة العملاء من السبت إلى الخميس</span>
          <Link to="/contact" className="text-white/85 transition-colors hover:text-teal">
            تواصل معنا لترتيب نقلك القادم
          </Link>
        </div>

        <div className="border-t border-white/15 pt-4 text-center text-xs text-white/70 md:col-span-3">
          جميع الحقوق محفوظة لمن إلى
        </div>
      </div>
    </footer>
  )
}
