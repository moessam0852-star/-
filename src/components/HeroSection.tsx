import { motion, useReducedMotion } from 'motion/react';
import { MessageCircle, ArrowDownLeft, Phone } from 'lucide-react';
import { BRAND_MEDIA, CONTACT, buildWhatsAppHref } from '../data/products';
import { BrandImage } from './BrandImage';
import { ParallaxCaneBackdrop } from './SugarcaneDecor';

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const heroWhatsAppHref = buildWhatsAppHref(
    'مرحبًا، أود طلب علب القصب الطازج المقشر والمقطع من موقعكم.'
  );

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#FAF8F5] scroll-mt-[72px] pt-0 pb-10 sm:pt-4 sm:pb-12 lg:pt-5 lg:pb-14"
    >
      <ParallaxCaneBackdrop side="both" intensity={30} />

      <div className="relative mx-auto max-w-[1344px] sm:px-6 lg:px-8">
        {/* Full-Width Opening Campaign Banner — First & Dominant on Both Mobile and Desktop */}
        <motion.div
          initial={prefersReducedMotion ? false : { y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full overflow-hidden bg-[#F6EFE0] sm:rounded-2xl sm:border sm:border-[#D6C7B2]/80 sm:shadow-[0_18px_45px_-20px_rgba(47,82,51,0.24)]"
        >
          <div className="aspect-[16/9] w-full">
            <BrandImage
              src={BRAND_MEDIA.heroBanner}
              alt="القصب الأفضل في علبة شيك — جميع أحجام العلب مع التحضير الصحي بالقفازات وشعار النظافة والجودة فوق أي حاجة ورقم التواصل 01556212995"
              className="w-full h-full object-cover object-center"
              fallbackTitle="القصب الأفضل في علبة شيك"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </motion.div>

        {/* Clean Action Strip Immediately Below the Campaign Image */}
        <div className="mx-auto max-w-7xl px-4 sm:px-2 pt-6 sm:pt-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pb-2">
            <div className="text-right space-y-2 max-w-2xl">
              <p className="text-xs sm:text-sm font-semibold text-[#2F5233]">
                <span>طازج يوميًا</span>
                <span aria-hidden="true" className="mx-2 text-[#BFA98B]">
                  ·
                </span>
                <span>مقشر ومقطع بعناية</span>
                <span aria-hidden="true" className="mx-2 text-[#BFA98B]">
                  ·
                </span>
                <span>داخل مصر</span>
              </p>

              <h1 className="font-display text-2xl sm:text-3xl lg:text-[2.2rem] font-extrabold text-[#1E241E] leading-[1.3] [text-wrap:balance]">
                القصب الأفضل في <span className="text-[#2F5233]">علبة شيك</span>
              </h1>

              <p className="text-sm sm:text-base text-[#4C564C] leading-[1.75]">
                قصب طازج مقشر ومقطع وجاهز للأكل فورًا، محضّر بالقفازات لأن{' '}
                <strong className="font-bold text-[#1E241E]">
                  النظافة والجودة فوق أي حاجة
                </strong>
                .
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={heroWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 h-12 px-6 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm sm:text-base font-bold hover:bg-[#244127] active:scale-[0.99] transition-all duration-200 shadow-sm hover:shadow-md whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
              >
                <MessageCircle className="w-5 h-5 shrink-0" />
                <span>اطلب الآن عبر واتساب</span>
              </a>

              <a
                href="#products"
                className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl border border-[#D6C7B2] bg-[#FAF8F5] text-[#1E241E] text-sm sm:text-base font-semibold hover:bg-[#F3EFE8] hover:border-[#2F5233]/40 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
              >
                <span>تصفح العلب</span>
                <ArrowDownLeft className="w-4 h-4 text-[#2F5233]" />
              </a>

              <a
                href={CONTACT.phoneTelHref}
                className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-xl border border-[#D6C7B2]/75 bg-[#F3EFE8] text-[#1E241E] text-sm font-bold hover:border-[#2F5233]/40 hover:text-[#2F5233] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
              >
                <Phone className="w-4 h-4 text-[#2F5233]" />
                <span dir="ltr" className="tabular-nums">
                  {CONTACT.phoneDisplay}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
