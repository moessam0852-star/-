import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, ShoppingBag, MessageCircle, Check } from 'lucide-react';
import type { Product } from '../types';
import {
  buildSingleProductWhatsAppHref,
  formatEgp,
  getDiscountPercent,
} from '../data/products';
import { BrandImage } from './BrandImage';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleDecrement = () => setQuantity((q) => Math.max(1, q - 1));
  const handleIncrement = () => setQuantity((q) => Math.min(20, q + 1));

  const handleAdd = () => {
    if (!product.available) return;
    onAddToCart(product, quantity);
    setJustAdded(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      timerRef.current = null;
    }, 1400);
  };

  const whatsappHref = buildSingleProductWhatsAppHref(product, quantity);
  const lineTotal = product.priceEgp * quantity;
  const discountPercent = getDiscountPercent(product.priceEgp, product.originalPriceEgp);
  const savingsTotal =
    discountPercent !== null && product.originalPriceEgp !== null
      ? (product.originalPriceEgp - product.priceEgp) * quantity
      : 0;

  return (
    <article
      className={`group flex flex-col h-full rounded-2xl bg-[#FFFFFF] border border-[#D6C7B2]/75 overflow-hidden shadow-[0_6px_20px_-14px_rgba(30,36,30,0.18)] transition-all duration-200 ${
        product.available
          ? 'hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-16px_rgba(47,82,51,0.22)]'
          : 'opacity-85'
      }`}
    >
      {/* Product Image with smooth hover zoom (matches exact 4:3 natural ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F3EFE8]">
        <BrandImage
          src={product.image}
          alt={product.imageAlt}
          fallbackTitle={product.name}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
            product.available ? 'group-hover:scale-105' : 'grayscale-[30%]'
          }`}
        />
        <span className="absolute top-3 right-3 px-3 py-1 rounded-md bg-[#2F5233] text-[#FAF8F5] text-xs font-bold shadow-sm">
          {product.weightLabel}
        </span>

        {discountPercent !== null && product.available && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#9B2C2C] text-[#FAF8F5] text-xs font-extrabold shadow-sm tabular-nums">
            خصم {discountPercent}%
          </span>
        )}

        {!product.available && (
          <div className="absolute inset-0 bg-[#1E241E]/45 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-lg bg-[#FAF8F5] text-[#1E241E] text-sm font-bold shadow">
              نفذت الكمية مؤقتًا
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 p-5 text-right">
        <p className="text-xs font-medium text-[#6C5E4B]">
          <span>{product.packagingType}</span>
          <span aria-hidden="true" className="mx-1.5 text-[#D6C7B2]">
            ·
          </span>
          <span>{product.servingInfo}</span>
        </p>

        <h3 className="font-display text-xl font-bold text-[#1E241E] mt-1.5">
          {product.name}
        </h3>

        <p className="text-sm text-[#4C564C] leading-[1.7] mt-2 flex-1">
          {product.description}
        </p>

        {/* Price Row with Optional Crossed-Out Old Price */}
        <div className="mt-4 pt-4 border-t border-[#D6C7B2]/55 flex items-end justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-baseline gap-2">
              <p className="font-display text-2xl font-extrabold text-[#2F5233] tabular-nums">
                {formatEgp(product.priceEgp)}
              </p>
              {discountPercent !== null && product.originalPriceEgp !== null && (
                <p className="text-sm font-semibold text-[#7A837A] line-through tabular-nums">
                  بدل {formatEgp(product.originalPriceEgp)}
                </p>
              )}
            </div>
            <p className="text-xs font-medium text-[#4C564C] mt-0.5">{product.priceNote}</p>
          </div>
          <span className="text-xs font-medium text-[#4C564C] shrink-0">
            {product.weightNote}
          </span>
        </div>

        {/* Quantity Stepper */}
        <div className="mt-4 space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-semibold text-[#1E241E]">الكمية</span>
            <div className="inline-flex items-center rounded-lg border border-[#D6C7B2] bg-[#FAF8F5]">
              <button
                type="button"
                onClick={handleIncrement}
                disabled={!product.available || quantity >= 20}
                aria-label={`زيادة كمية ${product.name}`}
                className="inline-flex items-center justify-center w-9 h-9 text-[#1E241E] hover:bg-[#F3EFE8] disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
              >
                <Plus className="w-4 h-4" />
              </button>
              <span
                aria-live="polite"
                className="min-w-[2.25rem] text-center text-sm font-bold text-[#1E241E] tabular-nums"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleDecrement}
                disabled={!product.available || quantity <= 1}
                aria-label={`إنقاص كمية ${product.name}`}
                className="inline-flex items-center justify-center w-9 h-9 text-[#1E241E] hover:bg-[#F3EFE8] disabled:opacity-40 disabled:cursor-not-allowed rounded-l-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {quantity > 1 && (
            <p className="text-xs font-semibold text-[#2F5233] tabular-nums">
              الإجمالي للكمية المختارة: {formatEgp(lineTotal)}
              {savingsTotal > 0 && (
                <span className="text-[#9B2C2C] mr-1.5">
                  (توفير {formatEgp(savingsTotal)})
                </span>
              )}
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            disabled={!product.available}
            onClick={handleAdd}
            className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>تمت الإضافة للسلة</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>{product.available ? 'أضف للسلة' : 'غير متوفر حاليًا'}</span>
              </>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-[#2F5233]/40 bg-[#FAF8F5] text-[#2F5233] text-sm font-bold hover:bg-[#EBF0EA] active:scale-[0.99] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>اطلب عبر واتساب</span>
          </a>
        </div>
      </div>
    </article>
  );
}
