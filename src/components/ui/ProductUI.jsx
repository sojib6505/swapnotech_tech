// Shared building blocks for the Products pages (visual language copied from the rest of the site:
// warm white background, zinc-950 text, orange-600 accent, mono eyebrow labels, light bordered cards).
import React from 'react';
import { Link } from 'react-router-dom';
import { CURRENCY, DEMO_DATA } from '../../data/ProductsData';

const ICONS = {
  check: 'M5 12.5l4.5 4.5L19 7.5',
  server: 'M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01',
  layout: 'M4 5h16v14H4zM4 10h16M10 10v9',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
  bolt: 'M13 3L5 13h6l-1 8 8-10h-6z',
  shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4',
  backup: 'M7 18a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 18zM12 11v6M9.5 14.5L12 17l2.5-2.5',
  lifebuoy: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 9a3 3 0 100 6 3 3 0 000-6zM5.6 5.6l3.3 3.3M15.1 15.1l3.3 3.3M18.4 5.6l-3.3 3.3M8.9 15.1l-3.3 3.3',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  move: 'M5 12h14M14 7l5 5-5 5',
  chat: 'M5 5h14v10H10l-4 4v-4H5z',
  globe: 'M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z',
  cart: 'M4 5h2l2 10h9l2-7H7M10 19.5h.01M16 19.5h.01',
  book: 'M5 5.5A2.5 2.5 0 017.5 3H19v15H7.5A2.5 2.5 0 005 20.5zM5 20.5V5.5',
  handoff: 'M8 8a3 3 0 100-6 3 3 0 000 6zM3 20v-2a5 5 0 0110 0v2M16 11h5M18.5 8.5L21 11l-2.5 2.5',
  chart: 'M4 19V5M4 19h16M8 15v-4M12 15V8M16 15v-6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  plus: 'M12 5v14M5 12h14',
};

export function Icon({ name, className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.check} />
    </svg>
  );
}

export const money = (n, currency = CURRENCY) =>
  `${currency.symbol}${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export function Eyebrow({ children }) {
  return <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-orange-600">{children}</p>;
}

export function DemoTag() {
  if (!DEMO_DATA) return null;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orange-700">
      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" /> Demo content
    </span>
  );
}

export function Section({ id, tone = 'white', className = '', children }) {
  const bg = tone === 'warm' ? 'bg-[#FFFCF9]' : tone === 'dark' ? 'bg-[#09090B] text-white' : 'bg-white';
  return (
    <section id={id} className={`${bg} ${className}`}>
      <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-8 md:py-20">{children}</div>
    </section>
  );
}

export function SectionHeader({ eyebrow, title, subtitle, align = 'left', dark = false }) {
  return (
    <div className={`mb-10 max-w-2xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={`mt-3 text-3xl font-bold tracking-tight sm:text-4xl ${dark ? 'text-white' : 'text-zinc-950'}`}>{title}</h2>
      {subtitle && <p className={`mt-3 text-base leading-relaxed ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>{subtitle}</p>}
    </div>
  );
}

export function Button({ to, onClick, variant = 'primary', children, className = '', type = 'button' }) {
  const styles = {
    primary: 'bg-orange-600 text-white hover:bg-orange-700 shadow-[0_10px_24px_-12px_rgba(234,88,12,.6)]',
    dark: 'bg-zinc-950 text-white hover:bg-zinc-800',
    ghost: 'border border-zinc-300 bg-white/70 text-zinc-900 hover:border-orange-400 hover:text-orange-700',
  }[variant];
  const cls = `inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold transition-colors ${styles} ${className}`;
  if (to) return <Link to={to} className={cls}>{children}</Link>;
  return <button type={type} onClick={onClick} className={cls}>{children}</button>;
}

export function ProductHero({ eyebrow, title, accent, subtitle, actions, visual, stats, demo = true }) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(90deg,#ffffff_0%,#fffcf8_55%,#fff6ec_100%)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-14 sm:px-8 md:py-20 lg:grid-cols-[1.05fr_.95fr]">
        <div>
          <div className="flex flex-wrap items-center gap-3"><Eyebrow>{eyebrow}</Eyebrow>{demo && <DemoTag />}</div>
          <h1 className="mt-4 text-4xl font-bold leading-[1.08] tracking-tight text-zinc-950 sm:text-5xl">
            {title} {accent && <span className="text-orange-600">{accent}</span>}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-zinc-600">{subtitle}</p>
          {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
          {stats && (
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-zinc-200 pt-6">
              {stats.map((s) => (
                <div key={s.label}><dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-500">{s.label}</dt><dd className="mt-1 text-sm font-semibold text-zinc-950">{s.value}</dd></div>
              ))}
            </dl>
          )}
        </div>
        <div className="relative">{visual}</div>
      </div>
    </section>
  );
}

export function FeatureGrid({ items, dark = false }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((f) => (
        <div key={f.title} className={`rounded-xl border p-6 transition-colors ${dark ? 'border-white/10 bg-white/[0.03] hover:border-orange-500/40' : 'border-zinc-200/80 bg-white hover:border-orange-300'}`}>
          <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${dark ? 'bg-orange-500/15 text-orange-400' : 'bg-orange-50 text-orange-600'}`}><Icon name={f.icon} /></span>
          <h3 className={`mt-4 text-base font-semibold ${dark ? 'text-white' : 'text-zinc-950'}`}>{f.title}</h3>
          <p className={`mt-2 text-sm leading-relaxed ${dark ? 'text-zinc-400' : 'text-zinc-600'}`}>{f.text}</p>
        </div>
      ))}
    </div>
  );
}

const STEP_COLS = { 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };
export function Steps({ items }) {
  return (
    <ol className={`grid gap-4 ${STEP_COLS[items.length] || 'md:grid-cols-4'}`}>
      {items.map((s, i) => (
        <li key={s.title} className="relative rounded-xl border border-zinc-200/80 bg-white p-6">
          <span className="font-mono text-xs font-semibold text-orange-600">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="mt-3 text-base font-semibold text-zinc-950">{s.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600">{s.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Pricing cards. plans: [{id,name,tagline,featured,highlights}], priceOf(plan) => {amount, suffix} */
export function PlanCards({ plans, priceOf, onSelect, ctaLabel = 'Choose plan', currency }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => {
        const { amount, suffix } = priceOf(p);
        return (
          <div key={p.id} className={`relative flex flex-col rounded-xl border p-7 ${p.featured ? 'border-orange-300 bg-white shadow-[0_24px_50px_-24px_rgba(234,88,12,.35)]' : 'border-zinc-200/80 bg-white'}`}>
            {p.featured && <span className="absolute -top-3 left-7 rounded-sm bg-orange-600 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">Most popular</span>}
            <h3 className="text-lg font-semibold text-zinc-950">{p.name}</h3>
            <p className="mt-1 text-sm text-zinc-500">{p.tagline}</p>
            <p className="mt-5 flex items-baseline gap-1.5"><span className="text-4xl font-bold tracking-tight text-zinc-950">{money(amount, currency)}</span><span className="text-sm text-zinc-500">{suffix}</span></p>
            <ul className="mt-6 flex-1 space-y-2.5">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-zinc-700"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />{h}</li>
              ))}
            </ul>
            <Button variant={p.featured ? 'primary' : 'dark'} className="mt-7 w-full" onClick={() => onSelect(p)}>{ctaLabel} <Icon name="arrow" className="h-4 w-4" /></Button>
          </div>
        );
      })}
    </div>
  );
}

export function FaqList({ items }) {
  return (
    <div className="divide-y divide-zinc-200/80 rounded-xl border border-zinc-200/80 bg-white">
      {items.map((f) => (
        <details key={f.q} className="group px-6 py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-zinc-950">
            {f.q}
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition-transform duration-300 group-open:rotate-45 group-open:border-orange-300 group-open:text-orange-600"><Icon name="plus" className="h-4 w-4" /></span>
          </summary>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function LoadingBlock({ error }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24 text-center text-sm text-zinc-500">
      {error ? 'Something went wrong while loading this page. Please refresh and try again.' : 'Loading…'}
    </div>
  );
}

export const scrollToId = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });