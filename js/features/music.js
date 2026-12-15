/**
 * features/music.js
 *
 * Background song and its round on/off button.
 * The button's `data-state` drives the icon in CSS:
 *   "playing" (sound waves) | "paused" (cross) | "retry" (browser blocked autoplay)
 */
(() => {
  'use strict';

  const VOLUME = 0.38;
  const FADE_IN_MS = 2500;
  const FADE_TICK_MS = 50;

  function createMusic({ audio, toggle, source, labels }) {
    let readerChoseMusic = false; // once the reader touches the button, we stop deciding for them
    let fadeTimer;

    function setState(state) {
      const label = { playing: labels.pause, paused: labels.play, retry: labels.retry }[state];
      toggle.dataset.state = state;
      toggle.setAttribute('aria-label', label);
      toggle.title = label;
    }

    /** Raises the volume from silence to VOLUME (iPhones ignore this and play at fixed volume). */
    function fadeIn() {
      clearInterval(fadeTimer);
      audio.volume = 0;

      const startedAt = performance.now();
      fadeTimer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / FADE_IN_MS);
        audio.volume = VOLUME * progress;
        if (progress === 1) clearInterval(fadeTimer);
      }, FADE_TICK_MS);
    }

    function play({ fade = false } = {}) {
      if (fade) {
        fadeIn();
      } else {
        clearInterval(fadeTimer);
        audio.volume = VOLUME;
      }

      audio.play().catch(() => {
        clearInterval(fadeTimer);
        audio.volume = VOLUME;
        setState('retry');
      });
    }

    audio.src = source;
    audio.volume = VOLUME;
    setState('paused');

    audio.addEventListener('playing', () => setState('playing'));
    audio.addEventListener('pause', () => setState('paused'));

    toggle.addEventListener('click', () => {
      readerChoseMusic = true;
      if (audio.paused) play();
      else audio.pause();
    });

    return {
      /**
       * Browsers only allow sound after a tap, so the app calls this from the
       * first tap (opening the envelope). Does nothing if the reader already
       * pressed the music button themselves.
       */
      startGently() {
        if (!readerChoseMusic) play({ fade: true });
      },
    };
  }

  window.Theletter.createMusic = createMusic;
})();
