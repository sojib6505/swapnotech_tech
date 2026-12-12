// Show the intro once per browser session. No backend, no cookies.
const KEY = 'swapno-tech:intro-seen';

export function shouldShowIntro() {
  try {
    // QA helper: open any URL with ?intro=1 to force a replay.
    if (new URLSearchParams(window.location.search).get('intro') === '1') return true;
    // Visitors who ask for reduced motion go straight to the website.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return sessionStorage.getItem(KEY) !== '1';
  } catch {
    return true;
  }
}

export function markIntroSeen() {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* ignore */
  }
}