// DEMO DATA for the Products pages. Every collection has the same shape a MongoDB document would have
// (id/slug/order/isActive), so swapping this file for API calls (see services/productsService.js) needs no UI change.
export const DEMO_DATA = true; // pages show a small "demo content" tag while true
export const CURRENCY = { code: 'BDT', symbol: '৳' };

export const PRODUCT_CATALOG = [
  { id: 'hosting', slug: 'hosting', name: 'Hosting', path: '/products/hosting', icon: 'server', order: 1, isActive: true,
    tagline: 'Fast, secure hosting for your business website.', points: ['Free SSL on every plan', 'Daily backups', 'Local support'] },
  { id: 'landing-page', slug: 'landing-page', name: 'Landing Page', path: '/products/landing-page', icon: 'layout', order: 2, isActive: true,
    tagline: 'Ready-made landing pages designed to turn visitors into customers.', points: ['Mobile-first design', 'Your branding', 'Launch in days'] },
  { id: 'swapno-ai', slug: 'swapno-ai', name: 'SwapnoAI', path: '/products/swapno-ai', icon: 'spark', order: 3, isActive: true,
    tagline: 'AI replies and order capture for WhatsApp, Messenger and your website.', points: ['Bangla + English', 'Works around the clock', 'Hands over to your team'] },
];

/* ------------------------------ HOSTING ------------------------------ */
// Source: https://techogram.com/hosting/ (the hosting we resell). Prices are USD as listed there; edit them here to add your margin.
export const HOSTING_CURRENCY = { code: 'USD', symbol: '$' };
export const HOSTING_TRIAL = { trialDays: 15, guaranteeDays: 30 };
export const HOSTING_REAL_DATA = true; // hosting page no longer shows the "demo content" tag

const R = (storage, bandwidth, websites, mailboxes, mysql, ftp) => ({ storage, bandwidth, cpu: '4 Core', ram: '6 GB', websites, mailboxes, mysql, ftp });
const hl = (r) => [`${r.storage} webspace`, `${r.bandwidth} monthly bandwidth`, `${r.websites} website${r.websites === '1' ? '' : 's'}`, `${r.mailboxes} mailboxes`, `${r.mysql} MySQL databases`, `${r.ftp} FTP account${r.ftp === '1' ? '' : 's'}`, `${r.cpu} CPU, ${r.ram} RAM`];

export const HOSTING_PLANS = [
  { id: 'starter', name: 'Starter', order: 1, isActive: true, featured: false, tagline: 'Host one website, an application and manage emails.',
    price: { amount: 99.99, period: 'year' }, resources: R('5 GB NVMe SSD', '100 GB', '1', '3', '3', '1') },
  { id: 'professional', name: 'Professional', order: 2, isActive: true, featured: true, tagline: 'Host multiple websites, run applications, manage emails.',
    price: { amount: 149.99, period: 'year' }, resources: R('10 GB NVMe SSD', '500 GB', '3', '10', '10', '5') },
  { id: 'enterprise', name: 'Enterprise', order: 3, isActive: true, featured: false, tagline: 'Host numerous websites, run applications, manage emails.',
    price: { amount: 489.99, period: 'lifetime' }, resources: R('30 GB NVMe SSD', '1 TB', '10', '20', '20', '10') },
].map((p) => ({ ...p, highlights: hl(p.resources) }));

export const HOSTING_COMPARISON = [
  ['NVMe SSD webspace', 'storage'], ['Monthly bandwidth', 'bandwidth'], ['CPU', 'cpu'], ['RAM', 'ram'],
  ['Websites', 'websites'], ['Mailboxes', 'mailboxes'], ['MySQL databases', 'mysql'], ['FTP accounts', 'ftp'],
].map(([label, key]) => ({ label, values: HOSTING_PLANS.map((p) => p.resources[key]) }));

// Included in every plan
export const HOSTING_INCLUDED = [
  'Free daily backups', 'Free SSL certificate (Let\u2019s Encrypt)', 'HestiaCP control panel', 'User-selectable PHP versions',
  'One-click WordPress install', '10+ one-click apps', 'Cron jobs allowed', 'Free one-click migration',
  'Automatic malware scans', 'Limited DDoS protection', 'Ecommerce optimised', '24/7 technical support',
  '99.9% uptime guarantee', '30-day money-back guarantee',
];

export const HOSTING_OFFERINGS = [
  { id: 'shared', name: 'Shared Hosting', icon: 'server', text: 'Plans for every kind of website owner, from a first site to a growing business.',
    points: ['Fast loading speeds', '24/7 expert customer support', 'Scalable plans for growing businesses', 'Robust security features included'] },
  { id: 'wordpress', name: 'WordPress Hosting', icon: 'layout', text: 'Hosting tuned for WordPress, ready in a few clicks.',
    points: ['One-click WordPress installation', 'Optimised for performance and speed', 'Automatic WordPress core updates', 'Pre-installed themes and plugins'] },
  { id: 'ecommerce', name: 'Ecommerce Hosting', icon: 'cart', text: 'Reliable hosting for online stores of every size.',
    points: ['Secure payment processing integration', 'High uptime for online stores', 'Easy-to-use website builder tools', 'Advanced analytics for sales tracking'] },
  { id: 'email', name: 'Email Hosting', icon: 'mail', text: 'Professional email on your own domain.',
    points: ['Custom domain email addresses', 'Advanced spam filtering and protection', 'Easy-to-use webmail interface', 'Large storage space for emails'] },
  { id: 'domain', name: 'Domain Name', icon: 'globe', badge: 'Up to 30% off', text: 'Register or transfer the domain for your website.',
    points: ['Wide selection of domain extensions', 'Easy domain transfer process', 'DNS management tools for customisation'] },
];

export const HOSTING_STEPS = [
  { title: 'Choose a package', text: 'Pick the hosting package that fits your needs and budget.' },
  { title: 'Create your account', text: 'Set up your account in a few minutes to unlock your hosting.' },
  { title: 'Launch your hosting', text: 'Get your website live with easy tools and expert support.' },
];

export const HOSTING_FEATURES = [
  { icon: 'shield', title: 'Secure environment', text: 'Robust protection keeps your data safe and private, with free SSL and automatic malware scans.' },
  { icon: 'bolt', title: '99.9% uptime guarantee', text: 'Reliable servers keep downtime to a minimum so your website stays available.' },
  { icon: 'lifebuoy', title: '24/7 premium support', text: 'Fast, expert help at any hour via live chat, email or ticket.' },
  { icon: 'server', title: 'HestiaCP control panel', text: 'A lightweight, user-friendly panel to manage domains, email, databases and files.' },
  { icon: 'move', title: 'Free one-click migration', text: 'We move your existing website over so you can switch without stress.' },
  { icon: 'backup', title: 'Daily backups', text: 'Automated backups keep your data safe, with restoration help from support.' },
];

export const HOSTING_FAQ = [
  { q: 'What type of hosting do you provide?', a: 'Shared hosting with the HestiaCP control panel, powered by a 4-core CPU and 6 GB of RAM for solid performance.' },
  { q: 'What is the uptime guarantee?', a: 'We guarantee 99.9% uptime so your website stays accessible with minimal downtime.' },
  { q: 'Do you provide a free SSL certificate?', a: 'Yes. Every plan includes a free Let\u2019s Encrypt SSL certificate for secure browsing.' },
  { q: 'Can I host multiple websites on my plan?', a: 'Yes, depending on the package: Starter includes 1 website, Professional 3 and Enterprise 10. Check the plan details for limits.' },
  { q: 'Which control panel do you use?', a: 'HestiaCP, a user-friendly and lightweight panel for managing your hosting account.' },
  { q: 'Do you offer backups?', a: 'Yes, automated backups run on a schedule to keep your data safe. Contact support to request a restoration.' },
  { q: 'Which payment methods do you accept?', a: 'bKash, Nagad, Rocket and bank transfers.' },
  { q: 'Is there a refund policy?', a: 'Yes. There is a 30-day money-back guarantee if you are not satisfied with the service.' },
  { q: 'Do you support WordPress and other CMS platforms?', a: 'Yes. WordPress installs in one click, and popular CMS platforms such as Joomla and Drupal are supported.' },
  { q: 'How can I contact support?', a: 'Reach our team by live chat, email or the ticket system for any hosting-related question.' },
];

/* --------------------------- LANDING PAGES --------------------------- */
export const LANDING_CATEGORIES = ['All', 'Business', 'Agency', 'E-commerce', 'Portfolio', 'Startup'];
export const LANDING_TEMPLATES = [
  { id: 'aurora', name: 'Aurora', category: 'Startup', price: 3999, layout: 'split', palette: ['#18181B', '#F97316', '#FFF7ED'], tags: ['SaaS', 'Dark'] },
  { id: 'harbor', name: 'Harbor', category: 'Business', price: 3499, layout: 'center', palette: ['#FFFFFF', '#EA580C', '#FFF7ED'], tags: ['Services', 'Light'] },
  { id: 'studio-k', name: 'Studio K', category: 'Agency', price: 4499, layout: 'cards', palette: ['#FFF7ED', '#18181B', '#F97316'], tags: ['Creative', 'Bold'] },
  { id: 'kart', name: 'Kart', category: 'E-commerce', price: 4999, layout: 'cards', palette: ['#FFFFFF', '#F97316', '#18181B'], tags: ['Store', 'Offers'] },
  { id: 'folio', name: 'Folio', category: 'Portfolio', price: 2999, layout: 'split', palette: ['#FAFAF9', '#18181B', '#EA580C'], tags: ['Personal', 'Minimal'] },
  { id: 'launchpad', name: 'Launchpad', category: 'Startup', price: 3999, layout: 'center', palette: ['#0B0B0D', '#FB923C', '#27272A'], tags: ['Waitlist', 'Dark'] },
  { id: 'nest', name: 'Nest', category: 'Business', price: 3499, layout: 'split', palette: ['#FFFCF9', '#C2410C', '#FED7AA'], tags: ['Local business'] },
  { id: 'pixel', name: 'Pixel', category: 'Agency', price: 4499, layout: 'center', palette: ['#18181B', '#FDBA74', '#3F3F46'], tags: ['Studio', 'Dark'] },
].map((t, i) => ({ ...t, order: i + 1, isActive: true }));
export const LANDING_PACKAGES = [
  { id: 'basic', name: 'Basic', featured: false, price: 3999, tagline: 'One template, your content',
    highlights: ['1 landing page', 'Your logo and colors', 'Mobile responsive', 'Contact form', '3 days delivery'] },
  { id: 'standard', name: 'Standard', featured: true, price: 6999, tagline: 'Customised to your brand',
    highlights: ['1 landing page', 'Custom sections and layout', 'Contact + WhatsApp button', 'Basic SEO setup', 'Analytics ready', '5 days delivery'] },
  { id: 'premium', name: 'Premium', featured: false, price: 11999, tagline: 'Built for a campaign',
    highlights: ['Up to 3 pages', 'Custom design and animation', 'Lead form + integrations', 'Speed optimisation', 'Priority revisions'] },
];
export const LANDING_PROCESS = [
  { title: 'Pick a style', text: 'Choose a template or tell us what you have in mind.' },
  { title: 'Share your content', text: 'Send your logo, text and images, or let us help write them.' },
  { title: 'We build and refine', text: 'You review a live preview and we adjust until it is right.' },
  { title: 'Launch', text: 'We publish it on your domain or on our hosting.' },
];
export const LANDING_FAQ = [
  { q: 'Can I change the template colors and text?', a: 'Yes. Every template is adapted to your brand colors, logo and copy.' },
  { q: 'Will it work on mobile?', a: 'All pages are designed mobile-first and tested on common screen sizes.' },
  { q: 'Can you host the page for me?', a: 'Yes, you can pair any landing page with one of our hosting plans.' },
  { q: 'How do I receive leads?', a: 'Form submissions can go to your email or WhatsApp, and later to a database.' },
];

/* ------------------------------ SWAPNOAI ----------------------------- */
export const SWAPNOAI_FEATURES = [
  { icon: 'chat', title: 'Instant replies', text: 'Answers customer questions on WhatsApp, Messenger and your website, day and night.' },
  { icon: 'globe', title: 'Bangla and English', text: 'Understands Bangla, English and Banglish messages.' },
  { icon: 'cart', title: 'Order capture', text: 'Collects name, phone, address and product details into a clean order list.' },
  { icon: 'book', title: 'Learns your business', text: 'Trained on your products, prices and policies so answers stay accurate.' },
  { icon: 'handoff', title: 'Human handover', text: 'Passes the chat to your team when a person is needed.' },
  { icon: 'chart', title: 'Simple reports', text: 'See what customers ask most and how many chats were handled.' },
];
export const SWAPNOAI_STEPS = [
  { title: 'Tell us about your business', text: 'Share your products, prices and common questions.' },
  { title: 'We set up SwapnoAI', text: 'We connect your channels and train the assistant.' },
  { title: 'Test it with your team', text: 'Try real conversations and adjust the tone and answers.' },
  { title: 'Go live', text: 'Customers get instant answers while your team focuses on growth.' },
];
export const SWAPNOAI_PLANS = [
  { id: 'starter', name: 'Starter', featured: false, price: 1499, tagline: 'One channel to begin', highlights: ['1 channel', 'Up to 1,000 chats / month', 'FAQ answers', 'Email support'] },
  { id: 'growth', name: 'Growth', featured: true, price: 3499, tagline: 'For busy pages and shops', highlights: ['2 channels', 'Up to 5,000 chats / month', 'Order capture', 'Human handover', 'Priority support'] },
  { id: 'scale', name: 'Scale', featured: false, price: 6999, tagline: 'For high-volume businesses', highlights: ['All channels', 'Up to 20,000 chats / month', 'Custom workflows', 'Reports and exports', 'Dedicated support'] },
];
export const SWAPNOAI_CHAT = [
  { from: 'customer', text: 'আপনাদের ডেলিভারি চার্জ কত?' },
  { from: 'ai', text: 'ঢাকার ভিতরে ৬০ টাকা, ঢাকার বাইরে ১২০ টাকা। আপনি কোন এলাকায় অর্ডার করতে চান?' },
  { from: 'customer', text: 'Gazipur. Black hoodie M size ache?' },
  { from: 'ai', text: 'জি, M সাইজ স্টকে আছে। আপনার নাম আর ফোন নম্বর দিলে আমি অর্ডারটা নিয়ে নিচ্ছি।' },
];
export const SWAPNOAI_FAQ = [
  { q: 'Which channels are supported?', a: 'WhatsApp, Facebook Messenger and website chat. The exact channels are agreed when you start.' },
  { q: 'What if the AI does not know the answer?', a: 'It says so politely and hands the conversation to your team.' },
  { q: 'Can I change the answers later?', a: 'Yes. Products, prices and policies can be updated whenever your business changes.' },
  { q: 'Is my customer data safe?', a: 'We only use your data to run your assistant. Details are covered when you speak with our team.' },
];

/* --------------------------- INQUIRY FORMS --------------------------- */
// Field schema = what the form renders. Add/remove fields here (later: load from the database).
const baseFields = [
  { name: 'name', label: 'Full name', type: 'text', required: true, autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', required: true, autoComplete: 'email' },
  { name: 'phone', label: 'Phone / WhatsApp', type: 'tel', autoComplete: 'tel' },
];
export const FORM_SCHEMAS = {
  hosting: {
    title: 'Ask about hosting', subtitle: 'Tell us what you need and we will reply with the right plan. Every plan has a 15-day free trial and a 30-day money-back guarantee.', submitLabel: 'Send hosting inquiry',
    fields: [...baseFields,
      { name: 'plan', label: 'Plan', type: 'select', required: true, options: HOSTING_PLANS.map((p) => ({ value: p.id, label: p.name })) },
      { name: 'service', label: 'What do you need?', type: 'select', options: HOSTING_OFFERINGS.map((o) => ({ value: o.id, label: o.name })) },
      { name: 'domain', label: 'Domain name (optional)', type: 'text' },
      { name: 'message', label: 'Anything else we should know?', type: 'textarea' }],
  },
  'landing-page': {
    title: 'Order a landing page', subtitle: 'Choose a package and a style. We will confirm the details with you.', submitLabel: 'Send landing page inquiry',
    fields: [...baseFields,
      { name: 'plan', label: 'Package', type: 'select', required: true, options: LANDING_PACKAGES.map((p) => ({ value: p.id, label: p.name })) },
      { name: 'template', label: 'Preferred template', type: 'select', options: [{ value: '', label: 'Not sure yet' }, ...LANDING_TEMPLATES.map((t) => ({ value: t.id, label: t.name }))] },
      { name: 'message', label: 'Tell us about your business', type: 'textarea', required: true }],
  },
  'swapno-ai': {
    title: 'Talk to us about SwapnoAI', subtitle: 'We will get back to you to understand your business and set up a demo.', submitLabel: 'Send SwapnoAI inquiry',
    fields: [...baseFields,
      { name: 'plan', label: 'Plan', type: 'select', required: true, options: SWAPNOAI_PLANS.map((p) => ({ value: p.id, label: p.name })) },
      { name: 'channel', label: 'Main channel', type: 'select', options: [{ value: 'whatsapp', label: 'WhatsApp' }, { value: 'messenger', label: 'Messenger' }, { value: 'website', label: 'Website chat' }] },
      { name: 'message', label: 'What would you like SwapnoAI to do for you?', type: 'textarea' }],
  },
};