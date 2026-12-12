import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { team, teamSection } from "../../data/team";

const SOCIAL_LABELS = {
  linkedin: "LinkedIn",
  facebook: "Facebook",
  github: "GitHub",
  twitter: "X",
  instagram: "Instagram",
};

const EASE = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 4500;

// Card shapes: sides are cropped/curved on their outer edge, centre is taller
const RADIUS = {
  left: "3.5rem 1rem 1rem 3.5rem",
  right: "1rem 3.5rem 3.5rem 1rem",
  center: "1.75rem 1.75rem 1.75rem 1.75rem",
};

const initials = (name) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// 3 cards on desktop, 2 on tablet, 1 on mobile
const getPerView = () => {
  if (typeof window === "undefined") return 3;
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 640) return 2;
  return 1;
};

function usePerView() {
  const [perView, setPerView] = useState(getPerView);
  useEffect(() => {
    const onResize = () => setPerView(getPerView());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return perView;
}

function roleFor(slot, perView) {
  if (slot < 0 || slot >= perView) return "hidden";
  if (perView === 3) return slot === 0 ? "left" : slot === 1 ? "center" : "right";
  if (perView === 2) return slot === 0 ? "left" : "right";
  return "center";
}

function Bracket({ className }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute h-5 w-5 border-[#F97316] ${className}`}
    />
  );
}

function TeamCard({ member, number, slot, perView, reduced }) {
  const [broken, setBroken] = useState(false);
  const socials = Object.entries(member.socials || {}).filter(([, url]) => url);
  const role = roleFor(slot, perView);
  const isVisible = role !== "hidden";
  const isCenter = role === "center";

  // Items that wrap around jump instantly off-screen instead of sliding across
  const prevSlot = useRef(slot);
  const jump = Math.abs(slot - prevSlot.current) > 1;
  useEffect(() => {
    prevSlot.current = slot;
  }, [slot]);

  const t = jump || reduced ? { duration: 0 } : { duration: 0.8, ease: EASE };

  return (
    <motion.li
      aria-hidden={!isVisible}
      className="absolute left-0 top-0 flex h-full items-center px-3"
      style={{ width: `${100 / perView}%` }}
      initial={false}
      animate={{ x: `${slot * 100}%` }}
      transition={t}
    >
      <motion.article
        initial={false}
        animate={{
          height: isCenter || perView === 2 ? "100%" : "86%",
          borderRadius: RADIUS[role] || RADIUS.center,
        }}
        transition={t}
        className={`group relative w-full overflow-hidden bg-zinc-900 transition-shadow duration-500 ${
          isCenter
            ? "shadow-[0_30px_70px_-20px_rgba(249,115,22,0.45)] ring-1 ring-[#F97316]/50"
            : "shadow-[0_20px_50px_-25px_rgba(24,24,27,0.5)] ring-1 ring-black/10 hover:ring-[#FDBA74]"
        }`}
      >
        {member.image && !broken ? (
          <img
            src={member.image}
            alt={member.name}
            loading="lazy"
            draggable="false"
            onError={() => setBroken(true)}
            className={`absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105 ${
              isCenter ? "grayscale-0" : "grayscale group-hover:grayscale-0"
            }`}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-zinc-700 to-zinc-900">
            <span className="text-6xl font-bold tracking-tight text-zinc-500">
              {initials(member.name)}
            </span>
          </div>
        )}

        {/* Gradient for readability + orange tint */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09090B]/90 via-[#09090B]/20 to-transparent" />
        <div className="absolute inset-0 bg-[#F97316]/0 mix-blend-soft-light transition-colors duration-500 group-hover:bg-[#F97316]/30" />

        {/* Scanline sweep on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 -translate-y-full bg-gradient-to-b from-transparent via-[#F97316]/20 to-transparent opacity-0 transition-all duration-[1400ms] ease-in-out group-hover:translate-y-[500%] group-hover:opacity-100"
        />

        {/* HUD corner brackets on the featured card */}
        {isCenter && (
          <>
            <Bracket className="left-4 top-4 border-l-2 border-t-2" />
            <Bracket className="right-4 top-4 border-r-2 border-t-2" />
          </>
        )}

        <span className="absolute left-6 top-6 font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">
          ID—{String(number).padStart(2, "0")}
        </span>

        {/* Glass info panel */}
        <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-xl">
          <div className="mb-3 h-px w-8 bg-[#F97316] transition-all duration-500 group-hover:w-16" />
          <h3 className="text-lg font-bold tracking-tight text-white sm:text-xl">
            {member.name}
          </h3>
          <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#FDBA74]">
            {member.role}
          </p>

          {socials.length > 0 && (
            <div className="mt-0 flex max-h-0 flex-wrap gap-2 overflow-hidden opacity-0 transition-all duration-500 group-hover:mt-4 group-hover:max-h-16 group-hover:opacity-100 max-md:mt-4 max-md:max-h-16 max-md:opacity-100">
              {socials.map(([key, url]) => (
                <a
                  key={key}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={isVisible ? 0 : -1}
                  aria-label={`${member.name} on ${SOCIAL_LABELS[key] || key}`}
                  className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm transition-colors hover:bg-[#EA5808]"
                >
                  {SOCIAL_LABELS[key] || key}
                </a>
              ))}
            </div>
          )}
        </div>
      </motion.article>
    </motion.li>
  );
}

export default function Team() {
  const reduced = useReducedMotion();
  const perView = usePerView();
  const n = team.length;
  const isCarousel = n > perView;

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setIndex((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + n) % n), [n]);

  useEffect(() => {
    if (!isCarousel || paused || reduced) return;
    const id = setInterval(next, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [isCarousel, paused, reduced, next]);

  if (!n) return null;

  // Slot -1 = off-screen left buffer; 0..perView-1 visible; rest queue on the right
  const slotOf = (i) => (isCarousel ? ((i - index + 1 + n) % n) - 1 : i);

  return (
    <section
      aria-labelledby="team-heading"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#FFF7ED] to-white py-24 sm:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Fine tech grid, faded at the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:linear-gradient(to_right,rgba(24,24,27,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(24,24,27,0.06)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_75%)]"
      />
      {/* Soft orange glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-[#FDBA74]/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#F97316]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
        {/* Header */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: EASE }}
          className="mb-16 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <span className="mb-3 flex items-center gap-3 font-mono text-xs font-semibold uppercase tracking-widest text-[#F97316]">
              <span className="h-px w-8 bg-[#F97316]" />
              {teamSection.eyebrow}
            </span>
            <h2
              id="team-heading"
              className="text-3xl font-bold tracking-tight text-[#18181B] sm:text-4xl lg:text-5xl"
            >
              {teamSection.heading}{" "}
              <span className="text-[#F97316]">{teamSection.highlight}</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-600">
            {teamSection.description}
          </p>
        </motion.div>

        {/* Carousel viewport (extra vertical room so the tall centre card breathes) */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
          className="-mx-3 overflow-hidden py-4"
          role="region"
          aria-roledescription="carousel"
          aria-label="Team members"
        >
          <ul className="relative">
            {/* Invisible spacer sets the track height */}
            <li
              aria-hidden="true"
              className="invisible px-3"
              style={{ width: `${100 / perView}%` }}
            >
              <div className="aspect-[4/5]" />
            </li>
            {team.map((member, i) => (
              <TeamCard
                key={member.id}
                member={member}
                number={i + 1}
                slot={slotOf(i)}
                perView={perView}
                reduced={reduced}
              />
            ))}
          </ul>
        </motion.div>

        {/* Controls */}
        {isCarousel && (
          <div className="mt-10 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs tracking-widest text-zinc-500">
                {String(index + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
              </span>
              <div className="hidden gap-1.5 sm:flex" aria-hidden="true">
                {team.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setIndex(i)}
                    className={`h-1 rounded-full transition-all duration-500 ${
                      i === index ? "w-8 bg-[#F97316]" : "w-3 bg-zinc-300 hover:bg-[#FDBA74]"
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous team member"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white/70 text-[#18181B] backdrop-blur-md transition-colors hover:border-[#F97316] hover:bg-[#F97316] hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next team member"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-white/70 text-[#18181B] backdrop-blur-md transition-colors hover:border-[#F97316] hover:bg-[#F97316] hover:text-white"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}