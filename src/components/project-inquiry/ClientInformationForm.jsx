import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;

const inputCls =
  'w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

const labelCls = 'mb-1.5 block text-xs font-bold text-zinc-800';

function Field({ label, required, children }) {
  return (
    <div>
      <label className={labelCls}>
        {label}
        {required && <span className="ml-0.5 text-orange-500">*</span>}
      </label>
      {children}
    </div>
  );
}

export default function ClientInformationForm({ pkg, onBack, onSuccess }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    serviceInterest: pkg.title,
    description: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ loading: false, error: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required.';
    if (!form.email.trim() && !form.phone.trim())
      errs.email = 'Email or WhatsApp/Phone is required.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Please enter a valid email address.';
    if (!form.description.trim()) errs.description = 'Please describe your project briefly.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (!WEB3FORMS_KEY) {
      setStatus({ loading: false, error: 'Form service not configured. Please contact us directly.' });
      return;
    }

    setStatus({ loading: true, error: '' });

    const now = new Date();
    const dateStr = now.toLocaleString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
    });

    const payload = {
      access_key: WEB3FORMS_KEY,
      subject: `New Project Inquiry — ${pkg.title} from ${form.name}`,
      from_name: 'Website Project Inquiry',
      'Full Name': form.name,
      'Email Address': form.email || '(not provided)',
      'WhatsApp / Phone': form.phone || '(not provided)',
      'Company / Business': form.company || '(not provided)',
      'Selected Package': pkg.title,
      'Service Interest': form.serviceInterest,
      'Project Description': form.description,
      'Inquiry Date': dateStr,
      ...(form.email ? { email: form.email } : {}),
    };

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.success) {
        setStatus({ loading: false, error: '' });
        onSuccess({ name: form.name, email: form.email, phone: form.phone, company: form.company });
      } else {
        setStatus({ loading: false, error: data.message || 'Something went wrong. Please try again.' });
      }
    } catch {
      setStatus({ loading: false, error: 'Network error. Please check your connection and try again.' });
    }
  };

  return (
    <div className="px-5 py-6 sm:px-7">
      {/* Header */}
      <div className="mb-6">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-orange-600">
          Step 2 of 3
        </span>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
          Your information
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Tell us about yourself so we can get in touch. This information will be sent to our team.
        </p>
      </div>

      {/* Error banner */}
      {status.error && (
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Row 1: Name + Company */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Full Name" required>
            <input
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Your full name"
              className={`${inputCls} ${errors.name ? 'border-red-400 ring-2 ring-red-200' : ''}`}
              autoComplete="name"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </Field>

          <Field label="Business / Company Name">
            <input
              name="company"
              type="text"
              value={form.company}
              onChange={handleChange}
              placeholder="Your business or company"
              className={inputCls}
              autoComplete="organization"
            />
          </Field>
        </div>

        {/* Row 2: Email + Phone */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Email Address">
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className={`${inputCls} ${errors.email ? 'border-red-400 ring-2 ring-red-200' : ''}`}
              autoComplete="email"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </Field>

          <Field label="WhatsApp / Phone Number">
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="+880 1XXXXXXXXX"
              className={inputCls}
              autoComplete="tel"
            />
          </Field>
        </div>

        {/* Selected Package (pre-filled, editable) */}
        <Field label="Selected Project / Service" required>
          <input
            name="serviceInterest"
            type="text"
            value={form.serviceInterest}
            onChange={handleChange}
            className={inputCls}
            readOnly
            style={{ backgroundColor: '#fafafa', color: '#52525B', cursor: 'default' }}
          />
        </Field>

        {/* Project Description */}
        <Field label="Short Description of Project Requirements" required>
          <textarea
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Briefly describe what you need — your goals, timeline, or any specific requirements..."
            className={`${inputCls} resize-none py-3 ${errors.description ? 'border-red-400 ring-2 ring-red-200' : ''}`}
          />
          {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description}</p>}
        </Field>

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <button
            type="submit"
            disabled={status.loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status.loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {status.loading ? 'Sending...' : 'Submit Information'}
            {!status.loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </div>
  );
}
