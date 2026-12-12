import React, { useEffect, useState } from 'react';
import { getFormSchema, submitInquiry } from '../../data/ProductsService';
import useAsyncData from '../../data/UseAsyncData';
import { Icon } from '../../components/ui/ProductUI';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(field, value) {
  const v = String(value ?? '').trim();
  if (field.required && !v) return `${field.label} is required`;
  if (v && field.type === 'email' && !EMAIL.test(v)) return 'Enter a valid email address';
  if (v && field.type === 'tel' && v.replace(/[^\d]/g, '').length < 7) return 'Enter a valid phone number';
  return '';
}

const MESSAGES = {
  api: 'Thank you! Your inquiry has been received. We will contact you soon.',
  web3forms: 'Thank you! Your inquiry has been sent. We will contact you soon.',
  mock: 'Demo mode: this form is not connected to a server yet, so nothing was sent. Your entries were only logged in the browser console.',
};

/**
 * Schema-driven inquiry form. `productId` picks the schema (services/productsService.getFormSchema),
 * `prefill` pre-selects values such as the chosen plan. Fields live in data, not in this component.
 */
export default function ProductInquiryForm({ productId, prefill = {}, id = 'inquiry' }) {
  const { data: schema, loading } = useAsyncData(() => getFormSchema(productId));
  const [values, setValues] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState({ state: 'idle', message: '' });

  useEffect(() => { setValues((v) => ({ ...v, ...prefill })); }, [JSON.stringify(prefill)]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading || !schema) return <div id={id} className="rounded-xl border border-zinc-200/80 bg-white p-8 text-sm text-zinc-500">Loading form…</div>;

  const errors = Object.fromEntries(schema.fields.map((f) => [f.name, validate(f, values[f.name])]));
  const set = (name) => (e) => { setValues((v) => ({ ...v, [name]: e.target.value })); setStatus({ state: 'idle', message: '' }); };
  const blur = (name) => () => setTouched((t) => ({ ...t, [name]: true }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (values.company_website) return; // honeypot: real people never fill this hidden field
    setTouched(Object.fromEntries(schema.fields.map((f) => [f.name, true])));
    const bad = schema.fields.find((f) => errors[f.name]);
    if (bad) { document.getElementById(`${id}-${bad.name}`)?.focus(); return; }
    setStatus({ state: 'sending', message: '' });
    try {
      const { mode } = await submitInquiry({ product: productId, fields: Object.fromEntries(schema.fields.map((f) => [f.name, values[f.name] ?? ''])) });
      setStatus({ state: mode === 'mock' ? 'demo' : 'sent', message: MESSAGES[mode] });
      if (mode !== 'mock') { setValues({ ...prefill }); setTouched({}); }
    } catch (err) {
      setStatus({ state: 'error', message: err.message || 'Could not send your inquiry. Please try again.' });
    }
  };

  const inputCls = (name) => `mt-1.5 w-full rounded-md border bg-white px-3.5 py-3 text-sm text-zinc-900 outline-none transition-shadow placeholder:text-zinc-400 focus:border-orange-500 focus:shadow-[0_0_0_4px_rgba(249,115,22,.12)] ${touched[name] && errors[name] ? 'border-red-400' : 'border-zinc-300'}`;

  return (
    <form id={id} onSubmit={onSubmit} noValidate className="rounded-xl border border-zinc-200/80 bg-white p-6 shadow-[0_24px_50px_-30px_rgba(24,24,27,.25)] sm:p-8">
      <h3 className="text-xl font-bold tracking-tight text-zinc-950">{schema.title}</h3>
      <p className="mt-1.5 text-sm text-zinc-600">{schema.subtitle}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {schema.fields.map((f) => {
          const wide = f.type === 'textarea' || f.wide;
          const fid = `${id}-${f.name}`;
          const err = touched[f.name] ? errors[f.name] : '';
          return (
            <div key={f.name} className={wide ? 'sm:col-span-2' : ''}>
              <label htmlFor={fid} className="text-xs font-semibold text-zinc-700">{f.label}{f.required && <span className="text-orange-600"> *</span>}</label>
              {f.type === 'textarea' ? (
                <textarea id={fid} rows={4} value={values[f.name] ?? ''} onChange={set(f.name)} onBlur={blur(f.name)} placeholder={f.placeholder} className={inputCls(f.name)} aria-invalid={!!err} />
              ) : f.type === 'select' ? (
                <select id={fid} value={values[f.name] ?? ''} onChange={set(f.name)} onBlur={blur(f.name)} className={inputCls(f.name)} aria-invalid={!!err}>
                  {!f.options.some((o) => o.value === '') && <option value="">Select…</option>}
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <input id={fid} type={f.type} autoComplete={f.autoComplete} value={values[f.name] ?? ''} onChange={set(f.name)} onBlur={blur(f.name)} placeholder={f.placeholder} className={inputCls(f.name)} aria-invalid={!!err} />
              )}
              {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
            </div>
          );
        })}
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.company_website ?? ''} onChange={set('company_website')} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      </div>

      <button type="submit" disabled={status.state === 'sending'} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-orange-600 px-5 py-3.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(234,88,12,.6)] transition-colors hover:bg-orange-700 disabled:opacity-60 sm:w-auto">
        {status.state === 'sending' ? 'Sending…' : schema.submitLabel} <Icon name="arrow" className="h-4 w-4" />
      </button>

      {status.message && (
        <p role="status" className={`mt-4 rounded-md border px-3.5 py-3 text-sm ${status.state === 'error' ? 'border-red-200 bg-red-50 text-red-700' : status.state === 'demo' ? 'border-orange-200 bg-orange-50 text-orange-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'}`}>{status.message}</p>
      )}
    </form>
  );
}