import React, { useRef, useEffect } from 'react';
import { ArrowRight, Compass, ShieldCheck, Zap, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const VALUES = [
  {
    icon: Compass,
    title: 'Strategy Precedes Execution',
    desc: 'We never produce a design, an ad, or a line of code until we understand the exact business problem it is solving.',
  },
  {
    icon: ShieldCheck,
    title: 'Unified Accountability',
    desc: 'No finger-pointing between designers, ad agencies, and developers. One partner responsible for the entire growth system.',
  },
  {
    icon: Zap,
    title: 'Speed With Craft',
    desc: 'High-standard editorial aesthetic delivered without lengthy bureaucratic delays. We ship, test, and iterate rapidly.',
  },
  {
    icon: Layers,
    title: 'Full-Stack Architecture',
    desc: 'From brand positioning and media production to high-conversion React web applications and automated WhatsApp engines.',
  },
];

// Framer Motion expects a cubic-bezier array (not a GSAP ease string)
const headerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function AboutSection() {
  const sectionRef = useRef(null);
  const glowRef = useRef(null);
  const reduced = useReducedMotion();

  // GSAP is used only for a decorative parallax on the background glow.
  // Content visibility never depends on it, so the pillars can't get stuck hidden.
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

    // Layout can shift after images/fonts load
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [reduced]);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative overflow-hidden bg-white py-24 sm:py-32"
    >
      {/* Soft gradient washes (kept very subtle) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-10 h-[28rem] w-[28rem] max-w-full rounded-full bg-[#FFF7ED] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-[#FDBA74]/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: narrative */}
          <motion.div
            className="lg:col-span-6"
            initial={reduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <motion.span
              variants={headerVariants}
              custom={0}
              className="block font-mono text-xs uppercase tracking-widest text-[#F97316]"
            >
              01 / Philosophy
            </motion.span>

            <motion.h2
              variants={headerVariants}
              custom={1}
              className="mt-3 font-display text-4xl font-black uppercase leading-[1.05] tracking-tight text-[#18181B] sm:text-6xl"
            >
              Why Swapno Tech?
            </motion.h2>

            <motion.div
              variants={headerVariants}
              custom={2}
              className="mt-8 space-y-6 text-base font-normal leading-relaxed text-zinc-600 sm:text-lg"
            >
              <p>
                Most modern businesses are stuck in fragmented digital vendor relationships. They hire a freelance graphic designer who doesn’t understand advertising, an ad buyer who doesn’t understand brand equity, and a web developer who builds websites that look pretty but don’t convert.
              </p>
              <p>
                <strong className="font-semibold text-[#18181B]">Swapno Tech</strong> was built to eliminate this friction. We are an integrated digital growth company connecting creative storytelling, demand generation, and technical infrastructure under one roof.
              </p>
              <p>
                We build brands that people remember, create marketing that converts attention into revenue, and engineer systems that scale.
              </p>
            </motion.div>

            <motion.div variants={headerVariants} custom={3} className="mt-10">
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#18181B] transition-colors hover:text-[#EA5808] sm:text-sm"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="h-4 w-4 text-[#F97316] transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right column: 4 value pillars (glass cards) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            {VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <motion.div
                  key={val.title}
                  variants={headerVariants}
                  custom={idx}
                  initial={reduced ? false : 'hidden'}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  className="group flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-white/80 p-6 shadow-[0_1px_2px_rgba(24,24,27,0.04)] backdrop-blur-md transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#FDBA74] hover:shadow-[0_12px_30px_-12px_rgba(249,115,22,0.25)] sm:p-7"
                >
                  <div>
                    <div className="mb-6 flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-[#FFF7ED]">
                      <Icon className="h-4 w-4 text-[#F97316]" />
                    </div>
                    <span className="mb-1 block font-mono text-[10px] uppercase text-zinc-400">
                      Pillar 0{idx + 1}
                    </span>
                    <h3 className="mb-2 font-display text-lg font-bold tracking-tight text-[#18181B]">
                      {val.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-zinc-600 sm:text-sm">
                      {val.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}