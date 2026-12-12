import React from 'react';
import { Quote } from 'lucide-react';
import TestimonialMedia, { SafeImage } from './TestimonialMedia';

export default function TestimonialDetail({ item }) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute -inset-4 rounded-full bg-orange-100/20 blur-3xl" />

      <div className="relative grid grid-cols-1 gap-2 overflow-hidden rounded-2xl border border-black/[0.07] bg-white p-3 shadow-[0_12px_45px_rgba(24,24,27,0.05)] sm:p-4 md:grid-cols-12 md:gap-4">

        {/* Left: media (image, logo or video) */}
        <div className="relative aspect-[4/3] md:col-span-6 md:aspect-auto md:min-h-[400px] lg:col-span-5">
          <TestimonialMedia item={item} />
        </div>

        {/* Right: review */}
        <div className="relative flex flex-col justify-center p-5 sm:p-8 md:col-span-6 lg:col-span-7 lg:p-12">
          <div className="pointer-events-none absolute right-0 top-0 h-48 w-48 rounded-full bg-orange-100/40 blur-[80px]" />

          <div className="relative">
            {item.isDemo && (
              <span className="mb-5 inline-flex items-center rounded-full border border-[#FDBA74]/70 bg-[#FFF7ED] px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#C2410C]">
                Demo content
              </span>
            )}

            <Quote
              className="mb-4 h-10 w-10 text-[#F97316]/25 sm:h-14 sm:w-14"
              aria-hidden="true"
            />

            <blockquote className="text-lg leading-relaxed text-[#18181B] sm:text-xl lg:text-2xl">
              {item.review}
            </blockquote>

            <div className="mt-8 flex items-center justify-between gap-4 border-t border-black/[0.07] pt-6">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-[#18181B] sm:text-lg">
                  {item.clientName}
                </p>
                <p className="mt-0.5 text-sm text-[#71717A]">
                  {item.clientRole}
                  <span className="mx-1.5 text-neutral-300" aria-hidden="true">
                    /
                  </span>
                  {item.companyName}
                </p>
              </div>

              <SafeImage
                src={item.companyLogo}
                alt={`${item.companyName} logo`}
                className="h-10 w-auto max-w-[110px] shrink-0 object-contain"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}