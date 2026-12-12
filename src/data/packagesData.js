
/* =========================================
   Monthly Pricing Plans
   Values order: [Launch, Growth, Performance, Partnership]
   true = included, false = not included, string = display text
========================================= */

export const monthlyTiers = [
  {
    id: 'launch',
    name: 'Launch',
    tagline: 'Kickstart Your Online Presence.',
    price: 12000,
    currency: 'BDT',
    period: 'month',
    featured: false,
    highlights: [
      '7 static designs, 3 dynamic content',
      '2 social media platforms',
      'Basic content calendar & community moderation',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    tagline: 'Grow Engagement & Reach.',
    price: 25000,
    currency: 'BDT',
    period: 'month',
    featured: true,
    highlights: [
      '14 static designs, 4 video edits, 2 stories',
      'Up to 3 platforms',
      'Managed Meta Ads & monthly content planning',
    ],
  },
  {
    id: 'performance',
    name: 'Performance',
    tagline: 'Maximize Leads & Conversions.',
    price: null,
    priceLabel: 'Get a Quote',
    currency: 'BDT',
    period: 'month',
    featured: false,
    highlights: [
      '16 static designs, 8 video edits, 12 stories',
      'All major channels',
      'Advanced campaigns, SEO & detailed reporting',
    ],
  },
  {
    id: 'partnership',
    name: 'Partnership',
    tagline: 'Scale with Strategic Partnership.',
    price: null,
    priceLabel: 'Request a Proposal',
    currency: 'BDT',
    period: 'month',
    featured: false,
    highlights: [
      '20 static designs, 12 video edits, 16 stories',
      'Agreed channels',
      'Priority support & brand development',
    ],
  },
];


/* =========================================
   Feature Comparison
========================================= */

export const featureGroups = [
  {
    label: 'Content & Creative',
    rows: [
      { label: 'Static designs', values: ['6', '8', '12', '15'] },
      { label: 'Carousel posts', values: [false, '2', '4', '5'] },
      { label: 'Story designs', values: ['2', '4', '6', '10'] },
      { label: 'Dynamic', values: ['2', '4', '6', '10'] },
      {
        label: 'Caption & copywriting',
        values: ['Basic', true, 'Campaign + SEO', 'Campaign + SEO'],
      },
    ],
  },

  {
    label: 'Social Media Management',
    rows: [
      {
        label: 'Platform management',
        values: ['2', 'Up to 2', 'Agreed channels', 'All major channels'],
      },
      {
        label: 'Content calendar',
        values: ['Basic', 'Monthly', 'Campaign-led', 'Integrated'],
      },
      {
        label: 'Scheduling & publishing',
        values: [false, true, true, true],
      },
      {
        label: 'Community management',
        values: [false, 'Basic', 'Regular', 'Priority'],
      },
    ],
  },

  {
    label: 'PAID ADVERTISING',
    rows: [
      { label: 'Meta Ads', values: [false, 'Managed', 'Advanced', 'Priority'] },
      { label: 'Google Ads', values: [false, false, true, true] },
      { label: 'TikTok Ads', values: [false, false, true, true] },
      {
        label: 'Campaign optimization',
        values: [false, 'Managed', 'Advanced', 'Priority'],
      },
    ],
  },

  {
    label: 'SEO & DIGITAL GROWTH',
    rows: [
      { label: 'SEO', values: [false, 'Basic', 'Managed', 'Priority'] },
      { label: 'Keyword research', values: [false, false, true, true] },
      {
        label: 'Website / landing page review',
        values: [false, 'Managed', 'Advanced', 'Priority'],
      },
      {
        label: 'Conversion tracking',
        values: [false, 'Managed', 'Advanced', 'Priority'],
      },
    ],
  },

  {
    label: 'BRAND & STRATEGY',
    rows: [
      {
        label: 'Brand support',
        values: [
          false,
          'Creative direction',
          'Campaign branding',
          'Brand development',
        ],
      },
      {
        label: 'Strategy & planning',
        values: ['Basic', 'Monthly', 'Advanced', 'Integrated'],
      },
      {
        label: 'Audience research',
        values: ['Basic', 'Regular', 'Advanced', 'Integrated'],
      },
    ],
  },

  {
    label: 'ANALYTICS & SUPPORT',
    rows: [
      {
        label: 'Analytics & reporting',
        values: [false, 'Monthly', 'Advanced', 'Integrated'],
      },
      {
        label: 'Strategy review',
        values: [
          'Monthly',
          'Monthly',
          'Monthly + quarterly planning',
          'Monthly + quarterly planning',
        ],
      },
      {
        label: 'Account coordination',
        values: ['Shared', 'Shared', 'Assigned coordination', 'Dedicated'],
      },
    ],
  },

  {
    label: '',
    rows: [
      {
        label: '',
        values: [
          'Get a Quote',
          'Get a Quote',
          'Get a Quote',
          'Request a Proposal',
        ],
      },
    ],
  },
];


/* =========================================
   CTA Links
========================================= */

export const planLinks = {
  'Get a Quote': '/contact',
  'Request a Proposal': '/contact',
};


/* =========================================
   One-Time Project Packages
========================================= */

export const projectPackages = [
  {
    id: 'content-creation',
    title: 'Content Creation',
    description: 'Content planning and production support.',
    features: [
      'Editorial calendar & content roadmap',
      'Visual asset production for social & web',
      'Copywriting & storytelling frameworks',
      'Multi-format asset delivery',
    ],
  },
  {
    id: 'digital-marketing',
    title: 'Digital Marketing',
    description: 'Support for digital channels and campaigns.',
    features: [
      'Audience research & campaign setup',
      'Cross-channel advertising coordination',
      'Conversion tracking & funnel analytics',
      'Monthly optimization & performance reviews',
    ],
  },
  {
    id: 'brand-development',
    title: 'Brand Development',
    description: 'A foundation for a consistent brand presence.',
    features: [
      'Visual identity & design principles',
      'Logo suite, color palettes & typography',
      'Digital brand guidelines documentation',
      'Core stationery & collateral mockups',
    ],
  },
  {
    id: 'business-growth',
    title: 'Business Growth',
    description: 'A conversation about connected creative and digital needs.',
    features: [
      'Comprehensive digital touchpoint audit',
      'Web application & platform roadmapping',
      'Ongoing technical & creative advisory',
      'Custom SLA & dedicated project cadence',
    ],
  },
];


/* =========================================
   Pricing Notes
========================================= */

export const pricingNote =
  'Pricing is billed monthly. Performance and Partnership packages are custom-quoted.';


/* =========================================
   Advertising Spend Note
========================================= */

export const adSpendNote =
  'Advertising spend is separate from the monthly service fee.';
