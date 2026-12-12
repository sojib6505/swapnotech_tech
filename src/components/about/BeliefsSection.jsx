import React, { useRef, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const BELIEFS = [
  {
    title: 'Craft Is A Competitive Moat',
    desc: 'In an era flooded with generic AI templates, human craftsmanship, taste, and cohesive brand identity stand out instantly.',
  },
  {
    title: 'No Unaccountable Marketing',
    desc: "Attention is useless if it doesn't build long-term brand equity or generate qualified sales. Every dollar spent must connect to clear business intent.",
  },
  {
    title: 'Systems Over Heroics',
    desc: "Sustainable businesses don't rely on random bursts of inspiration. They rely on automated lead pipelines, consistent creative cycles, and rock-solid code.",
  },
];

const EASE = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.7, ease: EASE },
  }),
};

export default function BeliefsSection() {
  const sectionRef = useRef(null);
  const glowRef = useRef(null);
  const reduced = useReducedMotion();

  // GSAP is used only for a decorative parallax on the background glow.
  // Content visibility never depends on it, so the cards can't get stuck hidden.
  useEffect(() => {
    if (reduced || !glowRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        glowRef.current,
        { yPercent: -15 },
        {
          yPercent: 25,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    // Layout above (team carousel, images) can shift after mount
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="beliefs-heading"
      className="relative overflow-hidden bg-[#FFF7ED] py-20 sm:py-28"
    >
      {/* Soft glows */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[40rem] max-w-full -translate-x-1/2 rounded-full bg-[#FDBA74]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#F97316]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
        <motion.div
          className="mb-14"
          initial={reduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          <motion.span
            variants={fadeUp}
            custom={0}
            className="flex items-center gap-3 font-mono text-xs uppercase tracking-widest text-[#F97316]"
          >
            <span className="h-px w-8 bg-[#F97316]" />
            03 / Core Convictions
          </motion.span>
          <motion.h2
            id="beliefs-heading"
            variants={fadeUp}
            custom={1}
            className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[#18181B] sm:text-4xl lg:text-5xl"
          >
            What We Believe
          </motion.h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
          {BELIEFS.map((b, i) => (
            <motion.div
              key={b.title}
              variants={fadeUp}
              custom={i}
              initial={reduced ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="group relative overflow-hidden rounded-2xl border border-white bg-white/80 p-8 shadow-[0_1px_2px_rgba(24,24,27,0.05),0_20px_40px_-24px_rgba(24,24,27,0.18)] backdrop-blur-md transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#FDBA74] hover:shadow-[0_24px_50px_-20px_rgba(249,115,22,0.35)]"
            >
              {/* Faint oversized number */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-6 select-none text-[9rem] font-black leading-none text-[#F97316]/[0.06] transition-colors duration-500 group-hover:text-[#F97316]/[0.12]"
              >
                0{i + 1}
              </span>

              <span className="relative mb-4 block font-mono text-xs font-bold text-[#F97316]">
                BELIEF 0{i + 1}
              </span>
              <div className="relative mb-4 h-px w-8 bg-[#F97316] transition-all duration-500 group-hover:w-16" />
              <h3 className="relative mb-3 font-display text-xl font-bold uppercase tracking-tight text-[#18181B]">
                {b.title}
              </h3>
              <p className="relative text-sm leading-relaxed text-zinc-600">
                {b.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}