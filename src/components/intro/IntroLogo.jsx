import { forwardRef } from 'react';

// Two stacked copies of the SAME image: the base logo, plus a brightened copy that is
// revealed through a moving mask band (the "light sweep"). Works for icon-only or
// icon+text logos because it never assumes the artwork's shape or aspect ratio.
const IntroLogo = forwardRef(function IntroLogo({ src }, ref) {
  return (
    <div ref={ref} className="sti-logo" aria-hidden="true">
      <img className="sti-logo-img" src={src} alt="" draggable="false" />
      <img className="sti-logo-shine" src={src} alt="" draggable="false" />
    </div>
  );
});

export default IntroLogo;