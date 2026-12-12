import React, { useState, useEffect, useRef, useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { ArrowUpRight, ChevronDown, User } from "lucide-react";
import { companyData } from "../../data/companyData";
import logo from "../../../public/images/logo.png";
import { NAV_CONFIG, getServiceMenuItems } from "../../data/NavConfig";

const INTRO_KEY = "brand-intro-played";

// Ei session e animation age cholse kina check kore (storage block thakle o crash korbe na)
function shouldPlayIntro() {
  try {
    return window.sessionStorage.getItem(INTRO_KEY) !== "1";
  } catch (e) {
    return true;
  }
}

// Hover e ja message dekhabe. Message bodlate ba notun link er jonno ekhane edit korun.
// Link er path ba label e keyword mile gele message ashbe, na mile kichu dekhabe na (jemon Home)
const NAV_HINTS = [
  { match: "service", text: "Design, tech & marketing under one roof" },
  // { match: "product", text: "Hosting, landing pages & SwapnoAI" },
  { match: "package", text: "Monthly plans & one-time projects" },
  { match: "work", text: "A look at what we've built" },
  { match: "portfolio", text: "A look at what we've built" },
  { match: "about", text: "Meet the team behind the work" },
  { match: "contact", text: "Tell us what you\u2019re planning" },
];

function getNavHint(link) {
  const key = `${link.path} ${link.label}`.toLowerCase();
  const found = NAV_HINTS.find((h) => key.includes(h.match));
  return found ? found.text : null;
}

const keyOf = (l) => `${l.path} ${l.label}`;
const isServicesLink = (l) => /service/i.test(keyOf(l));
const isProductsLink = (l) => /product/i.test(keyOf(l));

// Small inline icons (no extra icon-library dependency)
const PRODUCT_ICONS = {
  server: "M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01",
  layout: "M4 5h16v14H4zM4 10h16M10 10v9",
  globe:
    "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9S14.5 18.5 12 21c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3z",
};
// function ProductIcon({ name }) {
//   return (
//     <svg
//       viewBox="0 0 24 24"
//       width="18"
//       height="18"
//       fill="none"
//       stroke="currentColor"
//       strokeWidth="1.8"
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       aria-hidden="true"
//     >
//       <path d={PRODUCT_ICONS[name] || PRODUCT_ICONS.globe} />
//     </svg>
//   );
// }

// Mobile icon bar glyphs (one per nav item)
const GLYPHS = {
  home: "M3 11.5L12 4l9 7.5M5.5 10v9.5h13V10M10 19.5v-5h4v5",
  services: "M4 8h16v11H4zM9 8V6a1 1 0 011-1h4a1 1 0 011 1v2M4 13h16",
  products: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9",
  packages: "M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  blog: "M5 4.5A1.5 1.5 0 016.5 3H19v16H6.5A1.5 1.5 0 005 20.5zM5 20.5V4.5M9 7.5h6M9 11h6",
  portfolio: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  contact: "M4 6h16v12H4zM4 7l8 6 8-6",
about: "M16 11c1.66 0 3-1.34 3-3s-1.34-3-3-3M8 11a3 3 0 100-6 3 3 0 000 6zM2 20v-1a6 6 0 0112 0v1M16 14a5 5 0 015 5v1",
  other: "M12 8a4 4 0 100 8 4 4 0 000-8z",
};
function glyphKind(link) {
  if (link.path === "/") return "home";
  const k = keyOf(link).toLowerCase();
  if (k.includes("service")) return "services";
  if (k.includes("product")) return "products";
  if (k.includes("package")) return "packages";
  if (k.includes("blog")) return "blog";
  if (k.includes("portfolio") || k.includes("work")) return "portfolio";
  if (k.includes("contact")) return "contact";
  if (k.includes("about")) return "about";
  return "other";
}
function Glyph({ kind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={GLYPHS[kind] || GLYPHS.other} />
    </svg>
  );
}

// function ProductLink({ p, index, open }) {
//   const inner = (
//     <>
//       <span className="nav-ico">
//         <ProductIcon name={p.icon} />
//       </span>
//       <span className="nav-prod-text">
//         <span className="nav-prod-name">
//           {p.label}
//           {p.external && <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />}
//         </span>
//         <span className="nav-prod-desc">{p.desc}</span>
//       </span>
//     </>
//   );
//   const style = { "--i": index };
//   if (p.external) {
//     return (
//       <a
//         href={p.href}
//         target="_blank"
//         rel="noopener noreferrer"
//         role="menuitem"
//         tabIndex={open ? 0 : -1}
//         className="nav-item nav-prod"
//         style={style}
//       >
//         {inner}
//       </a>
//     );
//   }
//   return (
//     <NavLink
//       to={p.to}
//       role="menuitem"
//       tabIndex={open ? 0 : -1}
//       className="nav-item nav-prod"
//       style={style}
//     >
//       {inner}
//     </NavLink>
//   );
// }

/* ---------------- Desktop: a nav link with a dropdown panel (used for Services and Products) ---------------- */
function DropMenu({ link, children }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const timer = useRef(0);
  const location = useLocation();

  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), 160);
  };

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target))
        setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="nav-dd"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) hide();
      }}
    >
      <NavLink
        to={link.path}
        className={({ isActive }) =>
          `nav-link relative transition-colors duration-200 font-medium ${isActive ? "is-active" : ""}`
        }
      >
        {link.label}
      </NavLink>
      <button
        type="button"
        className="nav-chev"
        aria-label={`Toggle ${link.label} menu`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
      >
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div
        className={`nav-panel ${open ? "is-open" : ""}`}
        role="menu"
        aria-hidden={!open}
      >
        <p className="nav-panel-label">{link.label}</p>
        {children(open)}
      </div>
    </div>
  );
}

/* ---------------- Sign-in icon ---------------- */
// function SignInButton({ className = "" }) {
//   const [note, setNote] = useState(false);
//   const t = useRef(0);
//   useEffect(() => () => clearTimeout(t.current), []);
//   const base = `nav-icon-btn ${className}`;
//   if (NAV_CONFIG.signInPath) {
//     return (
//       <NavLink
//         to={NAV_CONFIG.signInPath}
//         className={base}
//         aria-label="Sign in"
//         title="Sign in"
//       >
//         <User className="h-[18px] w-[18px]" />
//       </NavLink>
//     );
//   }
//   return (
//     <span className="relative">
//       <button
//         type="button"
//         className={base}
//         aria-label="Sign in"
//         title="Sign in"
//         onClick={() => {
//           setNote(true);
//           clearTimeout(t.current);
//           t.current = setTimeout(() => setNote(false), 2200);
//         }}
//       >
//         <User className="h-[18px] w-[18px]" />
//       </button>
//       <span className={`nav-note ${note ? "is-on" : ""}`} role="status">
//         {note ? "Sign in is coming soon" : ""}
//       </span>
//     </span>
//   );
// }

export default function Navbar() {
  // Shudhu prothom render e decide hoy; pore state bodlay na, tai re-render e animation abar cholbe na
  const [playIntro] = useState(shouldPlayIntro);
  const location = useLocation();
  // Scrolled state DOM data-attribute e thake (React state na), tai scroll e re-render hoy na
  const headerRef = useRef(null);

  const serviceItems = useMemo(() => getServiceMenuItems(), []);
  const links = useMemo(() => {
    const out = [...companyData.navLinks];
    // Add Portfolio link
    if (!out.some((l) => /portfolio/i.test(keyOf(l)))) {
      out.push({ label: "Portfolio", path: "/portfolio" });
    }
    return out;
  }, []);

  // Mobile icon bar: which icon is active (drives the sliding highlight)
  const activeIndex = links.findIndex((l) =>
    l.path === "/"
      ? location.pathname === "/"
      : location.pathname === l.path ||
        location.pathname.startsWith(`${l.path}/`),
  );

  // Scroll korle shadow ektu bere jay (nav er size ar bodlay na)
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const s = window.scrollY > 8 ? "true" : "false";
      if (el.dataset.scrolled !== s) el.dataset.scrolled = s;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Animation shuru hoyeche, ei session e r dekhabo na
  useEffect(() => {
    try {
      window.sessionStorage.setItem(INTRO_KEY, "1");
    } catch (e) {
      /* ignore */
    }
  }, []);

  return (
    <>
      {/* Nav ekhon fixed + floating, tai niche er content jeno na uthe sheta rakhar jonno ekta jayga (layout shift hobe na) */}

      <header
        ref={headerRef}
        data-scrolled="false"
        className={`nav-shell ${playIntro ? "nav-intro" : ""}`}
      >
        
<style>{`
          /* ---------- Size/spacing er values ---------- */
          .nav-shell {
            --ease: cubic-bezier(.22,.9,.3,1);
            --nav-h: 54px; --nav-w: 70rem;
            --logo: 32px; --brand: 1.15rem; --link-size: 14.5px; --link-gap: 1.5rem;
            --hint-gap: 20px; --pad-l: 16px; --pad-r: 10px; --nav-radius: 22px;
            position: fixed; top: 5px; left: 0; right: 0; z-index: 50;
            width: 100%;
            max-width: 100vw;
            overflow-x: clip;
            display: flex; justify-content: center; pointer-events: none;
          }

          @media (min-width: 768px) {
            .nav-shell { --nav-h: 58px; --logo: 34px; --brand: 1.25rem; --pad-l: 20px; --pad-r: 12px; }
          }

          @media (min-width: 1024px) {
            .nav-shell { --link-gap: 1.6rem; }
          }

          /* Flow e jayga */
          .nav-spacer {
            height: 66px;
            background: linear-gradient(90deg, #ffffff 0%, #fffcf8 55%, #fff6ec 100%);
          }

          @media (min-width: 768px) {
            .nav-spacer { height: 80px; }
          }

          .nav-stack {
            width: min(calc(100% - 1.5rem), var(--nav-w));
            display: flex;
            flex-direction: column;
            align-items: center;
          }

          /* ---------- Dark pill ---------- */
          .nav-pill {
            position: relative;
            isolation: isolate;
            pointer-events: auto;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 1.5rem;
            width: 100%;
            height: var(--nav-h);
            padding: 0 var(--pad-r) 0 var(--pad-l);
            border-radius: var(--nav-radius);
            color: #fff;
            background: linear-gradient(180deg, rgba(36,36,40,.78), rgba(12,12,14,.70));
            -webkit-backdrop-filter: blur(22px) saturate(1.7);
            backdrop-filter: blur(22px) saturate(1.7);
            border: 1px solid rgba(255,255,255,.2);
            border-top: 0;
            box-shadow: inset 0 -1px 0 rgba(255,255,255,.1), 0 14px 34px -16px rgba(234,88,12,.35), 0 2px 10px -4px rgba(0,0,0,.4);
            transition: box-shadow .45s ease;
          }

          @media (min-width: 1024px) {
            .nav-pill { width: auto; gap: 2.25rem; }
          }

          .nav-shell[data-scrolled="true"] .nav-pill {
            box-shadow: 0 22px 44px -16px rgba(234,88,12,.5), 0 3px 12px -4px rgba(0,0,0,.5);
          }

          .nav-pill::after {
            content: '';
            position: absolute;
            left: 12%;
            right: 12%;
            bottom: -1px;
            height: 1px;
            pointer-events: none;
            background: linear-gradient(90deg, transparent, rgba(249,115,22,.95), transparent);
          }

          .nav-glass {
            position: absolute;
            inset: 0;
            z-index: -1;
            border-radius: inherit;
            overflow: hidden;
            pointer-events: none;
            background:
              radial-gradient(120% 170% at 100% 100%, rgba(249,115,22,.14), transparent 55%),
              linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,0) 55%);
          }

          .nav-glass::after {
            content: '';
            position: absolute;
            top: 0;
            bottom: 0;
            left: 0;
            width: 30%;
            background: linear-gradient(100deg, transparent, rgba(255,255,255,.09), transparent);
            transform: translateX(-130%) skewX(-18deg);
            animation: nav-glass-sheen 14s ease-in-out infinite;
            will-change: transform;
          }

          @keyframes nav-glass-sheen {
            0%, 55% { transform: translateX(-130%) skewX(-18deg); }
            100% { transform: translateX(480%) skewX(-18deg); }
          }

          @keyframes nav-drop {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: none; }
          }

          .nav-intro { animation: nav-drop .7s var(--ease) backwards; }

          /* Brand + links */
          .nav-logo {
            width: var(--logo);
            height: var(--logo);
            object-fit: contain;
            transition: transform .5s ease-out;
          }

          .nav-brand { font-size: var(--brand); }
          .nav-links { gap: var(--link-gap); font-size: var(--link-size); }
          .nav-link { color: #e4e4e7; }
          .nav-link:hover { color: #fff; }
          .nav-link.is-active { color: #fb923c; font-weight: 600; }

          @keyframes brand-slide-in {
            0% { opacity: 0; transform: translateX(90px); }
            55% { opacity: 1; transform: translateX(-6px); }
            78% { transform: translateX(2px); }
            100% { opacity: 1; transform: translateX(0); }
          }

          .brand-intro {
            animation: brand-slide-in .85s cubic-bezier(.22, .9, .3, 1) .15s both;
            will-change: transform, opacity;
          }

          /* ---------- Nav link underline ---------- */
          .nav-hint-host::after,
          .nav-dd > .nav-link::after {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            bottom: -7px;
            height: 2px;
            border-radius: 2px;
            background: linear-gradient(90deg, #FDBA74, #F97316);
            transform: scaleX(0);
            transform-origin: center;
            transition: transform .35s var(--ease);
          }

          .nav-hint-host:hover::after,
          .nav-hint-host:focus-visible::after,
          .nav-hint-host.is-active::after,
          .nav-dd:hover > .nav-link::after,
          .nav-dd > .nav-link.is-active::after {
            transform: scaleX(1);
          }

          /* ---------- Hover message ---------- */
          .nav-hint {
            position: absolute;
            left: 50%;
            top: calc(100% + var(--hint-gap));
            display: flex;
            align-items: center;
            gap: 8px;
            white-space: nowrap;
            pointer-events: none;
            padding: 8px 12px;
            border-radius: 6px;
            background: #FFF7ED;
            color: #9a3412;
            border: 1px solid #FED7AA;
            font-size: 12px;
            font-weight: 600;
            line-height: 1;
            box-shadow: 0 12px 28px -10px rgba(234,88,12,.35);
            z-index: 10;
            opacity: 0;
            transform: translate(-50%, 6px) scale(.96);
            transition: opacity .2s ease, transform .28s var(--ease);
          }

          .nav-hint::after {
            content: '';
            position: absolute;
            top: -5px;
            left: 50%;
            width: 8px;
            height: 8px;
            background: #FFF7ED;
            border-left: 1px solid #FED7AA;
            border-top: 1px solid #FED7AA;
            transform: translateX(-50%) rotate(45deg);
          }

          .nav-hint-dot {
            width: 6px;
            height: 6px;
            border-radius: 9999px;
            background: #f97316;
            flex-shrink: 0;
          }

          .nav-hint-host:hover .nav-hint,
          .nav-hint-host:focus-visible .nav-hint {
            opacity: 1;
            transform: translate(-50%, 0) scale(1);
            transition-delay: .3s;
          }

          @media (hover: none) {
            .nav-hint { display: none; }
          }

          /* ---------- Dropdown panels ---------- */
          .nav-dd {
            position: relative;
            display: flex;
            align-items: center;
            gap: 2px;
          }

          .nav-chev {
            display: grid;
            place-items: center;
            width: 22px;
            height: 22px;
            border-radius: 6px;
            color: #a1a1aa;
            transition: color .2s ease, background-color .2s ease;
          }

          .nav-chev:hover,
          .nav-dd:hover .nav-chev {
            color: #fff;
            background: rgba(255,255,255,.08);
          }

          .nav-panel {
            position: absolute;
            z-index: 20;
            padding: 8px;
            border-radius: 16px;
            background: rgba(11,11,13,.95);
            -webkit-backdrop-filter: blur(18px) saturate(1.3);
            backdrop-filter: blur(18px) saturate(1.3);
            border: 1px solid rgba(255,255,255,.1);
            box-shadow: 0 30px 60px -22px rgba(0,0,0,.65), 0 0 0 1px rgba(249,115,22,.05);
            opacity: 0;
            visibility: hidden;
            transition: opacity .22s ease, transform .32s var(--ease), visibility 0s linear .32s;
            top: calc(100% + 20px);
            left: 50%;
            width: 300px;
            transform: translate(-50%, 8px) scale(.98);
            transform-origin: top center;
            max-height: calc(100vh - 110px);
            overflow: visible;
          }

          .nav-panel.is-open {
            opacity: 1;
            visibility: visible;
            transform: translate(-50%, 0) scale(1);
            transition-delay: 0s;
          }

          .nav-panel::before {
            content: '';
            position: absolute;
            left: 0;
            right: 0;
            top: -22px;
            height: 22px;
          }

          .nav-panel::after {
            content: '';
            position: absolute;
            top: 0;
            left: 14%;
            right: 14%;
            height: 1px;
            background: linear-gradient(90deg, transparent, rgba(249,115,22,.8), transparent);
          }

          .nav-panel-label {
            padding: 8px 12px 6px;
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 10px;
            font-weight: 600;
            letter-spacing: .18em;
            text-transform: uppercase;
            color: #fb923c;
          }

          .nav-panel-list {
            max-height: 46vh;
            overflow-y: auto;
            scrollbar-width: thin;
            scrollbar-color: rgba(255,255,255,.2) transparent;
          }

          .nav-item {
            display: flex;
            align-items: center;
            gap: 10px;
            padding: 10px 12px;
            border-radius: 10px;
            color: #d4d4d8;
            font-size: 14px;
            font-weight: 500;
            line-height: 1.2;
            opacity: 0;
            transform: translateY(-4px);
            transition: background-color .2s ease, color .2s ease,
              opacity .3s ease calc(var(--i, 0) * 28ms + 60ms),
              transform .36s var(--ease) calc(var(--i, 0) * 28ms + 60ms);
          }

          .nav-panel.is-open .nav-item { opacity: 1; transform: none; }

          .nav-item:hover,
          .nav-item:focus-visible {
            background: rgba(255,255,255,.07);
            color: #fff;
            outline: none;
          }

          .nav-item.active { color: #fb923c; }

          .nav-dot {
            width: 6px;
            height: 6px;
            border-radius: 9999px;
            background: rgba(249,115,22,.55);
            flex-shrink: 0;
            transition: transform .25s var(--ease), background-color .2s ease;
          }

          .nav-item:hover .nav-dot {
            background: #f97316;
            transform: scale(1.5);
          }

          .nav-ico {
            display: grid;
            place-items: center;
            width: 34px;
            height: 34px;
            border-radius: 9px;
            background: rgba(249,115,22,.14);
            color: #fb923c;
            flex-shrink: 0;
            transition: background-color .2s ease;
          }

          .nav-item:hover .nav-ico { background: rgba(249,115,22,.24); }
          .nav-prod { align-items: center; }

          .nav-prod-text {
            display: flex;
            flex-direction: column;
            gap: 3px;
            min-width: 0;
          }

          .nav-prod-name {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            color: #fff;
            font-weight: 600;
          }

          .nav-prod-desc { color: #a1a1aa; font-size: 12px; font-weight: 400; }

          /* ---------- Sign-in icon ---------- */
          .nav-icon-btn {
            display: grid;
            place-items: center;
            width: 36px;
            height: 36px;
            border-radius: 9999px;
            border: 1px solid rgba(255,255,255,.14);
            background: rgba(255,255,255,.05);
            color: #e4e4e7;
            transition: border-color .25s ease, background-color .25s ease, color .25s ease, transform .3s var(--ease);
          }

          .nav-icon-btn:hover,
          .nav-icon-btn:focus-visible {
            color: #fff;
            border-color: rgba(249,115,22,.7);
            background: rgba(249,115,22,.14);
            transform: translateY(-1px);
            outline: none;
          }

          .nav-note {
            position: absolute;
            right: 0;
            top: calc(100% + 16px);
            white-space: nowrap;
            pointer-events: none;
            padding: 7px 10px;
            border-radius: 6px;
            background: #FFF7ED;
            color: #9a3412;
            border: 1px solid #FED7AA;
            font-size: 12px;
            font-weight: 600;
            opacity: 0;
            transform: translateY(4px);
            transition: opacity .2s ease, transform .28s var(--ease);
          }

          .nav-note.is-on { opacity: 1; transform: none; }

          /* =====================================================================
             MOBILE / TABLET (below 1024px)
             ===================================================================== */

          @keyframes nav-rise {
            from { opacity: 0; transform: translateY(14px); }
            to { opacity: 1; transform: none; }
          }

          @media (max-width: 1023px) {
            .nav-shell {
              --pad-l: 10px;
              --pad-r: 8px;
              top: auto;
              bottom: 0;
              width: 100%;
              max-width: 100vw;
              overflow-x: clip;
            }

            .nav-intro { animation-name: nav-rise; }

            .nav-stack {
              width: 100%;
              max-width: 100%;
              min-width: 0;
              box-sizing: border-box;
            }

            .nav-pill {
              width: 100%;
              max-width: 100%;
              min-width: 0;
              box-sizing: border-box;
              gap: 6px;
              border-radius: 24px 24px 0 0;
              height: calc(var(--nav-h) + env(safe-area-inset-bottom, 0px));
              padding-bottom: env(safe-area-inset-bottom, 0px);
              border: 1px solid rgba(255,255,255,.2);
              border-bottom: 0;
              box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 -18px 40px -18px rgba(0,0,0,.55), 0 -10px 30px -18px rgba(249,115,22,.4);
            }

            .nav-pill::after {
              top: -1px;
              bottom: auto;
            }

            .nav-glass {
              background: radial-gradient(120% 170% at 100% 0%, rgba(249,115,22,.12), transparent 55%), linear-gradient(0deg, rgba(255,255,255,.12), rgba(255,255,255,0) 55%);
            }

            .nav-note {
              top: auto;
              bottom: calc(100% + 14px);
            }

            .m-nav {
              flex: 1;
              min-width: 0;
              overflow: hidden;
            }

            .m-row {
              position: relative;
              display: flex;
              align-items: center;
              width: 100%;
              min-width: 0;
            }

            .m-cell {
              flex: 1 1 0;
              min-width: 0;
            }

            body {
              padding-bottom: calc(var(--nav-h, 54px) + env(safe-area-inset-bottom, 0px));
            }
          }

          @media (max-width: 1023px) and (min-width: 768px) {
            body { padding-bottom: calc(58px + env(safe-area-inset-bottom, 0px)); }
          }

          .m-nav { display: none; }

          @media (max-width: 1023px) {
            .m-nav { display: block; flex: 1; min-width: 0; }
          }

          .m-row {
            position: relative;
            display: flex;
            align-items: center;
          }

          .m-cell {
            position: relative;
            z-index: 1;
            flex: 1 1 0;
            min-width: 0;
            height: 44px;
            display: grid;
            place-items: center;
            color: rgba(255,255,255,.78);
            -webkit-tap-highlight-color: transparent;
            transition: color .3s ease, transform .5s cubic-bezier(.34,1.56,.64,1);
          }

          .m-cell:active { transform: scale(.88); }
          .m-cell.is-active { color: #fff; transform: translateY(-1px) scale(1.08); }
          .m-cell:focus-visible { outline: 2px solid #F97316; outline-offset: -2px; border-radius: 9999px; }

          /* Sliding glass highlight */
          .m-ind {
            position: absolute;
            left: 0;
            top: 50%;
            height: 38px;
            width: calc(100% / var(--n));
            pointer-events: none;
            transform: translate(calc(var(--i) * 100%), -50%);
            transition: transform .55s cubic-bezier(.34,1.56,.64,1), opacity .3s ease;
          }

          .m-ind::before {
            content: '';
            position: absolute;
            inset: 0 2px;
            border-radius: 9999px;
            background: linear-gradient(180deg, rgba(255,255,255,.24), rgba(255,255,255,.1));
            box-shadow: inset 0 0 0 1px rgba(255,255,255,.24), inset 0 1px 0 rgba(255,255,255,.3), 0 8px 18px -8px rgba(249,115,22,.7);
          }

          .m-ind::after {
            content: '';
            position: absolute;
            left: 50%;
            bottom: -5px;
            width: 4px;
            height: 4px;
            margin-left: -2px;
            border-radius: 9999px;
            background: #F97316;
            box-shadow: 0 0 8px 1px rgba(249,115,22,.9);
          }

          @media (prefers-reduced-motion: reduce) {
            .nav-intro, .brand-intro, .nav-glass::after { animation: none; }
            .nav-pill, .nav-logo, .nav-panel, .nav-item, .nav-icon-btn, .m-cell, .m-ind { transition: none; }
            .nav-item { opacity: 1; transform: none; }
            .nav-hint { transition: opacity .15s ease; transform: translate(-50%, 0); }
            .nav-hint-host::after { transition: none; }
          }
        `}</style>

        <div className="nav-stack">
          <div className="nav-pill">
            <span className="nav-glass" aria-hidden="true" />
            {/* Brand Logo (mobile e shudhu logo, brand naam shudhu desktop e) */}
            <NavLink
              to="/"
              className="group hidden  md:flex shrink-0 items-center gap-2.5 font-bold tracking-tight text-white hover:opacity-90 transition-opacity"
            >
              <img
                src={logo}
                className="nav-logo group-hover:scale-105 group-hover:-rotate-6"
                alt="Swapno Tech Logo"
              />
             
            </NavLink>

            {/* Mobile: icon-only navigation */}
            <nav className="m-nav" aria-label="Main navigation">
              <div className="m-row">
                <span
                  className="m-ind"
                  aria-hidden="true"
                  style={{
                    "--n": links.length,
                    "--i": Math.max(activeIndex, 0),
                    opacity: activeIndex < 0 ? 0 : 1,
                  }}
                />
                {links.map((link) => {
                  const label = link.label;
                  return (
                    <NavLink
                      key={link.path}
                      to={link.path}
                      end={link.path === "/"}
                      aria-label={label}
                      title={label}
                      className={({ isActive }) =>
                        `m-cell ${isActive ? "is-active" : ""}`
                      }
                    >
                      <Glyph kind={glyphKind(link)} />
                      <span className="sr-only">{label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </nav>

            {/* Desktop Navigation */}
            <nav className="nav-links hidden lg:flex items-center">
              {links.map((link) => {
                if (isServicesLink(link)) {
                  return (
                    <DropMenu key={link.path} link={link}>
                      {(open) => (
                        <ul className="nav-panel-list">
                          {(serviceItems.length
                            ? serviceItems
                            : [
                                {
                                  key: "all",
                                  label: "All services",
                                  to: link.path,
                                },
                              ]
                          ).map((s, i) => (
                            <li key={s.key}>
                              <NavLink
                                to={s.to}
                                role="menuitem"
                                tabIndex={open ? 0 : -1}
                                className="nav-item"
                                style={{ "--i": i }}
                              >
                                <span className="nav-dot" />
                                {s.label}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      )}
                    </DropMenu>
                  );
                }
                // if (isProductsLink(link)) {
                //   return (
                //     <DropMenu key={link.path} link={link}>
                //       {(open) =>
                //         NAV_CONFIG.products.map((p, i) => (
                //           <ProductLink key={p.id} p={p} index={i} open={open} />
                //         ))
                //       }
                //     </DropMenu>
                //   );
                // }
                const hint = getNavHint(link);
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={({ isActive }) =>
                      `nav-hint-host nav-link relative transition-colors duration-200 font-medium ${isActive ? "is-active" : ""}`
                    }
                  >
                    {link.label}
                    {hint && (
                      <span className="nav-hint" aria-hidden="true">
                        <span className="nav-hint-dot" />
                        {hint}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              {/* <SignInButton /> */}
              <NavLink
                to={NAV_CONFIG.ctaPath}
                className="hidden md:inline-flex h-9 items-center gap-1.5 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(234,88,12,.7)] transition-colors hover:bg-orange-500"
              >
                <span>{NAV_CONFIG.ctaLabel}</span>
                <ArrowUpRight className="h-4 w-4" />
              </NavLink>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
