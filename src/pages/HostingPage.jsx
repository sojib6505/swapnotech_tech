import React, { useMemo, useState } from 'react';
import useAsyncData from '../data/UseAsyncData';
import { getHostingPage } from '../data/ProductsService';
import { HOSTING_CURRENCY } from '../data/ProductsData';
import ProductInquiryForm from '../components/ui/ProductInquiryForm';
import {
  ProductHero, Section, SectionHeader, FeatureGrid, PlanCards, Steps, FaqList, Button, Icon, LoadingBlock, money, scrollToId,
} from '../components/ui/ProductUI';

function StatusCard() {
  const bars = [92, 96, 90, 98, 95, 99, 97, 94, 99, 98, 96, 99];
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#09090B] p-6 text-white shadow-[0_30px_60px_-30px_rgba(234,88,12,.5)]">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">Your website</span>
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online</span>
      </div>
      <div className="mt-5 flex h-24 items-end gap-1.5" aria-hidden="true">
        {bars.map((b, i) => <span key={i} className="flex-1 rounded-sm bg-gradient-to-t from-orange-600 to-orange-400" style={{ height: `${b}%`, opacity: 0.55 + i * 0.04 }} />)}
      </div>
      <ul className="mt-6 divide-y divide-white/10 text-sm">
        {[['Control panel', 'HestiaCP'], ['SSL certificate', 'Free'], ['Backups', 'Daily'], ['Support', '24/7']].map(([k, v]) => (
          <li key={k} className="flex items-center justify-between py-3"><span className="text-zinc-400">{k}</span><span className="font-medium text-white">{v}</span></li>
        ))}
      </ul>
    </div>
  );
}

export default function HostingPage() {
  const { data, loading, error } = useAsyncData(getHostingPage);
  const [chosen, setChosen] = useState('');
  const prefill = useMemo(() => (chosen ? { plan: chosen } : {}), [chosen]);
  if (loading || !data) return <LoadingBlock error={error} />;

  const plans = data.plans.filter((p) => p.isActive).sort((a, b) => a.order - b.order);
  const priceOf = (p) => ({ amount: p.price.amount, suffix: p.price.period === 'lifetime' ? 'one-time, lifetime' : '/ year' });
  const select = (p) => { setChosen(p.id); scrollToId('inquiry'); };
  const cheapest = Math.min(...plans.map((p) => p.price.amount));

  return (
    <>
      <ProductHero
        demo={false}
        eyebrow="Swapno Tech hosting"
        title="Fast, secure and reliable"
        accent="hosting"
        subtitle={`Predictable flat-rate plans with the HestiaCP control panel, free SSL and 24/7 support. Starting at ${money(cheapest, HOSTING_CURRENCY)} per year.`}
        actions={<><Button onClick={() => scrollToId('plans')}>View plans <Icon name="arrow" className="h-4 w-4" /></Button><Button variant="ghost" onClick={() => scrollToId('inquiry')}>Start {data.trial.trialDays}-day free trial</Button></>}
        stats={[{ label: 'Uptime', value: '99.9% guarantee' }, { label: 'Support', value: '24/7' }, { label: 'Free trial', value: `${data.trial.trialDays} days` }]}
        visual={<StatusCard />}
      />

      <div className="border-y border-orange-200/70 bg-orange-50">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-10 gap-y-2 px-6 py-3.5 text-sm font-medium text-orange-900 sm:px-8">
          <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-orange-600" /> Try hosting free for {data.trial.trialDays} days</span>
          <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-orange-600" /> {data.trial.guaranteeDays}-day money-back guarantee</span>
          <span className="inline-flex items-center gap-2"><Icon name="check" className="h-4 w-4 text-orange-600" /> Free one-click migration</span>
        </div>
      </div>

      <Section id="plans" tone="warm">
        <SectionHeader eyebrow="Plans" title="Simple plans, flat pricing" subtitle="Hosting plans for businesses, bloggers and developers. Every plan includes the same performance and security features." />
        <PlanCards plans={plans} currency={HOSTING_CURRENCY} priceOf={priceOf} onSelect={select} ctaLabel="Select package" />

        <div className="mt-10 rounded-xl border border-zinc-200/80 bg-white p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-zinc-950">Included in every plan</h3>
          <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.included.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-700"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />{item}</li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="Compare" title="Resources in each plan" />
        <div className="overflow-x-auto rounded-xl border border-zinc-200/80">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-zinc-50">
              <tr><th className="px-5 py-4 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">Resource</th>
                {plans.map((p) => <th key={p.id} className={`px-5 py-4 font-semibold ${p.featured ? 'text-orange-600' : 'text-zinc-950'}`}>{p.name}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/80">
              {data.comparison.map((row) => (
                <tr key={row.label}>
                  <td className="px-5 py-4 font-medium text-zinc-700">{row.label}</td>
                  {row.values.map((v, i) => <td key={i} className="px-5 py-4 text-zinc-700">{v}</td>)}
                </tr>
              ))}
              <tr className="bg-zinc-50/60">
                <td className="px-5 py-4 font-medium text-zinc-700">Price</td>
                {plans.map((p) => <td key={p.id} className="px-5 py-4 font-semibold text-zinc-950">{money(p.price.amount, HOSTING_CURRENCY)} <span className="font-normal text-zinc-500">{p.price.period === 'lifetime' ? 'lifetime' : '/ year'}</span></td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section tone="warm">
        <SectionHeader eyebrow="What we offer" title="The right hosting for your business" subtitle="Choose the service that matches what you are building. Tell us which one you need in the form below." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {data.offerings.map((o) => (
            <div key={o.id} className="flex flex-col rounded-xl border border-zinc-200/80 bg-white p-6 transition-colors hover:border-orange-300">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-orange-600"><Icon name={o.icon} className="h-5 w-5" /></span>
                {o.badge && <span className="rounded-sm bg-orange-600 px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-white">{o.badge}</span>}
              </div>
              <h3 className="mt-4 text-lg font-semibold text-zinc-950">{o.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">{o.text}</p>
              <ul className="mt-4 space-y-2">
                {o.points.map((pt) => <li key={pt} className="flex items-start gap-2 text-sm text-zinc-700"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-orange-600" />{pt}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeader eyebrow="How it works" title="Get online in three steps" />
        <Steps items={data.steps} />
      </Section>

      <Section tone="dark">
        <SectionHeader dark eyebrow="Why Swapno Tech" title="Built for speed, security and support" subtitle="Everything your website needs to stay fast and online, with people you can talk to." />
        <FeatureGrid items={data.features} dark />
      </Section>

      <Section tone="warm">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div><SectionHeader eyebrow="FAQ" title="Most popular questions" /></div>
          <FaqList items={data.faq} />
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl"><ProductInquiryForm productId="hosting" prefill={prefill} /></div>
      </Section>
    </>
  );
}