// The ONLY file the Products pages use to read data or send inquiries.
// Today: demo data + (optionally) Web3Forms. Later: set VITE_API_URL and these functions call your Express/MongoDB API
// with no change to any page or component. See BACKEND_CONTRACT.md for the expected endpoints and document shapes.
import {
  PRODUCT_CATALOG, HOSTING_PLANS, HOSTING_COMPARISON, HOSTING_FEATURES, HOSTING_FAQ, HOSTING_INCLUDED, HOSTING_OFFERINGS, HOSTING_STEPS, HOSTING_TRIAL,
  LANDING_TEMPLATES, LANDING_CATEGORIES, LANDING_PACKAGES, LANDING_PROCESS, LANDING_FAQ,
  SWAPNOAI_FEATURES, SWAPNOAI_STEPS, SWAPNOAI_PLANS, SWAPNOAI_CHAT, SWAPNOAI_FAQ, FORM_SCHEMAS,
} from '../data/ProductsData';

const API = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY; // already used by the existing contact forms

async function read(path, demo) {
  if (!API) return demo;
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export const getProducts = () => read('/api/products', PRODUCT_CATALOG);
export const getHostingPage = () =>
  read('/api/products/hosting', { plans: HOSTING_PLANS, comparison: HOSTING_COMPARISON, included: HOSTING_INCLUDED, offerings: HOSTING_OFFERINGS, steps: HOSTING_STEPS, features: HOSTING_FEATURES, faq: HOSTING_FAQ, trial: HOSTING_TRIAL });
export const getLandingPage = () =>
  read('/api/products/landing-page', { templates: LANDING_TEMPLATES, categories: LANDING_CATEGORIES, packages: LANDING_PACKAGES, process: LANDING_PROCESS, faq: LANDING_FAQ });
export const getSwapnoAIPage = () =>
  read('/api/products/swapno-ai', { features: SWAPNOAI_FEATURES, steps: SWAPNOAI_STEPS, plans: SWAPNOAI_PLANS, chat: SWAPNOAI_CHAT, faq: SWAPNOAI_FAQ });
export const getFormSchema = (productId) => read(`/api/forms/${productId}`, FORM_SCHEMAS[productId]);

/**
 * Sends one inquiry. Returns { ok, mode } where mode is 'api' | 'web3forms' | 'mock'.
 * payload = { product: 'hosting', fields: { name, email, ... } }
 */
export async function submitInquiry(payload) {
  const body = { ...payload, submittedAt: new Date().toISOString() };
  if (API) {
    const res = await fetch(`${API}/api/inquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return { ok: true, mode: 'api' };
  }
  if (WEB3FORMS_KEY) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: `New ${payload.product} inquiry`, ...payload.fields }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.message || 'Could not send your inquiry');
    return { ok: true, mode: 'web3forms' };
  }
  // No backend and no Web3Forms key: nothing is sent. Log it so the form can be tested.
  console.info('[inquiry:mock]', body);
  return { ok: true, mode: 'mock' };
}