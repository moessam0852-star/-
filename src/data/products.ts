import type {
  Product,
  ProductEditableFields,
  OfferConfig,
  QualityStandard,
  CartItem,
  ProductId,
} from '../types';

export const CONTACT = {
  phoneLocal: '01556212995',
  phoneDisplay: '015 56212995',
  phoneTelHref: 'tel:01556212995',
  whatsappNumber: '201556212995',
  whatsappBaseHref: 'https://wa.me/201556212995',
};

/**
 * ربط واضح لجميع خانات الصور الأساسية في الموقع
 */
export const BRAND_MEDIA = {
  logo: '/assets/aistudio/1798278749687_60b0b0d3.jpg',
  heroBanner: '/assets/aistudio/1798278741598_6af8c782.jpg',
  products: {
    'box-100g': '/assets/aistudio/1798278792483_2e8397ab.jpg',
    'box-500g': '/assets/aistudio/1798279494346_74b15ae2.jpg',
    'box-1kg': '/assets/aistudio/1798279565490_c6a574e8.jpg',
    'box-2kg': '/assets/aistudio/1798278802701_684dc5ec.jpg',
  },
} as const;

export const DEFAULT_OFFER_HEADLINE =
  'عرض لفترة محدودة — الحق الكمية قبل ما العرض يخلص';
export const DEFAULT_OFFER_SUBTEXT =
  'خصومات حصرية تصل إلى 50% على العبوات طوال مدة العرض الحالي.';

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'box-100g',
    name: 'علبة 100 جرام',
    weightLabel: '100 جرام',
    weightNote: 'حجم فردي عملي',
    priceEgp: 20,
    originalPriceEgp: null,
    priceNote: 'سعر العبوة الفردية',
    description:
      'عبوة شفافة محكمة الإغلاق بشريط كرافت أنيق، مثالية للتجربة الفردية السريعة أو اصطحابها خارج المنزل مع شوكة خشبية صحية.',
    servingInfo: 'مناسبة لفرد واحد',
    packagingType: 'عبوة شفافة بغطاء محكم',
    available: true,
    image: BRAND_MEDIA.products['box-100g'],
    imageAlt: 'علبة قصب مقشر ومقطع وزن 100 جرام جاهزة للأكل مع شوكة خشبية',
  },
  {
    id: 'box-500g',
    name: 'علبة نصف كيلو',
    weightLabel: '500 جرام',
    weightNote: 'نصف كيلو طازج',
    priceEgp: 50,
    originalPriceEgp: 100,
    priceNote: 'عرض لفترة محدودة',
    description:
      'علبة كرافت عملية بنافذة عرض شفافة تحفظ قطع القصب الطازجة مرتبة وجاهزة للتقديم، اختيار مثالي للاستراحة أو الضيافة الخفيفة.',
    servingInfo: 'مناسبة لفردين إلى 3 أفراد',
    packagingType: 'علبة كرافت بنافذة شفافة',
    available: true,
    image: BRAND_MEDIA.products['box-500g'],
    imageAlt: 'علبة قصب مقشر ومقطع وزن نصف كيلو 500 جرام داخل علبة كرافت مفتوحة',
  },
  {
    id: 'box-1kg',
    name: 'علبة 1 كيلو',
    weightLabel: '1 كيلو',
    weightNote: 'الأكثر طلبًا للعائلة',
    priceEgp: 100,
    originalPriceEgp: 200,
    priceNote: 'عرض لفترة محدودة',
    description:
      'الحجم المفضل للأسرة والمشاركة اليومية، قصب طازج مقشر ومقطع بانتظام داخل علبة كرافت متينة تحافظ على القوام والعصارة الطبيعية.',
    servingInfo: 'مناسبة للعائلة (4 إلى 6 أفراد)',
    packagingType: 'علبة كرافت متينة بنافذة شفافة',
    available: true,
    image: BRAND_MEDIA.products['box-1kg'],
    imageAlt: 'علبة قصب مقشر ومقطع وزن 1 كيلو داخل علبة كرافت أنيقة',
  },
  {
    id: 'box-2kg',
    name: 'علبة 2 كيلو',
    weightLabel: '2 كيلو',
    weightNote: 'حجم التجمعات والعزومات',
    priceEgp: 200,
    originalPriceEgp: 400,
    priceNote: 'عرض لفترة محدودة',
    description:
      'عبوة كبيرة للتجمعات العائلية والضيافة الفاخرة والمناسبات، كمية وفيرة من قطع القصب الطازج المقشر والمغلف بعناية فائقة.',
    servingInfo: 'مناسبة للتجمعات والمناسبات',
    packagingType: 'علبة كرافت عائلية بنافذة شفافة',
    available: true,
    image: BRAND_MEDIA.products['box-2kg'],
    imageAlt: 'علبة قصب مقشر ومقطع وزن 2 كيلو للتجمعات داخل علبة كرافت أنيقة',
  },
];

export const VALID_PRODUCT_IDS = new Set<ProductId>(DEFAULT_PRODUCTS.map((p) => p.id));

export function mergeServerProducts(
  editableList: ProductEditableFields[] | null | undefined
): Product[] {
  if (!Array.isArray(editableList) || editableList.length === 0) {
    return DEFAULT_PRODUCTS;
  }
  const byId = new Map<string, ProductEditableFields>();
  for (const item of editableList) {
    if (item && typeof item.id === 'string') {
      byId.set(item.id, item);
    }
  }
  return DEFAULT_PRODUCTS.map((base) => {
    const patch = byId.get(base.id);
    if (!patch) return base;
    return {
      ...base,
      priceEgp:
        typeof patch.priceEgp === 'number' && Number.isFinite(patch.priceEgp) && patch.priceEgp >= 0
          ? patch.priceEgp
          : base.priceEgp,
      originalPriceEgp:
        typeof patch.originalPriceEgp === 'number' &&
        Number.isFinite(patch.originalPriceEgp) &&
        patch.originalPriceEgp > 0
          ? patch.originalPriceEgp
          : null,
      priceNote:
        typeof patch.priceNote === 'string' && patch.priceNote.trim()
          ? patch.priceNote.trim()
          : base.priceNote,
      description:
        typeof patch.description === 'string' && patch.description.trim()
          ? patch.description.trim()
          : base.description,
      available: typeof patch.available === 'boolean' ? patch.available : base.available,
    };
  });
}

export function getDiscountPercent(priceEgp: number, originalPriceEgp: number | null): number | null {
  if (originalPriceEgp === null || originalPriceEgp <= priceEgp || originalPriceEgp <= 0) {
    return null;
  }
  return Math.round(((originalPriceEgp - priceEgp) / originalPriceEgp) * 100);
}

export function createFallbackOffer(): OfferConfig {
  return {
    enabled: true,
    headline: DEFAULT_OFFER_HEADLINE,
    subtext: DEFAULT_OFFER_SUBTEXT,
    endsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

export const QUALITY_STANDARDS: QualityStandard[] = [
  {
    id: 'sanitization',
    index: '01',
    title: 'تعقيم وتجهيز يومي',
    description:
      'تُعقم جميع الأدوات وأسطح التقطيع بعناية قبل كل دفعة يومية لضمان نظافة كاملة من أول عود حتى لحظة الإغلاق.',
  },
  {
    id: 'gloves',
    index: '02',
    title: 'تقشير وتقطيع بالقفازات',
    description:
      'يتم تقشير القصب وتقطيعه إلى قطع متساوية باستخدام قفازات صحية مخصصة للغذاء داخل بيئة تحضير نظيفة ومرتبة.',
  },
  {
    id: 'packaging',
    index: '03',
    title: 'تغليف محكم وأنيق',
    description:
      'عبوات كرافت وعلب شفافة محكمة الإغلاق تحفظ القصب طازجًا ونظيفًا ومناسبًا للتقديم المباشر أو الإهداء.',
  },
  {
    id: 'ready',
    index: '04',
    title: 'جاهزية فورية للأكل',
    description:
      'افتح العلبة واستمتع فورًا دون أي مجهود أو فوضى، مع إرفاق شوكة أو أعواد خشبية صحية مع كل عبوة.',
  },
];

export function formatEgp(amount: number): string {
  return `${amount.toLocaleString('en-US')} جنيه`;
}

export function formatBoxCount(count: number): string {
  if (count === 1) return 'علبة واحدة';
  if (count === 2) return 'علبتان';
  if (count >= 3 && count <= 10) return `${count} علب`;
  return `${count} علبة`;
}

export function isValidEgyptianPhone(value: string): boolean {
  const digits = value.replace(/[\s\-()+]/g, '');
  if (/^01[0125]\d{8}$/.test(digits)) return true;
  if (/^201[0125]\d{8}$/.test(digits)) return true;
  return false;
}

export function buildWhatsAppHref(message: string): string {
  return `${CONTACT.whatsappBaseHref}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductWhatsAppHref(product: Product, quantity: number): string {
  const total = product.priceEgp * quantity;
  const oldTotal =
    product.originalPriceEgp && product.originalPriceEgp > product.priceEgp
      ? product.originalPriceEgp * quantity
      : null;

  const lines = [
    'مرحبًا، أود طلب المنتج التالي:',
    `• المنتج: ${product.name} (${product.weightLabel})`,
    `• الكمية: ${formatBoxCount(quantity)}`,
    `• الإجمالي التقديري: ${formatEgp(total)}`,
  ];

  if (oldTotal) {
    lines.push(`• بدلًا من: ${formatEgp(oldTotal)} (توفير ${formatEgp(oldTotal - total)})`);
  }

  lines.push('');
  lines.push('أرجو تأكيد الطلب وموعد التوصيل.');
  return buildWhatsAppHref(lines.join('\n'));
}

export function buildCartWhatsAppHref(
  items: CartItem[],
  products: Product[],
  customer?: { name?: string; phone?: string; address?: string; notes?: string }
): string {
  const lines: string[] = ['مرحبًا، أود تأكيد طلبي من السلة:', ''];
  let grandTotal = 0;
  let originalGrandTotal = 0;
  let hasSavings = false;

  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    const lineTotal = product.priceEgp * item.quantity;
    grandTotal += lineTotal;

    const unitOrig =
      product.originalPriceEgp && product.originalPriceEgp > product.priceEgp
        ? product.originalPriceEgp
        : product.priceEgp;
    originalGrandTotal += unitOrig * item.quantity;
    if (unitOrig > product.priceEgp) hasSavings = true;

    lines.push(
      `• ${product.name} (${product.weightLabel}) × ${item.quantity} = ${formatEgp(lineTotal)}`
    );
  }

  lines.push('');
  lines.push(`الإجمالي التقديري: ${formatEgp(grandTotal)}`);
  if (hasSavings && originalGrandTotal > grandTotal) {
    lines.push(`بدلًا من: ${formatEgp(originalGrandTotal)} (إجمالي التوفير: ${formatEgp(originalGrandTotal - grandTotal)})`);
  }

  if (customer?.name?.trim()) {
    lines.push(`الاسم: ${customer.name.trim()}`);
  }
  if (customer?.phone?.trim()) {
    lines.push(`رقم التواصل: ${customer.phone.trim()}`);
  }
  if (customer?.address?.trim()) {
    lines.push(`العنوان / المنطقة: ${customer.address.trim()}`);
  }
  if (customer?.notes?.trim()) {
    lines.push(`ملاحظات: ${customer.notes.trim()}`);
  }

  lines.push('');
  lines.push('أرجو تأكيد الطلب وتكلفة التوصيل.');
  return buildWhatsAppHref(lines.join('\n'));
}

export function buildInquiryWhatsAppHref(form: {
  name: string;
  phone: string;
  topic: string;
  message: string;
}): string {
  const lines = [
    'مرحبًا، لدي استفسار من الموقع:',
    `• الاسم: ${form.name.trim()}`,
    `• رقم الهاتف: ${form.phone.trim()}`,
    `• الموضوع: ${form.topic}`,
    `• التفاصيل: ${form.message.trim()}`,
  ];
  return buildWhatsAppHref(lines.join('\n'));
}
