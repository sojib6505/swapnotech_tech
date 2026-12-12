import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { SafeImage, getInitials } from './TestimonialMedia';

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
};

export default function TestimonialSelector({ items, activeId, onSelect }) {
  const scrollerRef = useRef(null);
  const itemRefs = useRef({});
  const reduced = useReducedMotion();

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const activeIndex = Math.max(
    items.findIndex((item) => item.id === activeId),
    0
  );

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return undefined;

    updateEdges();
    el.addEventListener('scroll', updateEdges, { passive: true });
    window.addEventListener('resize', updateEdges);

    return () => {
      el.removeEventListener('scroll', updateEdges);
      window.removeEventListener('resize', updateEdges);
    };
  }, [updateEdges, items.length]);

  // Keep the active client in view (scrolls only the carousel, never the page)
  useEffect(() => {
    const el = scrollerRef.current;
    const node = itemRefs.current[activeId];
    if (!el || !node) return;

    const target = node.offsetLeft - (el.clientWidth - node.offsetWidth) / 2;

    el.scrollTo({
      left: Math.max(0, target),
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, [activeId, reduced]);

  const scrollByPage = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;

    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <div className="mb-6 sm:mb-8">
      {/* Controls row */}
      <div className="mb-3 flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#71717A]">
          Select a client
        </span>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-[#71717A]">
            {String(activeIndex + 1).padStart(2, '0')}
            {' / '}
            {String(items.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => scrollByPage(-1)}
            disabled={!canPrev}
            aria-label="Previous clients"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-black/10 bg-white text-[#18181B] transition-all hover:border-[#F97316]/50 disabled:opacity-30"
          >
            <ArrowLeft size={16} />
          </button>

          <button
            type="button"
            onClick={() => scrollByPage(1)}
            disabled={!canNext}
            aria-label="Next clients"
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#18181B] text-white transition-all hover:bg-[#F97316] disabled:opacity-30"
          >
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      {/* Carousel */}
      <div className="relative">
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-white to-transparent transition-opacity duration-300 ${
            canPrev ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />
        <div
          className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-white to-transparent transition-opacity duration-300 ${
            canNext ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        <motion.div
          ref={scrollerRef}
          variants={listVariants}
          initial={reduced ? 'visible' : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-x-contain px-1 pb-3 pt-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const isActive = item.id === activeId;

            return (
              <motion.button
                key={item.id}
                ref={(node) => {
                  itemRefs.current[item.id] = node;
                }}
                variants={reduced ? undefined : itemVariants}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={isActive}
                aria-label={`Show testimonial from ${item.companyName}`}
                className={`relative flex w-[220px] shrink-0 snap-center items-center gap-3 overflow-hidden rounded-xl border p-3 text-left transition-colors duration-300 sm:w-[250px] ${
                  isActive
                    ? 'border-[#18181B] bg-[#18181B] text-white shadow-[0_10px_30px_rgba(249,115,22,0.15)]'
                    : 'border-black/[0.08] bg-white text-[#18181B] hover:border-[#F97316]/50 hover:bg-[#FFF7ED]/60'
                }`}
              >
                {/* Company logo + small client avatar */}
                <span className="relative shrink-0">
                  <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-black/[0.06] bg-[#FFF7ED]">
                    <SafeImage
                      src={item.companyLogo}
                      className="h-full w-full object-contain p-1.5"
                      fallback={
                        <span className="font-mono text-xs font-bold text-[#F97316]">
                          {getInitials(item.companyName)}
                        </span>
                      }
                    />
                  </span>

                  <span
                    className={`absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center overflow-hidden rounded-full border-2 bg-[#FDBA74] ${
                      isActive ? 'border-[#18181B]' : 'border-white'
                    }`}
                  >
                    <SafeImage
                      src={item.clientImage}
                      className="h-full w-full object-cover"
                      fallback={
                        <span className="font-mono text-[8px] font-bold text-[#18181B]">
                          {getInitials(item.clientName)}
                        </span>
                      }
                    />
                  </span>
                </span>

                <span className="min-w-0">
                  <span className="block truncate font-display text-sm font-bold">
                    {item.companyName}
                  </span>
                  <span
                    className={`mt-0.5 block truncate font-mono text-[11px] ${
                      isActive ? 'text-neutral-300' : 'text-[#71717A]'
                    }`}
                  >
                    {item.clientName}
                  </span>
                </span>

                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-[#F97316]" />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}