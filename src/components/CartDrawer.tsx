import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  MessageCircle,
  ArrowLeft,
} from 'lucide-react';
import type { CartItem, Product, ProductId } from '../types';
import {
  buildCartWhatsAppHref,
  formatBoxCount,
  formatEgp,
} from '../data/products';
import { BrandImage } from './BrandImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products: Product[];
  onClose: () => void;
  onUpdateQuantity: (productId: ProductId, nextQty: number) => void;
  onRemoveItem: (productId: ProductId) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  products,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const enrichedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(
      (
        entry
      ): entry is {
        productId: ProductId;
        quantity: number;
        product: Product;
      } => entry !== null
    );

  const totalCount = enrichedItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = enrichedItems.reduce(
    (sum, item) => sum + item.product.priceEgp * item.quantity,
    0
  );
  const originalSubtotal = enrichedItems.reduce((sum, item) => {
    const unitOrig =
      item.product.originalPriceEgp && item.product.originalPriceEgp > item.product.priceEgp
        ? item.product.originalPriceEgp
        : item.product.priceEgp;
    return sum + unitOrig * item.quantity;
  }, 0);
  const totalSavings = Math.max(0, originalSubtotal - subtotal);

  const whatsappCheckoutHref = buildCartWhatsAppHref(items, products, {
    name: customerName,
    phone: customerPhone,
    address: customerAddress,
    notes: customerNotes,
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#1E241E]/45 backdrop-blur-[2px]"
          />

          {/* Slide-over Panel (Left edge in RTL via flex-end) */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md h-full bg-[#FAF8F5] shadow-2xl border-r border-[#D6C7B2] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#D6C7B2]/70 bg-[#F3EFE8]">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-[#2F5233]" />
                <h2
                  id="cart-drawer-title"
                  className="font-display text-lg font-bold text-[#1E241E]"
                >
                  سلة التسوق
                </h2>
                <span className="text-sm font-medium text-[#4C564C] tabular-nums">
                  ({totalCount})
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="إغلاق السلة"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#1E241E] hover:bg-[#D6C7B2]/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
              {enrichedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-[#F3EFE8] border border-[#D6C7B2] flex items-center justify-center text-[#2F5233]">
                    <ShoppingBag className="w-7 h-7 opacity-75" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-bold text-[#1E241E]">
                      سلتك فارغة حاليًا
                    </h3>
                    <p className="text-sm text-[#4C564C] max-w-xs leading-relaxed">
                      تصفح علب القصب المقشر والمقطع طازجًا واختر الأحجام المناسبة لك.
                    </p>
                  </div>
                  <a
                    href="#products"
                    onClick={onClose}
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] transition-colors"
                  >
                    <span>تصفح المنتجات</span>
                    <ArrowLeft className="w-4 h-4" />
                  </a>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <div className="space-y-4">
                    {enrichedItems.map(({ product, quantity }) => (
                      <div
                        key={product.id}
                        className="flex gap-3.5 pb-4 border-b border-[#D6C7B2]/55"
                      >
                        <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#F3EFE8] border border-[#D6C7B2]/60 shrink-0">
                          <BrandImage
                            src={product.image}
                            alt={product.imageAlt}
                            fallbackTitle={product.weightLabel}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h3 className="font-display text-sm font-bold text-[#1E241E] truncate">
                                {product.name}
                              </h3>
                              <p className="text-xs text-[#4C564C] mt-0.5 tabular-nums">
                                {product.weightLabel} · {formatEgp(product.priceEgp)} للعلبة
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`حذف ${product.name} من السلة`}
                              className="p-1.5 text-[#4C564C] hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div className="inline-flex items-center rounded-lg border border-[#D6C7B2] bg-[#FFFFFF]">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity + 1)
                                }
                                disabled={quantity >= 99}
                                aria-label={`زيادة كمية ${product.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 text-[#1E241E] hover:bg-[#F3EFE8] disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <span className="min-w-[2rem] text-center text-sm font-bold text-[#1E241E] tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQuantity(product.id, quantity - 1)
                                }
                                aria-label={`إنقاص كمية ${product.name}`}
                                className="inline-flex items-center justify-center w-8 h-8 text-[#1E241E] hover:bg-[#F3EFE8] rounded-l-lg cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-left">
                              <span className="font-display text-sm font-bold text-[#2F5233] tabular-nums block">
                                {formatEgp(product.priceEgp * quantity)}
                              </span>
                              {product.originalPriceEgp !== null &&
                                product.originalPriceEgp > product.priceEgp && (
                                  <span className="text-[11px] text-[#7A837A] line-through tabular-nums">
                                    {formatEgp(product.originalPriceEgp * quantity)}
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Clear cart link */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="text-xs font-medium text-[#4C564C] hover:text-red-700 underline underline-offset-4 cursor-pointer"
                    >
                      إفراغ السلة
                    </button>
                  </div>

                  {/* Optional Quick Delivery Info */}
                  <div className="pt-2 space-y-3">
                    <p className="font-display text-sm font-bold text-[#1E241E]">
                      بيانات التوصيل (اختياري لتضمينها بالرسالة)
                    </p>
                    <div className="space-y-1">
                      <label htmlFor="cart-name" className="block text-xs font-semibold text-[#4C564C]">
                        الاسم
                      </label>
                      <input
                        id="cart-name"
                        type="text"
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="أدخل اسمك"
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/40 focus:border-[#2F5233]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="cart-phone" className="block text-xs font-semibold text-[#4C564C]">
                        رقم الموبايل
                      </label>
                      <input
                        id="cart-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="01xxxxxxxxx"
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-right text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/40 focus:border-[#2F5233]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="cart-address" className="block text-xs font-semibold text-[#4C564C]">
                        العنوان أو المنطقة
                      </label>
                      <input
                        id="cart-address"
                        type="text"
                        autoComplete="street-address"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder="المنطقة / الشارع / العلامة المميزة"
                        className="w-full h-10 px-3.5 rounded-lg border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/40 focus:border-[#2F5233]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="cart-notes" className="block text-xs font-semibold text-[#4C564C]">
                        ملاحظات إضافية
                      </label>
                      <textarea
                        id="cart-notes"
                        rows={2}
                        value={customerNotes}
                        onChange={(e) => setCustomerNotes(e.target.value)}
                        placeholder="مثال: موعد التوصيل المفضل"
                        className="w-full p-3 rounded-lg border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/40 focus:border-[#2F5233] resize-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer Checkout Summary */}
            {enrichedItems.length > 0 && (
              <div className="border-t border-[#D6C7B2] bg-[#F3EFE8] p-5 space-y-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[#4C564C]">
                      الإجمالي ({formatBoxCount(totalCount)})
                    </span>
                    <span className="font-display text-2xl font-extrabold text-[#2F5233] tabular-nums shrink-0">
                      {formatEgp(subtotal)}
                    </span>
                  </div>
                  {totalSavings > 0 && (
                    <div className="flex items-center justify-between text-xs font-bold text-[#9B2C2C] tabular-nums">
                      <span>وفّرت مع العرض</span>
                      <span>
                        {formatEgp(totalSavings)} (بدل {formatEgp(originalSubtotal)})
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-[#4C564C]">
                  يُؤكد السعر النهائي وتكلفة التوصيل عند مراسلتنا عبر واتساب.
                </p>
                <a
                  href={whatsappCheckoutHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2.5 h-12 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-base font-bold hover:bg-[#244127] transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F3EFE8]"
                >
                  <MessageCircle className="w-5 h-5 shrink-0" />
                  <span>إرسال ملخص الطلب عبر واتساب</span>
                </a>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
