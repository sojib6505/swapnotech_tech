import React, { useMemo, useState } from 'react';
import useAsyncData from '../data/UseAsyncData';
import { getLandingPage } from '../data/ProductsService';
import ProductInquiryForm from './../components/ui/ProductInquiryForm';
import {
  ProductHero, Section, SectionHeader, PlanCards, Steps, FaqList, Button, Icon, LoadingBlock, money, scrollToId,
} from '../components/ui/ProductUI';

// A tiny CSS "screenshot" of a landing page, drawn from the template's palette and layout.
function TemplateThumb({ t, className = '' }) {
  const [bg, ink, soft] = t.palette;
  const bar = { background: ink, opacity: 0.85 };
  return (
    <div className={`overflow-hidden rounded-lg border border-zinc-200/80 shadow-sm ${className}`} style={{ background: bg }} aria-hidden="true">
      <div className="flex items-center gap-1 border-b border-black/5 px-2.5 py-1.5"><i className="h-1.5 w-1.5 rounded-full bg-black/15" /><i className="h-1.5 w-1.5 rounded-full bg-black/15" /><i className="h-1.5 w-1.5 rounded-full bg-black/15" /></div>
      <div className="p-4">
        {t.layout === 'split' && (
          <div className="grid grid-cols-2 items-center gap-3"><div className="space-y-2"><i className="block h-2.5 w-4/5 rounded-sm" style={bar} /><i className="block h-2.5 w-3/5 rounded-sm" style={bar} /><i className="mt-3 block h-5 w-16 rounded-sm" style={{ background: soft === bg ? ink : soft }} /></div><i className="block h-20 rounded-md" style={{ background: soft }} /></div>
        )}
        {t.layout === 'center' && (
          <div className="flex flex-col items-center space-y-2 py-2"><i className="block h-2.5 w-3/4 rounded-sm" style={bar} /><i className="block h-2.5 w-1/2 rounded-sm" style={bar} /><i className="mt-2 block h-5 w-20 rounded-sm" style={{ background: soft === bg ? ink : soft }} /><i className="mt-3 block h-8 w-full rounded-md" style={{ background: soft, opacity: 0.6 }} /></div>
        )}
        {t.layout === 'cards' && (
          <div className="space-y-3"><i className="block h-2.5 w-2/3 rounded-sm" style={bar} /><div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((n) => <i key={n} className="block h-16 rounded-md" style={{ background: soft, opacity: 1 - n * 0.15 }} />)}</div></div>
        )}
      </div>
    </div>
  );
}

export default function LandingPageProductPage() {
  const { data, loading, error } = useAsyncData(getLandingPage);
  const [category, setCategory] = useState('All');
  const [pick, setPick] = useState({});
  const prefill = useMemo(() => pick, [pick]);
  if (loading || !data) return <LoadingBlock error={error} />;

  const templates = data.templates.filter((t) => t.isActive && (category === 'All' || t.category === category)).sort((a, b) => a.order - b.order);
  const choose = (patch) => { setPick((p) => ({ ...p, ...patch })); scrollToId('inquiry'); };

  return (
    <>
      <ProductHero
        eyebrow="Swapno Tech landing pages"
        title="Landing pages that turn visitors into"
        accent="customers"
        subtitle="Ready-made, mobile-first pages in your brand colors. Pick a style, send your content, and we handle the rest."
        actions={<><Button onClick={() => scrollToId('templates')}>Browse templates <Icon name="arrow" className="h-4 w-4" /></Button><Button variant="ghost" onClick={() => scrollToId('inquiry')}>Order a page</Button></>}
        stats={[{ label: 'Delivery', value: 'From 3 days' }, { label: 'Design', value: 'Mobile-first' }, { label: 'Branding', value: 'Yours' }]}
        visual={
          <div className="relative mx-auto h-72 max-w-md sm:h-80">
            <TemplateThumb t={data.templates[1]} className="absolute left-0 top-6 w-3/4 -rotate-3 bg-white" />
            <TemplateThumb t={data.templates[0]} className="absolute right-0 top-0 w-3/4 rotate-2 shadow-[0_30px_60px_-25px_rgba(234,88,12,.45)]" />
          </div>
        }
      />

      <Section id="templates" tone="warm">
        <SectionHeader eyebrow="Templates" title="Start from a style you like" subtitle="Every template is adapted to your logo, colors and content before launch." />
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Template category">
          {data.categories.map((c) => (
            <button key={c} type="button" onClick={() => setCategory(c)} aria-pressed={category === c}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${category === c ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 bg-white text-zinc-600 hover:border-orange-300 hover:text-orange-700'}`}>{c}</button>
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {templates.map((t) => (
            <article key={t.id} className="group flex flex-col rounded-xl border border-zinc-200/80 bg-white p-3 transition-all hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_24px_50px_-28px_rgba(234,88,12,.4)]">
              <TemplateThumb t={t} className="transition-transform duration-500 group-hover:scale-[1.02]" />
              <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                <div className="flex items-start justify-between gap-2"><h3 className="font-semibold text-zinc-950">{t.name}</h3><span className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">{t.category}</span></div>
                <p className="mt-1 text-xs text-zinc-500">{t.tags.join(' · ')}</p>
                <div className="mt-4 flex items-center justify-between"><span className="text-sm font-semibold text-zinc-950">From {money(t.price)}</span>
                  <button type="button" onClick={() => choose({ template: t.id })} className="text-sm font-semibold text-orange-600 hover:text-orange-700">Use this</button></div>
              </div>
            </article>
          ))}
          {!templates.length && <p className="col-span-full text-sm text-zinc-500">No templates in this category yet.</p>}
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="Packages" title="Pick how much help you need" />
        <PlanCards plans={data.packages} priceOf={(p) => ({ amount: p.price, suffix: 'one-time' })} onSelect={(p) => choose({ plan: p.id })} ctaLabel="Choose package" />
      </Section>

      <Section tone="warm">
        <SectionHeader eyebrow="How it works" title="From idea to live page in four steps" />
        <Steps items={data.process} />
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div><SectionHeader eyebrow="FAQ" title="Before you order" /></div>
          <FaqList items={data.faq} />
        </div>
      </Section>

      <Section tone="warm">
        <div className="mx-auto max-w-2xl"><ProductInquiryForm productId="landing-page" prefill={prefill} /></div>
      </Section>
    </>
  );
}