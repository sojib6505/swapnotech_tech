import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';

export default function AuthPanel({ layerRef, panelRef, onGuest }) {
  const [mode, setMode] = useState('login');
  const bodyRef = useRef(null);
  const busy = useRef(false);

  const focusHeading = () =>
    panelRef.current?.querySelector('[data-sti-focus]')?.focus({ preventScroll: true });

  const switchMode = (next) => {
    if (busy.current || next === mode) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      setMode(next);
      requestAnimationFrame(focusHeading);
      return;
    }
    busy.current = true;
    const panel = panelRef.current;
    const body = bodyRef.current;
    const h0 = panel.offsetHeight;

    gsap.to(body, {
      opacity: 0, y: -10, filter: 'blur(6px)', duration: 0.22, ease: 'power2.in',
      onComplete: () => {
        panel.style.height = `${h0}px`;
        flushSync(() => setMode(next)); // commit new form synchronously, then measure
        panel.style.height = 'auto';
        const h1 = panel.offsetHeight;
        panel.style.height = `${h0}px`;

        gsap.to(panel, {
          height: h1, duration: 0.45, ease: 'power3.inOut',
          onComplete: () => { panel.style.height = ''; },
        });
        gsap.fromTo(
          body,
          { opacity: 0, y: 12, filter: 'blur(8px)' },
          {
            opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, delay: 0.1, ease: 'power3.out',
            onComplete: () => {
              gsap.set(body, { clearProps: 'opacity,transform,filter' });
              busy.current = false;
              focusHeading();
            },
          }
        );
      },
    });
  };

  return (
    <div ref={layerRef} className="sti-auth-layer">
      <section ref={panelRef} className="sti-panel" aria-labelledby="sti-auth-title">
        <div ref={bodyRef} className="sti-panel-body">
          {mode === 'login' ? (
            <LoginForm onSwitch={() => switchMode('register')} onGuest={onGuest} />
          ) : (
            <RegisterForm onSwitch={() => switchMode('login')} onGuest={onGuest} />
          )}
        </div>
      </section>
    </div>
  );
}