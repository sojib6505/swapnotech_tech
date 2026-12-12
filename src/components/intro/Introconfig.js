// =============================================================================
// ALL Swapno Tech text + assets for the intro live here. Edit freely.
// The animation code never contains copy; it only reads this file.
// =============================================================================

// Media from the supplied reference (same URLs as the reference HTML).
// For production, download these into /public/intro/ and point the paths there:
// hot-linking a third-party CDN is slower and can break if the CDN changes.
const BASE = 'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P';

export const ASSETS = {
  toScene2: `${BASE}/fc3ded42-e845-41f3-a830-5cab512d79cd.mp4`, // travel clip 1 (portal preview + travel transition)
  toScene3: `${BASE}/b30f64d9-1637-477a-83df-d0fc6461a422.mp4`, // travel clip 2 (portal preview + travel transition)
  preloader: `${BASE}/5fc5651c-3b5d-4171-b507-87f7e635d1b4.mp4`, // the ~3s opening sequence
  portalStill: `${BASE}/d6fb8b6b-c15e-4aaa-9cf7-45bbb5e33372.jpg`, // still shown in the last portal
  logo: '/images/logo.png', // Swapno Tech logo already in your project
};

export const INTRO = {
  brand: 'Swapno Tech',
  // Optional CSS filter for the floating logo, e.g. 'brightness(0) invert(1)' makes a
  // dark logo white (the reference logo is white). Leave '' to show the logo as-is.
  logoFilter: '',

  // Full-screen background (replaces the black/video background). Point `src` at the
  // hero image used by the website hero. `position` is a CSS object-position value.
  heroImage: { src: '/images/hero-human.png', position: 'center' },

  // The intro plays by itself: after each scene's text has appeared it waits `dwell` ms,
  // travels to the next scene, and after the last scene it opens the website.

  // Left-hand chapter list (progress indicator, not links). Set false to hide it.
  showChapterList: true,
  // The three scene names below must appear in this list.
  list: ['Studio', 'Grow', 'Build', 'Dream', 'Design', 'Launch', 'Support', 'Scale'],

  start: 'dream',
  scenes: {
    dream: {
      name: 'Dream',
      dwell: 2000,
      next: 'Build',
      number: '[02]',
      nextKey: 'build',
      portal: ASSETS.toScene2,
      facts: [
        ['Meaning:', 'Swapno is the Bengali word for dream.'],
        ['Idea:', 'Every business starts as a vision worth building.'],
        ['Approach:', 'We turn big ideas into clear, practical digital plans.'],
        ['Promise:', 'Ambitious thinking, delivered with care.'],
      ],
    },
    build: {
      name: 'Build',
      next: 'Website',
      number: '[03]',
      nextKey: null, // last scene: once the big title has appeared, the website opens automatically
      ariaLabel: 'Enter the Swapno Tech website',
      portal: ASSETS.toScene3,
      facts: [
        ['Websites:', 'Fast, modern, responsive websites made to convert.'],
        ['Branding:', 'Visual identities and creative assets that feel unmistakably yours.'],
        ['Software:', 'Custom web apps and automation built on reliable technology.'],
        ['Quality:', 'Clean code and thoughtful design, with no shortcuts.'],
      ],
    },
  },
};