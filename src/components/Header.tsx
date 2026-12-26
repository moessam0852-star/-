import { useEffect, useState } from 'react';
import { ShoppingBag, Phone, MessageCircle, Menu, X, Lock } from 'lucide-react';
import { BRAND_MEDIA, CONTACT, buildWhatsAppHref, formatBoxCount } from '../data/products';
import { BrandImage } from './BrandImage';

interface HeaderProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAdmin: () => void;
}

const NAV_LINKS = [
  { href: '#home', id: 'home', label: 'الرئيسية' },
  { href: '#quality', id: 'quality', label: 'النظافة والجودة' },
  { href: '#products', id: 'products', label: 'المنتجات' },
  { href: '#contact', id: 'contact', label: 'تواصل معنا' },
];

export function Header({ cartCount, onOpenCart, onOpenAdmin }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const directWhatsAppHref = buildWhatsAppHref(
    'مرحبًا، أود الاستفسار وطلب علب القصب الطازج.'
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    const sectionIds = NAV_LINKS.map((l) => l.id);
    const updateActive = () => {
      const scrollMarker = window.scrollY + 140;
      let current = 'home';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollMarker) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#D6C7B2]/60">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex h-[68px] items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Zone 1: Circular Logo & Brand Wordmark */}
          <a
            href="#home"
            className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233] rounded-lg"
            aria-label="العودة إلى الرئيسية — القصب الأفضل في علبة شيك"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#D6C7B2] bg-[#F7F6F1] shrink-0 transition-transform duration-200 group-hover:scale-105">
              <BrandImage
                src={BRAND_MEDIA.logo}
                alt="شعار THE BEST SUGARCANE — القصب الأفضل في علبة شيك — EST. 2026"
                className="w-full h-full object-cover scale-[1.68]"
                fallbackTitle="القصب الأفضل"
                loading="eager"
              />
            </div>
            <span className="font-display text-base sm:text-lg font-bold text-[#2F5233] whitespace-nowrap shrink-0">
              القصب الأفضل
            </span>
          </a>

          {/* Zone 2: Primary Navigation */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-5 lg:gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 py-1 after:content-[''] after:absolute after:bottom-0 after:right-0 after:h-[2px] after:bg-[#2F5233] after:transition-all after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233] rounded ${
                    isActive
                      ? 'text-[#2F5233] font-bold after:w-full'
                      : 'text-[#1E241E] hover:text-[#2F5233] after:w-0 hover:after:w-full'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Cart, Workers Portal & Direct Contact */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="بوابة العمال والإدارة"
              className="hidden md:inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-lg border border-[#D6C7B2] bg-[#F3EFE8] text-[#1E241E] hover:border-[#2F5233]/50 hover:text-[#2F5233] transition-colors cursor-pointer shrink-0 whitespace-nowrap text-xs lg:text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
            >
              <Lock className="w-4 h-4 text-[#2F5233]" />
              <span>للعمال</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={
                cartCount > 0
                  ? `فتح سلة التسوق (${formatBoxCount(cartCount)})`
                  : 'فتح سلة التسوق (فارغة)'
              }
              className="relative inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 px-2.5 sm:px-3 rounded-lg border border-[#D6C7B2] bg-[#FAF8F5] text-[#1E241E] hover:bg-[#F3EFE8] hover:border-[#2F5233]/40 transition-colors cursor-pointer shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
            >
              <ShoppingBag className="w-[18px] h-[18px] text-[#2F5233]" />
              <span className="hidden sm:inline text-sm font-semibold">السلة</span>
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#2F5233] text-[#FAF8F5] text-xs font-bold tabular-nums">
                {cartCount}
              </span>
            </button>

            <a
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`تواصل عبر واتساب على الرقم ${CONTACT.phoneLocal}`}
              className="inline-flex items-center justify-center gap-2 h-10 px-2.5 sm:px-4 rounded-lg bg-[#2F5233] text-[#FAF8F5] hover:bg-[#244127] transition-colors shrink-0 whitespace-nowrap text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
            >
              <MessageCircle className="w-[18px] h-[18px] shrink-0" />
              <span dir="ltr" className="hidden xl:inline tabular-nums">
                {CONTACT.phoneLocal}
              </span>
              <span className="xl:hidden hidden sm:inline">واتساب</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D6C7B2] text-[#1E241E] hover:bg-[#F3EFE8] transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-menu"
          className="md:hidden border-t border-[#D6C7B2]/60 bg-[#FAF8F5] px-4 py-4 space-y-3 shadow-lg"
        >
          <nav aria-label="قائمة الموبايل" className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3 py-2.5 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2F5233]/10 text-[#2F5233] font-bold'
                      : 'text-[#1E241E] hover:bg-[#F3EFE8] hover:text-[#2F5233]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdmin();
              }}
              className="mt-1 flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-bold text-[#2F5233] bg-[#F3EFE8] hover:bg-[#E7DFD2] transition-colors text-right cursor-pointer"
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>للعمال (إدارة الأسعار والعرض)</span>
            </button>
          </nav>

          <div className="pt-3 border-t border-[#D6C7B2]/50 flex items-center gap-2.5">
            <a
              href={CONTACT.phoneTelHref}
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-lg border border-[#D6C7B2] bg-[#FAF8F5] text-[#1E241E] font-semibold text-sm hover:bg-[#F3EFE8]"
            >
              <Phone className="w-4 h-4 text-[#2F5233]" />
              <span dir="ltr" className="tabular-nums">
                {CONTACT.phoneLocal}
              </span>
            </a>
            <a
              href={directWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-[#2F5233] text-[#FAF8F5] font-semibold text-sm hover:bg-[#244127]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>اطلب عبر واتساب</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
