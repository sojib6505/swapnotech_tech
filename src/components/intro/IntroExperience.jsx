import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { createPlanetIntro } from './planetIntro';
import { ASSETS, INTRO } from './Introconfig';
import { shouldShowIntro, markIntroSeen } from './introSession';
import './intro.css';

export default function IntroExperience() {
  const [visible, setVisible] = useState(shouldShowIntro);
  const handleExit = useCallback(() => {
    markIntroSeen();
    setVisible(false);
  }, []);
  if (!visible) return null;
  return createPortal(<IntroOverlay onExit={handleExit} />, document.body);
}

function IntroOverlay({ onExit }) {
  const rootRef = useRef(null);
  const first = INTRO.scenes[INTRO.start];

  // Lock page scroll and make the website inert (no keyboard focus behind the overlay).
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = { ho: html.style.overflow, bo: body.style.overflow, gutter: html.style.scrollbarGutter };
    if (window.innerWidth > html.clientWidth) html.style.scrollbarGutter = 'stable'; // no layout shift => exact logo landing
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    window.scrollTo(0, 0);
    const app = document.getElementById('root');
    const alreadyInert = app ? app.hasAttribute('inert') : true;
    if (app && !alreadyInert) app.setAttribute('inert', '');
    return () => {
      html.style.overflow = prev.ho;
      body.style.overflow = prev.bo;
      html.style.scrollbarGutter = prev.gutter;
      if (app && !alreadyInert) app.removeAttribute('inert');
      window.dispatchEvent(new Event('resize')); // lets ScrollTrigger & co. re-measure
    };
  }, []);

  // Start the (ported) reference animation once the markup exists.
  useEffect(() => {
    const destroy = createPlanetIntro({ root: rootRef.current, config: INTRO, onExit });
    return destroy;
  }, [onExit]);

  const media = { muted: true, playsInline: true, preload: 'auto' };

  return (
    <div ref={rootRef} className="swp-intro" role="dialog" aria-modal="true" aria-label={`${INTRO.brand} intro`}>
      <main className="experience" data-scene={INTRO.start}>
        <div className="backgrounds" aria-hidden="true">
          <div className="hero-bg">
            <img src={INTRO.heroImage.src} alt="" style={{ objectPosition: INTRO.heroImage.position }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }} />
          </div>
        </div>

        <div className="preloader" data-el="preloader" aria-label={`Loading ${INTRO.brand}`}>
          <video data-el="preloader-video" src={ASSETS.preloader} {...media} />
          <div className="preloader-shade" />
        </div>
        <div className="preloader-count" data-el="preloader-count" aria-live="polite">
          <span data-el="preloader-value">0</span><span className="percent">%</span>
        </div>

        <canvas data-el="scene-canvas" className="scene-canvas" aria-hidden="true" />
        <div className="shade" aria-hidden="true" />

        {INTRO.showChapterList && <aside className="planet-list chrome" aria-label="Chapters" />}

        <canvas data-el="portal-canvas" className="portal-canvas" aria-hidden="true" />
        <section className="portal-wrap chrome" aria-label="Next destination">
          <div className="portal-heading">
            <span>Next:</span>
            <span><span data-el="next-number">{first.number}</span> <strong data-el="next-name">{first.next}</strong></span>
          </div>
          <button className="portal" data-el="portal" type="button" aria-label={`Travel to ${first.next}`}>
            <video data-el="portal-video" src={first.portal} {...media} />
            <img data-el="portal-image" src={ASSETS.portalStill} alt="" />
          </button>
        </section>

        <section className="planet-content chrome" aria-live="polite">
          <h1 data-el="planet-title">{first.name.toUpperCase()}</h1>
          <dl data-el="facts" />
        </section>

        <div className="transition-layer" aria-hidden="true"><video data-el="transition-video" muted playsInline preload="auto" /></div>
        <div className="loading" aria-hidden="true">Preparing…</div>
        <div className="custom-cursor" aria-hidden="true">
          <span className="cursor-orbit" /><span className="cursor-dot" /><span className="cursor-label">Enter</span>
        </div>
      </main>

      {/* Outside <main> so it can fly over the website while the stage fades out. */}
      <img className="floating-logo" src={ASSETS.logo} alt={INTRO.brand} />
    </div>
  );
}