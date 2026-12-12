import React, { useMemo, useState } from 'react';
import useAsyncData from '../data/UseAsyncData';
import { getSwapnoAIPage } from '../data/ProductsService';
import ProductInquiryForm from './../components/ui/ProductInquiryForm';
import {
  ProductHero, Section, SectionHeader, FeatureGrid, PlanCards, Steps, FaqList, Button, Icon, LoadingBlock, scrollToId,
} from '../components/ui/ProductUI';

function ChatMock({ chat }) {
  return (
    <div className="mx-auto max-w-sm rounded-[28px] border border-zinc-800 bg-[#09090B] p-4 shadow-[0_30px_60px_-30px_rgba(234,88,12,.5)]">
      <div className="flex items-center gap-3 border-b border-white/10 pb-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-500/15 text-orange-400"><Icon name="spark" className="h-5 w-5" /></span>
        <div><p className="text-sm font-semibold text-white">SwapnoAI</p><p className="flex items-center gap-1.5 text-[11px] text-emerald-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Replying now</p></div>
      </div>
      <div className="space-y-3 py-4">
        {chat.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'ai' ? 'justify-start' : 'justify-end'}`}>
            <p className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${m.from === 'ai' ? 'rounded-bl-sm bg-white/10 text-zinc-100' : 'rounded-br-sm bg-orange-600 text-white'}`}>{m.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function SwapnoAIPage() {
  const { data, loading, error } = useAsyncData(getSwapnoAIPage);
  const [chosen, setChosen] = useState('');
  const prefill = useMemo(() => (chosen ? { plan: chosen } : {}), [chosen]);
  if (loading || !data) return <LoadingBlock error={error} />;

  return (
    <>
      <ProductHero
        eyebrow="SwapnoAI"
        title="An AI assistant that answers your customers,"
        accent="day and night"
        subtitle="SwapnoAI replies on WhatsApp, Messenger and your website in Bangla and English, captures orders, and hands over to your team when needed."
        actions={<><Button onClick={() => scrollToId('inquiry')}>Request a demo <Icon name="arrow" className="h-4 w-4" /></Button><Button variant="ghost" onClick={() => scrollToId('plans')}>See plans</Button></>}
        stats={[{ label: 'Languages', value: 'Bangla + English' }, { label: 'Channels', value: 'WhatsApp, Messenger' }, { label: 'Availability', value: '24 / 7' }]}
        visual={<ChatMock chat={data.chat} />}
      />

      <Section tone="dark">
        <SectionHeader dark eyebrow="What it does" title="Less waiting for customers, less typing for you" subtitle="The repetitive questions are handled automatically. The important conversations still reach your team." />
        <FeatureGrid items={data.features} dark />
      </Section>

      <Section tone="warm">
        <SectionHeader eyebrow="Getting started" title="Live in four simple steps" />
        <Steps items={data.steps} />
      </Section>

      <Section id="plans">
        <SectionHeader eyebrow="Plans" title="Choose how many conversations you need" subtitle="Monthly plans. Final pricing is confirmed when you speak with our team." />
        <PlanCards plans={data.plans} priceOf={(p) => ({ amount: p.price, suffix: '/ month' })} onSelect={(p) => { setChosen(p.id); scrollToId('inquiry'); }} ctaLabel="Choose plan" />
      </Section>

      <Section tone="warm">
        <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
          <div><SectionHeader eyebrow="FAQ" title="Good to know" /></div>
          <FaqList items={data.faq} />
        </div>
      </Section>

      <Section>
        <div className="mx-auto max-w-2xl"><ProductInquiryForm productId="swapno-ai" prefill={prefill} /></div>
      </Section>
    </>
  );
}