import { useState, type FormEvent } from 'react';
import { Phone, MessageCircle, Send, CheckCircle2 } from 'lucide-react';
import {
  BRAND_MEDIA,
  CONTACT,
  buildInquiryWhatsAppHref,
  buildWhatsAppHref,
  isValidEgyptianPhone,
} from '../data/products';
import { BrandImage } from './BrandImage';
import { SugarcaneStalkSvg } from './SugarcaneDecor';

const TOPICS = [
  'طلب علب للأفراد أو العائلة',
  'طلب كميات أو مناسبات',
  'الاستفسار عن التوصيل',
  'استفسار عام',
];

interface FieldErrors {
  name?: string;
  phone?: string;
  message?: string;
}

export function ContactFooter() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedHref, setSubmittedHref] = useState<string | null>(null);

  const directWhatsAppHref = buildWhatsAppHref(
    'مرحبًا، أود التواصل معكم للاستفسار عن علب القصب.'
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'يرجى إدخال الاسم.';
    }
    if (!phone.trim()) {
      nextErrors.phone = 'يرجى إدخال رقم الموبايل.';
    } else if (!isValidEgyptianPhone(phone)) {
      nextErrors.phone = 'يرجى إدخال رقم موبايل مصري صحيح (مثال: 01556212995).';
    }
    if (!message.trim()) {
      nextErrors.message = 'يرجى كتابة تفاصيل استفسارك.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const waHref = buildInquiryWhatsAppHref({ name, phone, topic, message });
    setSubmittedHref(waHref);
  };

  const handleResetForm = () => {
    setName('');
    setPhone('');
    setTopic(TOPICS[0]);
    setMessage('');
    setErrors({});
    setSubmittedHref(null);
  };

  return (
    <footer
      id="contact"
      className="bg-[#F3EFE8] border-t border-[#D6C7B2]/70 scroll-mt-[72px]"
    >
      {/* Main Contact & Inquiry Section */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Brand Contact Info */}
          <div className="lg:col-span-5 text-right space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full overflow-hidden border border-[#D6C7B2] bg-[#F7F6F1] shrink-0 shadow-sm">
                <BrandImage
                  src={BRAND_MEDIA.logo}
                  alt="شعار THE BEST SUGARCANE — القصب الأفضل في علبة شيك"
                  className="w-full h-full object-cover scale-[1.68]"
                  fallbackTitle="القصب الأفضل"
                />
              </div>
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#1E241E]">
                  تواصل معنا الآن
                </h2>
                <p className="text-sm text-[#4C564C] mt-1">
                  القصب الأفضل في علبة شيك — داخل مصر
                </p>
              </div>
            </div>

            <p className="text-base text-[#4C564C] leading-[1.8] max-w-md">
              للطلب الفوري، استفسارات التوصيل، أو تجهيز طلبات العزومات والمناسبات،
              يسعدنا تواصلك معنا مباشرة عبر الاتصال أو واتساب.
            </p>

            {/* Prominent Phone Display */}
            <div className="pt-4 border-t border-[#D6C7B2]/70 space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#6C5E4B] mb-1">
                  رقم الطلب والاستفسار المباشر
                </p>
                <a
                  href={CONTACT.phoneTelHref}
                  dir="ltr"
                  className="inline-block font-display text-3xl sm:text-4xl font-extrabold text-[#2F5233] tracking-wide tabular-nums hover:text-[#244127] transition-colors"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={CONTACT.phoneTelHref}
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl border border-[#2F5233] bg-[#FAF8F5] text-[#2F5233] text-sm font-bold hover:bg-[#2F5233] hover:text-[#FAF8F5] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>اتصال مباشر</span>
                </a>
                <a
                  href={directWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>مراسلة عبر واتساب</span>
                </a>
              </div>
            </div>
          </div>

          {/* Quick Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#D6C7B2]/80 p-6 sm:p-8 shadow-[0_10px_30px_-20px_rgba(30,36,30,0.18)]">
              <h3 className="font-display text-xl font-bold text-[#1E241E]">
                نموذج استفسار سريع
              </h3>
              <p className="text-sm text-[#4C564C] mt-1">
                اكتب استفسارك وسنجهز لك رسالة مرتبة للإرسال المباشر عبر واتساب.
              </p>

              {submittedHref ? (
                <div className="mt-6 rounded-xl bg-[#EBF0EA] border border-[#2F5233]/25 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#2F5233] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <h4 className="font-display text-base font-bold text-[#1E241E]">
                        رسالتك جاهزة للإرسال
                      </h4>
                      <p className="text-sm text-[#4C564C] leading-relaxed">
                        اضغط الزر بالأسفل لفتح واتساب وإرسال تفاصيل استفسارك مباشرة إلى
                        الرقم{' '}
                        <span dir="ltr" className="font-semibold tabular-nums">
                          {CONTACT.phoneDisplay}
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={submittedHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>فتح واتساب وإرسال الاستفسار</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex items-center justify-center h-11 px-4 rounded-xl border border-[#D6C7B2] bg-[#FAF8F5] text-sm font-semibold text-[#1E241E] hover:bg-[#F3EFE8] cursor-pointer"
                    >
                      إرسال استفسار آخر
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-name"
                        className="block text-sm font-semibold text-[#1E241E]"
                      >
                        الاسم
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        autoComplete="name"
                        value={name}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="أدخل اسمك"
                        className={`w-full h-11 px-3.5 rounded-xl border bg-[#FFFFFF] text-sm text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 ${
                          errors.name
                            ? 'border-red-600 focus:ring-red-200'
                            : 'border-[#D6C7B2] focus:ring-[#2F5233]/35 focus:border-[#2F5233]'
                        }`}
                      />
                      {errors.name && (
                        <p id="inquiry-name-error" role="alert" className="text-xs font-semibold text-red-700">
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="inquiry-phone"
                        className="block text-sm font-semibold text-[#1E241E]"
                      >
                        رقم الموبايل
                      </label>
                      <input
                        id="inquiry-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        dir="ltr"
                        value={phone}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'inquiry-phone-error' : undefined}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                        }}
                        placeholder="01xxxxxxxxx"
                        className={`w-full h-11 px-3.5 rounded-xl border bg-[#FFFFFF] text-sm text-right text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 ${
                          errors.phone
                            ? 'border-red-600 focus:ring-red-200'
                            : 'border-[#D6C7B2] focus:ring-[#2F5233]/35 focus:border-[#2F5233]'
                        }`}
                      />
                      {errors.phone && (
                        <p id="inquiry-phone-error" role="alert" className="text-xs font-semibold text-red-700">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inquiry-topic"
                      className="block text-sm font-semibold text-[#1E241E]"
                    >
                      موضوع الاستفسار
                    </label>
                    <select
                      id="inquiry-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D6C7B2] bg-[#FFFFFF] text-sm text-[#1E241E] focus:outline-none focus:ring-2 focus:ring-[#2F5233]/35 focus:border-[#2F5233]"
                    >
                      {TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="inquiry-message"
                      className="block text-sm font-semibold text-[#1E241E]"
                    >
                      تفاصيل الرسالة
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={3}
                      value={message}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'inquiry-message-error' : undefined}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="اكتب طلبك أو سؤالك هنا..."
                      className={`w-full p-3.5 rounded-xl border bg-[#FFFFFF] text-sm text-[#1E241E] placeholder:text-[#7A837A] focus:outline-none focus:ring-2 resize-none ${
                        errors.message
                          ? 'border-red-600 focus:ring-red-200'
                          : 'border-[#D6C7B2] focus:ring-[#2F5233]/35 focus:border-[#2F5233]'
                      }`}
                    />
                    {errors.message && (
                      <p id="inquiry-message-error" role="alert" className="text-xs font-semibold text-red-700">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-[#2F5233] text-[#FAF8F5] text-sm font-bold hover:bg-[#244127] active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5233]"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>تجهيز الاستفسار عبر واتساب</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Strip with Gentle Animated Sugarcane Accent */}
      <div className="relative overflow-hidden bg-[#1E3521] text-[#FAF8F5]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-3 bottom-0 w-16 text-[#D6C7B2]/15"
        >
          <SugarcaneStalkSvg className="w-full h-24 animate-cane-sway" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -left-3 bottom-0 w-16 text-[#D6C7B2]/15 -scale-x-100"
        >
          <SugarcaneStalkSvg className="w-full h-24 animate-cane-sway-slow" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-[#FAF8F5]/90">
          <p className="text-center sm:text-right">
            © 2026 القصب الأفضل في علبة شيك — جميع الحقوق محفوظة
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="#home" className="hover:text-[#D6C7B2] transition-colors">
              الرئيسية
            </a>
            <a href="#quality" className="hover:text-[#D6C7B2] transition-colors">
              النظافة والجودة
            </a>
            <a href="#products" className="hover:text-[#D6C7B2] transition-colors">
              المنتجات
            </a>
            <a
              href={CONTACT.phoneTelHref}
              dir="ltr"
              className="tabular-nums hover:text-[#D6C7B2] transition-colors"
            >
              {CONTACT.phoneLocal}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
