/**
 * features/backdrop.js
 *
 * Full-screen looping video behind the card. Skipped for readers who asked
 * for reduced motion; the soft sky gradient from the CSS shows instead.
 */
(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  function createBackdrop({ video, source }) {
    if (!source || reducedMotion.matches) return;

    video.src = source;
    video.hidden = false;
    // Autoplay can be refused by the browser; the video then rests on its first frame.
    video.play().catch(() => {});
  }

  window.Theletter.createBackdrop = createBackdrop;
})();
