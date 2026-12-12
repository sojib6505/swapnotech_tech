import React from 'react';
import { ArrowRight, Layers, Globe, Megaphone, Palette } from 'lucide-react';
import { portfolioItems } from '../../data/portfolioData';

// Map package id to relevant portfolio categories
const PKG_CATEGORY_MAP = {
  'content-creation': ['design', 'video', 'marketing'],
  'digital-marketing': ['marketing', 'web'],
  'brand-development': ['branding', 'design'],
  'business-growth': ['web', 'branding', 'marketing'],
};

// Tone gradient colours (matches portfolio page)
const TONE_GRADIENTS = {
  orange: 'from-orange-400 to-orange-600',
  dark: 'from-zinc-700 to-zinc-950',
  sand: 'from-orange-100 to-orange-300',
  stone: 'from-zinc-200 to-zinc-400',
};

// Category icon
function CategoryIcon({ category, className = 'h-4 w-4' }) {
  const icons = {
    branding: <Palette className={className} />,
    design: <Layers className={className} />,
    web: <Globe className={className} />,
    marketing: <Megaphone className={className} />,
    video: <svg className={className} fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>,
  };
  return icons[category] || <Layers className={className} />;
}

// Pick relevant portfolio items for the package
function getRelevantItems(pkg, limit = 6) {
  const catList = PKG_CATEGORY_MAP[pkg.id] || ['branding', 'web', 'design'];
  const featured = portfolioItems.filter(
    (i) => catList.includes(i.category) && i.featured
  );
  const all = portfolioItems.filter((i) => catList.includes(i.category));
  // Up to 6, prefer featured
  const pool = [...new Set([...featured, ...all])].slice(0, limit);
  return pool.length > 0 ? pool : portfolioItems.slice(0, Math.min(4, limit));
}

function PortfolioCard({ item, compact }) {
  const gradient = TONE_GRADIENTS[item.tone] || TONE_GRADIENTS.stone;
  const hasImage = !!item.image;

  const categoryLabels = {
    branding: 'Branding',
    design: 'Design',
    web: 'Web',
    marketing: 'Marketing',
    video: 'Video',
  };

  return (
    <div className="group relative overflow-hidden rounded-xl bg-white border border-zinc-200 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-zinc-200/60 hover:border-orange-200">
      {/* Visual area */}
      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${gradient}`}>
        {hasImage ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            {/* Decorative circle */}
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/15" />
            <div className="absolute bottom-3 left-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white/90 text-zinc-800 shadow">
              <CategoryIcon category={item.category} />
            </div>
          </>
        )}
        {/* Overlay gradient for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
        {/* Category chip */}
        <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-zinc-700 backdrop-blur-sm">
          {categoryLabels[item.category] || item.category}
        </span>
      </div>

      {/* Text */}
      <div className="p-4">
        <h4 className="text-sm font-bold text-zinc-900 leading-snug group-hover:text-orange-600 transition-colors">
          {item.title}
        </h4>
        {!compact && (item.client || item.year) && (
          <p className="mt-0.5 text-xs text-zinc-400">
            {[item.client, item.year].filter(Boolean).join(' · ')}
          </p>
        )}
        {(item.tagline || item.summary || item.goal || compact) && (
          <p className="mt-1.5 text-xs text-zinc-500 line-clamp-2 leading-relaxed">
            {item.tagline || item.summary || item.goal || `Selected ${item.category} work from our portfolio.`}
          </p>
        )}
        {/* Tags for web/marketing */}
        {!compact && (item.stack || item.channels || item.tags) && (
          <div className="mt-2 flex flex-wrap gap-1">
            {(item.stack || item.channels || item.tags || []).slice(0, 3).map((t) => (
              <span
                key={t}
                className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-500"
              >
                {t}
              </span>
            ))}
          </div>
        )}
        {/* Metrics for marketing */}
        {!compact && item.metrics && (
          <div className="mt-2 flex gap-3">
            {item.metrics.slice(0, 2).map((m) => (
              <div key={m.label}>
                <span className="block text-sm font-bold text-orange-600">{m.value}</span>
                <span className="text-[10px] text-zinc-400">{m.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PortfolioShowcase({ pkg, onNext, onClose, compact = false }) {
  const items = getRelevantItems(pkg, compact ? 3 : 6);

  return (
    <div className="flex flex-col px-5 py-6 sm:px-7">
      {/* Intro */}
      <div className="mb-6">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-orange-600">
          Step 1 of 3
        </span>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
          Explore relevant work
        </h2>
        <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">
          Here's a selection of our work related to{' '}
          <span className="font-semibold text-zinc-700">{pkg.title}</span>. See what we've built for clients like you.
        </p>
      </div>

      {/* Portfolio grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <PortfolioCard key={item.id} item={item} compact={compact} />
        ))}
      </div>

      {/* Footer */}
      <div className="mt-8 flex flex-col items-center gap-3 border-t border-zinc-100 pt-6 sm:flex-row sm:justify-between">
        <p className="text-xs text-zinc-400 text-center sm:text-left">
          Ready to start your project? Let's collect your details next.
        </p>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98]"
        >
          Continue to Inquiry <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
