import React, { useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY;

const inputCls =
  'w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition-all focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

const labelCls = 'mb-1.5 block text-xs font-bold text-zinc-800';

// Customization field schemas per package ID
const CUSTOMIZATION_SCHEMAS = {
  'brand-development': [
    { key: 'businessType', label: 'Type of Business', type: 'text', placeholder: 'e.g. Restaurant, Tech Startup, Retail Store' },
    { key: 'designStyle', label: 'Preferred Design Style', type: 'select', options: ['Modern & Minimal', 'Bold & Vibrant', 'Elegant & Luxurious', 'Playful & Fun', 'Corporate & Professional', 'Other'] },
    { key: 'colorPreferences', label: 'Color Preferences', type: 'text', placeholder: 'e.g. Blues and whites, Earth tones, No specific preference' },
    { key: 'competitors', label: 'Competitor or Reference Brands', type: 'text', placeholder: 'Share any brands you admire or compete with' },
    { key: 'deliverables', label: 'Required Deliverables', type: 'checkbox-group', options: ['Logo Design', 'Brand Guidelines', 'Business Card', 'Social Media Kit', 'Packaging Design', 'Email Signature'] },
    { key: 'deadline', label: 'Expected Deadline', type: 'text', placeholder: 'e.g. Within 2 weeks, End of November, Flexible' },
    { key: 'notes', label: 'Additional Notes', type: 'textarea', placeholder: 'Any other details, references, or special requirements...' },
  ],
  'content-creation': [
    { key: 'platforms', label: 'Target Platforms', type: 'checkbox-group', options: ['Facebook', 'Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'Twitter/X'] },
    { key: 'contentTypes', label: 'Content Types Needed', type: 'checkbox-group', options: ['Static Posts', 'Reels / Short Videos', 'Stories', 'Carousels', 'Blog Articles', 'Email Newsletters'] },
    { key: 'brandVoice', label: 'Brand Voice / Tone', type: 'select', options: ['Professional', 'Casual & Friendly', 'Humorous', 'Inspirational', 'Educational', 'Luxury'] },
    { key: 'postsPerMonth', label: 'Approximate Posts Per Month', type: 'text', placeholder: 'e.g. 8–12 posts, weekly' },
    { key: 'referenceAccounts', label: 'Reference Accounts or Pages', type: 'text', placeholder: 'Share social accounts you like or want to emulate' },
    { key: 'deadline', label: 'Start Date / Deadline', type: 'text', placeholder: 'e.g. Next month, ASAP, Flexible' },
    { key: 'notes', label: 'Additional Notes', type: 'textarea', placeholder: 'Any upcoming campaigns, promotions, or events to plan for...' },
  ],
  'digital-marketing': [
    { key: 'marketingGoal', label: 'Primary Marketing Goal', type: 'select', options: ['Increase Sales', 'Generate Leads', 'Build Brand Awareness', 'Website Traffic', 'App Downloads', 'Customer Retention'] },
    { key: 'adPlatforms', label: 'Ad Platforms of Interest', type: 'checkbox-group', options: ['Meta Ads (Facebook/Instagram)', 'Google Ads', 'TikTok Ads', 'YouTube Ads', 'LinkedIn Ads'] },
    { key: 'targetAudience', label: 'Target Audience Description', type: 'text', placeholder: 'e.g. Women 25–45 in Dhaka interested in fashion' },
    { key: 'monthlyBudget', label: 'Monthly Ad Budget (approx.)', type: 'text', placeholder: 'e.g. ৳10,000–30,000 / month' },
    { key: 'currentChannels', label: 'Currently Active Channels', type: 'text', placeholder: 'e.g. Facebook page, Instagram, website with 5K monthly visitors' },
    { key: 'kpis', label: 'Key Performance Indicators', type: 'checkbox-group', options: ['ROAS', 'Cost Per Lead', 'Conversion Rate', 'Impressions / Reach', 'Follower Growth', 'Revenue'] },
    { key: 'notes', label: 'Additional Notes', type: 'textarea', placeholder: 'Any current pain points or specific results you want to achieve...' },
  ],
  'business-growth': [
    { key: 'websiteType', label: 'Website Type', type: 'select', options: ['Business Website', 'E-commerce', 'Portfolio', 'Web Application', 'Landing Page', 'Other'] },
    { key: 'pageCount', label: 'Approximate Number of Pages', type: 'text', placeholder: 'e.g. 5–8 pages' },
    { key: 'requiredFeatures', label: 'Required Features', type: 'checkbox-group', options: ['Online Store', 'Booking System', 'Customer Portal', 'Blog', 'Payment Processing', 'Admin Dashboard'] },
    { key: 'designPreference', label: 'Design Preferences', type: 'select', options: ['Modern & Minimal', 'Bold & Vibrant', 'Elegant & Luxurious', 'Playful & Fun', 'Corporate & Professional', 'Other'] },
    { key: 'businessStage', label: 'Current Business Stage', type: 'select', options: ['Idea / Pre-launch', 'Early Stage (< 1 year)', 'Growing (1–3 years)', 'Established (3+ years)', 'Scaling / Expansion'] },
    { key: 'mainChallenge', label: 'Primary Growth Challenge', type: 'select', options: ['Need stronger online presence', 'Low website conversions', 'Inefficient internal processes', 'Scaling operations', 'Brand differentiation', 'Multi-channel marketing'] },
    { key: 'servicesNeeded', label: 'Services Required', type: 'checkbox-group', options: ['Web Design / Development', 'Brand Identity', 'Digital Marketing', 'Content Strategy', 'Technical Consulting', 'Full-stack Partnership'] },
    { key: 'integrations', label: 'Required Integrations', type: 'checkbox-group', options: ['Payment Gateway', 'CRM', 'Email Marketing', 'Analytics', 'Booking Tools', 'Other'] },
    { key: 'budget', label: 'Estimated Budget Range', type: 'text', placeholder: 'e.g. ৳50,000–200,000 total, or monthly retainer' },
    { key: 'referenceWebsite', label: 'Reference Website URL', type: 'text', placeholder: 'https://example.com (a website you admire)' },
    { key: 'timeline', label: 'Desired Project Timeline', type: 'text', placeholder: 'e.g. 3 months, 6 months, Ongoing partnership' },
    { key: 'notes', label: 'Anything Else to Know', type: 'textarea', placeholder: 'Team size, tech stack, specific integrations, compliance requirements...' },
  ],
};

// Default fields if package isn't matched
const DEFAULT_SCHEMA = [
  { key: 'projectScope', label: 'Project Scope', type: 'text', placeholder: 'Describe the scope of your project' },
  { key: 'budget', label: 'Estimated Budget', type: 'text', placeholder: 'Your approximate budget' },
  { key: 'deadline', label: 'Expected Deadline', type: 'text', placeholder: 'When do you need this completed?' },
  { key: 'notes', label: 'Additional Notes', type: 'textarea', placeholder: 'Any other details...' },
];

function CheckboxGroup({ options, selected, onChange }) {
  const toggle = (opt) => {
    const next = selected.includes(opt)
      ? selected.filter((s) => s !== opt)
      : [...selected, opt];
    onChange(next);
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const checked = selected.includes(opt);
        return (
          <label
            key={opt}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-all focus-within:ring-2 focus-within:ring-orange-500/30 ${
              checked
                ? 'border-orange-500 bg-orange-50 text-orange-700'
                : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-800'
            }`}
          >
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggle(opt)}
              className="sr-only"
            />
            {opt}
          </label>
        );
      })}
    </div>
  );
}

function FieldRenderer({ field, value, onChange }) {
  if (field.type === 'textarea') {
    return (
      <textarea
        rows={3}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={field.placeholder}
        className={`${inputCls} resize-none py-3`}
      />
    );
  }
  if (field.type === 'select') {
    return (
      <select
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      >
        <option value="">Select an option</option>
        {field.options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    );
  }
  if (field.type === 'checkbox-group') {
    return (
      <CheckboxGroup
        options={field.options}
        selected={value || []}
        onChange={onChange}
      />
    );
  }
  // Default: text
  return (
    <input
      type="text"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={field.placeholder}
      className={inputCls}
    />
  );
}

export default function ServiceCustomizationForm({ pkg, submittedInfo, inquiryReference, onSkip, onSuccess }) {
  const schema = CUSTOMIZATION_SCHEMAS[pkg.id] || DEFAULT_SCHEMA;
  const [fields, setFields] = useState({});
  const [status, setStatus] = useState({ loading: false, error: '' });

  const setField = (key) => (val) => setFields((p) => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!WEB3FORMS_KEY) {
      setStatus({ loading: false, error: 'Form service not configured.' });
      return;
    }

    setStatus({ loading: true, error: '' });

    // Stringify customization fields
    const customSummary = schema
      .map((f) => {
        const val = fields[f.key];
        if (!val || (Array.isArray(val) && val.length === 0)) return null;
        const valStr = Array.isArray(val) ? val.join(', ') : val;
        return `${f.label}: ${valStr}`;
      })
      .filter(Boolean)
      .join('\n');

    const payload = {
      access_key: WEB3FORMS_KEY,
      subject: `Project Customization — ${pkg.title} from ${submittedInfo?.name || 'Client'}`,
      from_name: 'Website Project Customization',
      'Package': pkg.title,
      'Client Name': submittedInfo?.name || 'Unknown',
      'Client Email': submittedInfo?.email || '(not provided)',
      'Client Phone': submittedInfo?.phone || '(not provided)',
      'Client Company': submittedInfo?.company || '(not provided)',
      'Original Inquiry Message': submittedInfo?.message || '(not provided)',
      'Inquiry Reference': inquiryReference || '(not provided)',
      'Customization Details': customSummary || '(No specific fields filled)',
      ...(submittedInfo?.email ? { email: submittedInfo.email } : {}),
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
        onSuccess();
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
      <div className="mb-2">
        <span className="text-xs font-mono font-semibold uppercase tracking-widest text-orange-600">
          Step 3 of 3 — Optional
        </span>
        <h2 className="mt-1 text-xl font-extrabold tracking-tight text-zinc-950 sm:text-2xl">
          Customize Your Project
        </h2>
        <p className="mt-1.5 text-sm text-zinc-500 leading-relaxed">
          Tell us a little more about your preferences so we can create a solution that perfectly fits your business needs.
        </p>
      </div>

      <p className="mb-6 mt-4 rounded-xl border border-orange-100 bg-orange-50/60 px-4 py-3 text-xs text-zinc-600">
        Your basic inquiry has been received. Customization is optional.
      </p>

      {/* Error */}
      {status.error && (
        <div className="mb-5 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{status.error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {schema.map((field) => (
          <div key={field.key}>
            <label className={labelCls}>{field.label}</label>
            <FieldRenderer
              field={field}
              value={fields[field.key]}
              onChange={setField(field.key)}
            />
          </div>
        ))}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-zinc-100 pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-7 py-3 text-sm font-semibold text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50"
          >
            Skip
          </button>
          <button
            type="submit"
            disabled={status.loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-7 py-3 text-sm font-semibold text-white transition-all hover:bg-orange-500 hover:shadow-lg hover:shadow-orange-500/25 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {status.loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {status.loading ? 'Sending...' : 'Send Customization'}
          </button>
        </div>
      </form>
    </div>
  );
}
