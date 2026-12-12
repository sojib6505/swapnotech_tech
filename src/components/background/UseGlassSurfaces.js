import { useEffect } from 'react';

// Marks the big solid-colour surfaces BELOW the Hero (section roots and cards) with
//   data-swp-glass="light|dark"   (keeps the text/background polarity the component was designed for)
//   data-swp-tier="section|card"
// so homeGlass.css can turn them into glass. It never edits a component: it only adds data-
// attributes (React never touches unknown attributes), and it skips the Hero entirely.
// Why runtime: most section components were not available to read, so their class names are unknown.

const parseColor = (s) => {
  const m = /rgba?\(([^)]+)\)/.exec(s || '');
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
};
const lin = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = ({ r, g, b }) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);

// Luminance of an OPAQUE surface (solid colour or opaque gradient), else null.
function surfaceLuminance(cs) {
  const c = parseColor(cs.backgroundColor);
  if (c && c.a >= 0.85) return lum(c);
  if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) {
    const stops = (cs.backgroundImage.match(/rgba?\([^)]+\)/g) || []).map(parseColor).filter(Boolean);
    if (stops.length && stops.every((s) => s.a >= 0.9)) return stops.reduce((a, s) => a + lum(s), 0) / stops.length;
  }
  return null;
}

export default function useGlassSurfaces(rootRef, { minWidth = 180, minHeight = 80 } = {}) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let timer = 0;

    const scan = () => {
      const hero = [...root.children].find((el) => el.tagName !== 'STYLE');
      const vw = window.innerWidth;
      const reads = [];
      root.querySelectorAll('div,section,article,aside,li,form,a,figure').forEach((el) => {
        if (el === hero || (hero && hero.contains(el)) || el.closest('.swp-bg')) return;
        const r = el.getBoundingClientRect();
        if (r.width < minWidth || r.height < minHeight) return;
        const tier = r.width >= vw * 0.85 ? 'section' : 'card';
        if (el.hasAttribute('data-swp-glass')) { reads.push([el, null, tier]); return; }
        const L = surfaceLuminance(getComputedStyle(el));
        if (L === null) return;
        const polarity = L > 0.5 ? 'light' : L < 0.2 ? 'dark' : null; // mid tones (orange CTA etc.) stay as designed
        if (polarity) reads.push([el, polarity, tier]);
      });
      reads.forEach(([el, polarity, tier]) => { // all writes after all reads: no layout thrash
        if (polarity) el.setAttribute('data-swp-glass', polarity);
        el.setAttribute('data-swp-tier', tier);
      });
    };

    const schedule = () => { clearTimeout(timer); timer = setTimeout(scan, 300); };
    const raf = requestAnimationFrame(scan);
    const mo = new MutationObserver(schedule); // components mounting later / re-rendering
    mo.observe(root, { childList: true, subtree: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('load', schedule);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      mo.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('load', schedule);
      root.querySelectorAll('[data-swp-glass]').forEach((el) => { el.removeAttribute('data-swp-glass'); el.removeAttribute('data-swp-tier'); });
    };
  }, [rootRef, minWidth, minHeight]);
}