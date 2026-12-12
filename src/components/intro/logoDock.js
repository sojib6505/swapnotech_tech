// Locates the REAL navbar logo at runtime without touching Navbar.jsx.
// Heuristic: visible <img> elements whose src contains "logo" (the site logo is /images/logo.png) that are
//   - inside a position:fixed ancestor (the navbar: on mobile it now sits at the BOTTOM of the screen), or
//   - in the top part of the viewport (desktop / older layout).
// The Footer logo is neither fixed nor near the top at scroll 0, so it is ignored.
// If your navbar needs a different target, change this one constant.
export const NAV_LOGO_SELECTOR = 'img[src*="logo"]';

function hasFixedAncestor(el) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
    if (window.getComputedStyle(p).position === 'fixed') return true;
  }
  return false;
}

export function findNavLogoRect() {
  const candidates = Array.from(document.querySelectorAll(NAV_LOGO_SELECTOR)).filter(
    (el) => !el.closest('.swp-intro')
  );
  let best = null;
  let bestFixed = false;
  for (const el of candidates) {
    const r = el.getBoundingClientRect();
    if (r.width < 6 || r.height < 6) continue;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) < 0.05) continue;
    if (r.right <= 0 || r.left >= window.innerWidth || r.bottom <= 0 || r.top >= window.innerHeight) continue;
    const fixed = hasFixedAncestor(el);
    if (!fixed && r.top > window.innerHeight * 0.35) continue;
    if (!best || (fixed && !bestFixed) || (fixed === bestFixed && r.top < best.top)) { best = r; bestFixed = fixed; }
  }
  return best;
}