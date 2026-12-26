import { ShieldCheck, Sparkles, PackageCheck, Hand } from 'lucide-react';
import { BRAND_MEDIA, QUALITY_STANDARDS } from '../data/products';
import { BrandImage } from './BrandImage';
import { ParallaxCaneBackdrop } from './SugarcaneDecor';

const STANDARD_ICONS = [Sparkles, Hand, PackageCheck, ShieldCheck];

export function QualitySection() {
  return (
    <section
      id="quality"
      className="relative overflow-hidden bg-[#F3EFE8] border-y border-[#D6C7B2]/60 scroll-mt-[72px] py-16 sm:py-20 lg:py-24"
    >
      <ParallaxCaneBackdrop side="right" intensity={38} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Circular Brand Logo Seal Column */}
          <div className="lg:col-span-5 flex flex-col items-center text-center">
            <div className="relative p-2.5 sm:p-3 rounded-full border border-[#D6C7B2] bg-[#FAF8F5] shadow-[0_14px_38px_-18px_rgba(47,82,51,0.22)]">
              <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full overflow-hidden border border-[#D6C7B2]/70 bg-[#F7F6F1]">
                <BrandImage
                  src={BRAND_MEDIA.logo}
                  alt="الختم الدائري الرسمي لعلامة THE BEST SUGARCANE — القصب الأفضل في علبة شيك — EST. 2026"
                  className="w-full h-full object-cover scale-[1.68]"
                  fallbackTitle="القصب الأفضل في علبة شيك"
                />
              </div>
            </div>

            <div className="mt-6 space-y-2 max-w-sm">
              <p className="font-display text-xl font-bold text-[#2F5233]">
                النظافة والجودة فوق أي حاجة
              </p>
              <p className="text-sm text-[#4C564C] leading-relaxed">
                <span>طبيعي 100%</span>
                <span aria-hidden="true" className="mx-2 text-[#BFA98B]">
                  ·
                </span>
                <span>تجهيز طازج يوميًا</span>
                <span aria-hidden="true" className="mx-2 text-[#BFA98B]">
                  ·
                </span>
                <span>تغليف آمن للغذاء</span>
              </p>
            </div>
          </div>

          {/* Editorial Quality Standards Column */}
          <div className="lg:col-span-7 text-right">
            <p className="text-sm font-semibold text-[#2F5233] mb-2">
              معايير التحضير والتغليف
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E241E] leading-[1.3] [text-wrap:balance]">
              لأن صحتك وراحتك أولًا، نهتم بكل تفصيلة قبل وصول العلبة إليك
            </h2>
            <p className="mt-4 text-base text-[#4C564C] leading-[1.85] max-w-2xl">
              من اختيار أعواد القصب الطازجة وحتى إغلاق العبوة النهائية، تمر كل علبة
              بخطوات نظافة وتجهيز دقيقة لتصلك جاهزة للأكل فورًا بأفضل طعم وأعلى درجة أمان.
            </p>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
              {QUALITY_STANDARDS.map((item, idx) => {
                const Icon = STANDARD_ICONS[idx] ?? ShieldCheck;
                return (
                  <div
                    key={item.id}
                    className="pt-5 border-t border-[#D6C7B2]/80 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#2F5233]/10 text-[#2F5233]">
                        <Icon className="w-[18px] h-[18px]" />
                      </span>
                      <span className="font-display text-xs font-bold text-[#7A6347] tabular-nums">
                        {item.index}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#1E241E] mt-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#4C564C] leading-[1.75]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
