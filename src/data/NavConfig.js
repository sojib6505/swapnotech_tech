// Navbar configuration. Edit this file; Navbar.jsx contains no hard-coded menu data.
import * as servicesModule from './servicesData';

export const SWAPNO_TECH_URL = import.meta.env.VITE_SWAPNO_TECH_URL || '/'; // "Swapno Tech" item opens this in a new tab

export const NAV_CONFIG = {
  ctaLabel: 'Start an Inquiry',
  ctaPath: '/contact',
  // Sign-in route. Once the login page exists, set this to '/login'.
  signInPath: '/login',
  // Products is a MAIN navbar item (placed right after Services). Added only if companyData.navLinks has no products link.
  productsLink: { path: '/products', label: 'Products' },
  // Added to the navbar only if companyData.navLinks has no portfolio/work link already.
  // extraLinks: [{ path: '/portfolio', label: 'Portfolio' }],
  // Where a service item in the dropdown goes. Change if ServicesPage reads a query param (e.g. `/services?category=${item.id}`).
  serviceHref: () => '/services',
  products: [
    { id: 'hosting', label: 'Hosting', desc: 'Fast, secure web hosting', to: '/products/hosting', icon: 'server' },
    { id: 'landing-page', label: 'Landing Page', desc: 'Ready-made pages that convert', to: '/products/landing-page', icon: 'layout' },
    { id: 'swapno-tech', label: 'Swapno Tech', desc: 'Open the Swapno Tech website', href: SWAPNO_TECH_URL, external: true, icon: 'globe' },
  ],
};

// ---- Existing services, read from servicesData.js without assuming its export names ----
const labelOf = (o) => o && (o.title || o.name || o.label || o.heading);
const isList = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === 'object') && v.some(labelOf);

function findList(mod) {
  for (const v of Object.values(mod)) {
    if (isList(v)) return v;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      for (const w of Object.values(v)) if (isList(w)) return w;
    }
  }
  return [];
}

export function getServiceMenuItems() {
  const seen = new Set();
  return findList(servicesModule)
    .map((item) => ({ item, label: String(labelOf(item) || '').trim() }))
    .filter(({ label }) => label && !/^all$/i.test(label) && !seen.has(label.toLowerCase()) && seen.add(label.toLowerCase()))
    .map(({ item, label }, i) => ({ key: `${item.id || item.slug || label}-${i}`, label, to: NAV_CONFIG.serviceHref(item) }));
}