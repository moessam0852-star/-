import { Clock } from 'lucide-react';
import type { OfferConfig, Product } from '../types';
import { ProductCard } from './ProductCard';
import { ParallaxCaneBackdrop } from './SugarcaneDecor';
import { useOfferCountdown } from './OfferCountdownBanner';

interface ProductsSectionProps {
  products: Product[];
  offer: OfferConfig;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductsSection({
  products,
  offer,
  onAddToCart,
}: ProductsSectionProps) {
  const countdown = useOfferCountdown(offer.endsAt);

  return (
    <section
      id="products"
      className="relative overflow-hidden bg-[#FAF8F5] scroll-mt-[72px] py-16 sm:py-20 lg:py-24"
    >
      <ParallaxCaneBackdrop side="left" intensity={36} />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="text-right max-w-2xl">
            <p className="text-sm font-semibold text-[#2F5233] mb-2">
              مجموعة العلب الطازجة
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E241E] leading-[1.28] [text-wrap:balance]">
              اختر الحجم المناسب لك ولعائلتك
            </h2>
            <p className="mt-3 text-base text-[#4C564C] leading-[1.8]">
              جميع العبوات تُحضر وتُغلق طازجة عند الطلب. الحق عروض الفترة المحدودة قبل
              انتهاء الكمية وأضف أكثر من حجم إلى السلة أو اطلب مباشرة عبر واتساب.
            </p>
          </div>

          {offer.enabled && !countdown.expired && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-[#D6C7B2] bg-[#F3EFE8] px-4 py-2.5 text-sm font-bold text-[#1E241E] shrink-0">
              <Clock className="w-4 h-4 text-[#9B2C2C] shrink-0" />
              <span>متبقي على العرض:</span>
              <span dir="ltr" className="text-[#9B2C2C] tabular-nums">
                {countdown.days}ي : {String(countdown.hours).padStart(2, '0')}س :{' '}
                {String(countdown.minutes).padStart(2, '0')}د :{' '}
                {String(countdown.seconds).padStart(2, '0')}ث
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-7 items-stretch">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-[#4C564C]">
          الأسعار وتكلفة التوصيل داخل مصر تُؤكد مباشرة عند إرسال الطلب عبر واتساب.
        </p>
      </div>
    </section>
  );
}
