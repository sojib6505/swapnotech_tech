import React from 'react';
import { Link } from 'react-router-dom';
import useAsyncData from '../data/UseAsyncData';
import { getProducts } from '../data/ProductsService';
import { ProductHero, Section, SectionHeader, Icon, Button, LoadingBlock } from '../components/ui/ProductUI';

export default function ProductsPage() {
  const { data: products, loading, error } = useAsyncData(getProducts);
  if (loading || !products) return <LoadingBlock error={error} />;

  return (
    <>
      <ProductHero
        eyebrow="Swapno Tech products"
        title="Ready-to-use tools for"
        accent="your business"
        subtitle="Hosting, landing pages and an AI assistant, built and supported by the same team that designs your brand."
        actions={<><Button to="/contact">Talk to us <Icon name="arrow" className="h-4 w-4" /></Button><Button variant="ghost" to="/services">See our services</Button></>}
        visual={
          <div className="grid grid-cols-3 gap-3">
            {products.map((p) => (
              <div key={p.id} className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-zinc-200/80 bg-white/80 p-3 text-center shadow-sm backdrop-blur">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-orange-600"><Icon name={p.icon} className="h-6 w-6" /></span>
                <span className="text-sm font-semibold text-zinc-950">{p.name}</span>
              </div>
            ))}
          </div>
        }
      />
      <Section tone="warm">
        <SectionHeader eyebrow="Choose a product" title="Three ways to get online and grow" subtitle="Pick one, or combine them. Each page explains the plans and lets you send us an inquiry." />
        <div className="grid gap-5 md:grid-cols-3">
          {products.filter((p) => p.isActive).sort((a, b) => a.order - b.order).map((p) => (
            <Link key={p.id} to={p.path} className="group flex flex-col rounded-xl border border-zinc-200/80 bg-white p-7 transition-all hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_24px_50px_-28px_rgba(234,88,12,.4)]">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-50 text-orange-600"><Icon name={p.icon} className="h-6 w-6" /></span>
              <h3 className="mt-5 text-xl font-semibold text-zinc-950">{p.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{p.tagline}</p>
              <ul className="mt-5 space-y-2">
                {p.points.map((pt) => <li key={pt} className="flex items-center gap-2 text-sm text-zinc-700"><Icon name="check" className="h-4 w-4 text-orange-600" />{pt}</li>)}
              </ul>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-600">Explore {p.name} <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}