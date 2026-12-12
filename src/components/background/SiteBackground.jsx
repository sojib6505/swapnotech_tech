import { useEffect, useRef } from 'react';
import './siteBackground.css';

// Same video the reference uses (replace with a self-hosted copy for production).
export const BG_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260406_094145_4a271a6c-3869-4f1c-8aa7-aeb0cb227994.mp4';

/**
 * Port of the reference background: a fixed, full-viewport, muted looping video with
 * object-cover, plus the bottom-only 24px backdrop blur masked with
 * linear-gradient(to top, black 0%, transparent 45%) and no dark gradient.
 *
 * ADDED (not in the reference): the layer fades in as the Hero's bottom edge rises up the
 * screen (from `fadeFrom` to `fadeTo`, as fractions of the viewport height), so the Hero is
 * never affected, and the video is paused while it is invisible.
 *
 * IMPORTANT: render this INSIDE the page's `relative isolate` wrapper (as its last child),
 * not next to it, so the fixed layer paints above any opaque wrapper behind the page.
 */
export default function SiteBackground({ src = BG_VIDEO_URL, fadeFrom = 0.9, fadeTo = 0.4 }) {
  const rootRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const video = videoRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let playing = false;

    // The Hero = first non-<style> sibling of this layer (same rule as useGlassSurfaces).
    const findHero = () => [...(root.parentElement ? root.parentElement.children : [])]
      .find((el) => el !== root && el.tagName !== 'STYLE');

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const hero = findHero();
      const t = hero
        ? (vh * fadeFrom - hero.getBoundingClientRect().bottom) / (vh * (fadeFrom - fadeTo))
        : (window.scrollY - vh * 0.2) / (vh * 0.6);
      const o = Math.min(1, Math.max(0, t));
      root.style.opacity = String(o);
      if (reduce) return; // reduced motion: keep the first frame, never play
      if (o > 0 && !playing) { playing = true; video.play().catch(() => {}); }
      else if (o === 0 && playing) { playing = false; video.pause(); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const onError = () => console.warn('[SiteBackground] the video could not be loaded:', src);

    update();
    video.addEventListener('error', onError);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      video.removeEventListener('error', onError);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [src, fadeFrom, fadeTo]);

  return (
    <div ref={rootRef} className="swp-bg" aria-hidden="true">
      <video ref={videoRef} className="swp-bg-video" src={src} loop muted playsInline preload="auto" />
      <div className="swp-bg-blur" />
    </div>
  );
}