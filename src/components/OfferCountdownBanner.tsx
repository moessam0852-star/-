import { useEffect, useState } from 'react';
import { Clock, ArrowDownLeft } from 'lucide-react';
import type { OfferConfig } from '../types';

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

export function computeCountdown(endsAtIso: string, nowMs: number): CountdownParts {
  const targetMs = Date.parse(endsAtIso);
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diff = Math.max(0, targetMs - nowMs);
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function useOfferCountdown(endsAtIso: string): CountdownParts {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return computeCountdown(endsAtIso, nowMs);
}

interface OfferCountdownBannerProps {
  offer: OfferConfig;
}

export function OfferCountdownBanner({ offer }: OfferCountdownBannerProps) {
  const countdown = useOfferCountdown(offer.endsAt);

  if (!offer.enabled) return null;

  const units = [
    { label: 'ثانية', value: padTwo(countdown.seconds) },
    { label: 'دقيقة', value: padTwo(countdown.minutes) },
    { label: 'ساعة', value: padTwo(countdown.hours) },
    { label: 'يوم', value: padTwo(countdown.days) },
  ];

  return (
    <section
      aria-label="عرض لفترة محدودة"
      className="relative bg-[#1E3521] text-[#FAF8F5] border-y border-[#D6C7B2]/35"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Headline & Subtext */}
          <div className="text-right space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#D6C7B2]">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{countdown.expired ? 'انتهى العرض الحالي' : 'ينتهي العرض بعد'}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#FAF8F5] leading-[1.35] [text-wrap:balance]">
              {offer.headline}
            </h2>
            {offer.subtext && (
              <p className="text-sm text-[#FAF8F5]/85 leading-relaxed">
                {offer.subtext}
              </p>
            )}
          </div>

          {/* Live 1-Week Countdown Clock + Direct Route to Products */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 shrink-0">
            {countdown.expired ? (
              <div className="rounded-xl bg-[#FAF8F5]/10 border border-[#D6C7B2]/35 px-5 py-3 text-center text-sm font-bold text-[#D6C7B2]">
                ترقبوا عروضنا الجديدة قريبًا
              </div>
            ) : (
              <div
                dir="ltr"
                role="timer"
                aria-live="off"
                aria-label={`المتبقي على انتهاء العرض: ${countdown.days} يوم و${countdown.hours} ساعة و${countdown.minutes} دقيقة و${countdown.seconds} ثانية`}
                className="grid grid-cols-4 gap-2 sm:gap-2.5"
              >
                {[...units].reverse().map((unit) => (
                  <div
                    key={unit.label}
                    className="min-w-[60px] sm:min-w-[70px] rounded-xl bg-[#FAF8F5] text-[#1E241E] border border-[#D6C7B2] px-2 py-2.5 text-center shadow-sm"
                  >
                    <div className="font-display text-2xl sm:text-[1.75rem] font-extrabold text-[#2F5233] leading-none tabular-nums">
                      {unit.value}
                    </div>
                    <div className="text-[11px] sm:text-xs font-semibold text-[#4C564C] mt-1">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <a
              href="#products"
              className="inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-[#D6C7B2] text-[#1E241E] text-sm font-bold hover:bg-[#FAF8F5] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF8F5]"
            >
              <span>الحق العرض الآن</span>
              <ArrowDownLeft className="w-4 h-4 text-[#2F5233]" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
