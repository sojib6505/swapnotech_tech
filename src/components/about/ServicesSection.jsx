import React, { useRef, useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SERVICES } from '../../data/solutionsData';

gsap.registerPlugin(ScrollTrigger);

const headerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function ServicesSection() {
  const sectionRef = useRef(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.from('.service-card', {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 65%',
          toggleActions: 'play none none none',
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="services"
      ref={sectionRef}
      className="bg-white py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <motion.div
          className="mb-16 flex flex-col justify-between gap-6 md:flex-row md:items-end"
          initial={reduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
        >
          <div>
            <motion.span
              variants={headerVariants}
              custom={0}
              className="mb-3 block font-mono text-xs uppercase tracking-widest text-[#F97316]"
            >
              04 / Capabilities
            </motion.span>
            <motion.h2
              variants={headerVariants}
              custom={1}
              className="font-display text-3xl font-bold uppercase tracking-tight text-[#18181B] sm:text-5xl"
            >
              Six Core Pillars.
            </motion.h2>
          </div>
          <motion.p
            variants={headerVariants}
            custom={2}
            className="max-w-md text-sm text-zinc-600 sm:text-base"
          >
            Execution capabilities built in-house to ensure design, media, marketing, and software operate with zero friction.
          </motion.p>
        </motion.div>

        {/* Services list */}
        <div className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          {SERVICES.map((srv) => (
            <div
              key={srv.title}
              className="service-card group p-8 transition-colors duration-300 hover:bg-[#FFF7ED] sm:p-10"
            >
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                <div className="lg:col-span-3">
                  <span className="mb-2 block font-mono text-xs text-[#F97316]">
                    {srv.number}
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-tight text-[#18181B] transition-colors group-hover:text-[#EA5808] sm:text-3xl">
                    {srv.title}
                  </h3>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
                    {srv.description}
                  </p>
                </div>
                <div className="lg:col-span-4">
                  <div className="grid grid-cols-1 gap-2 font-mono text-xs text-zinc-500 sm:grid-cols-2">
                    {srv.points.map((p, i) => (
                      <span key={i} className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" />
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <Link
            to="/contact"
            className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#18181B] transition-colors hover:text-[#EA5808] sm:text-sm"
          >
            <span>Discuss your specific capability requirement</span>
            <ArrowUpRight className="h-4 w-4 text-[#F97316] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}