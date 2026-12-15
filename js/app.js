/**
 * app.js — composition root
 *
 * The only file that knows about every feature. It finds the elements, creates
 * each feature with exactly what it needs, and connects them. Reading this
 * file top to bottom explains the whole page.
 */
(() => {
  'use strict';

  const app = window.Theletter;
  const content = window.LETTER_CONTENT;
  const { byId, events } = app;

  /** Fills every [data-text="section.key"] element from LETTER_CONTENT. */
  function bindContent() {
    const lookup = (path) => path.split('.').reduce((node, key) => node?.[key], content);

    document.querySelectorAll('[data-text]').forEach((node) => {
      node.textContent = lookup(node.dataset.text) ?? '';
    });
    byId('envelope').setAttribute('aria-label', content.cover.envelopeLabel);
  }

  /** A slow-motion factor for the envelope; anything that is not a positive number means "normal". */
  function readEnvelopeScale() {
    const scale = content.animation.envelopeScale;
    return Number.isFinite(scale) && scale > 0 ? scale : 1;
  }

  function start() {
    bindContent();

    const lines = content.letter.lines;
    const envelopeScale = readEnvelopeScale();

    // --- Ambience -----------------------------------------------------------
    app.createBackdrop({ video: byId('backdrop'), source: content.assets.background });
    const music = app.createMusic({
      audio: byId('song'),
      toggle: byId('musicToggle'),
      source: content.assets.music,
      labels: { play: content.ui.musicPlay, pause: content.ui.musicPause, retry: content.ui.musicRetry },
    });

    // --- The story: envelope → letter → question → celebration ---------------
    const pages = app.createPages({
      card: document.querySelector('.card'),
      letter: byId('letter'),
      steps: lines.length,
      fadeOutMs: content.animation.pageFadeOutMs,
    });

    const letter = app.createLetter({
      elements: {
        letter: byId('letter'),
        heading: byId('letterHeading'),
        message: byId('letterMessage'),
        hint: byId('letterHint'),
        heart: document.querySelector('#letter .page-heart'),
      },
      lines,
      timing: content.animation,
      scale: envelopeScale,
      pages,
    });

    app.createEnvelope({
      elements: {
        card: document.querySelector('.card'),
        cover: byId('cover'),
        envelope: byId('envelope'),
        paper: document.querySelector('.envelope__paper'),
      },
      scale: envelopeScale,
      letter,
      onOpen: music.startGently,
    });

    const celebration = app.createCelebration({ container: byId('rain') });

    app.createQuestion({
      yes: byId('yes'),
      later: byId('later'),
      onYes() {
        if (pages.current === 'end') return; // ignore double taps
        pages.show('end');                // reports the new page...
        events.emit(events.EVENT.ACCEPTED); // ...then reports the "yes" itself (this triggers the email)
        celebration.play();
      },
    });

    // --- Reporting & tools ----------------------------------------------------
    app.initTracking({ config: window.LETTER_TRACKING, steps: lines.length });
    app.initFpsMeter();
  }

  start();
})();
