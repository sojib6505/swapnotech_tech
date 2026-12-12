import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { TESTIMONIALS } from '../../data/Testimonials';
import TestimonialSelector from './TestimonialSelector';
import TestimonialContent from '../ui/TestimonialDetail';

export default function Testimonials() {
  const [activeId, setActiveId] = useState(TESTIMONIALS[0]?.id);
  const reduced = useReducedMotion();

  if (!TESTIMONIALS.length) return null;

  const active =
    TESTIMONIALS.find((item) => item.id === activeId) || TESTIMONIALS[0];

  // Fade-up entrance for the header, disabled for reduced motion
  const reveal = (delay = 0) =>
    reduced
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.6, delay, ease: 'easeOut' },
        };

  return (
    <section
      id="testimonials"
      className="relative isolate overflow-hidden bg-white py-16 text-[#18181B] sm:py-24"
    >
      {/* Subtle background */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-orange-200/20 blur-[120px]" />
        <div className="absolute -right-40 bottom-0 h-[380px] w-[380px] rounded-full bg-orange-100/30 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: 'radial-gradient(#F97316 0.7px, transparent 0.7px)',
            backgroundSize: '24px 24px',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 sm:px-8">

        {/* Header */}
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <motion.span
            {...reveal(0)}
            className="inline-flex items-center rounded-full border border-[#FDBA74]/60 bg-[#FFF7ED] px-3 py-1 font-mono text-[11px] uppercase tracking-widest text-[#C2410C]"
          >
            CLIENT VOICES
          </motion.span>

          
        </div>

        {/* Client selector (controls the content below) */}
        <TestimonialSelector
          items={TESTIMONIALS}
          activeId={active.id}
          onSelect={setActiveId}
        />

        {/* Dynamic testimonial */}
        <div aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0 : 0.28, ease: 'easeOut' }}
            >
              <TestimonialContent item={active} />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}