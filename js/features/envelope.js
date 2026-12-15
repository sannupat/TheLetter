/**
 * features/envelope.js
 *
 * The closed envelope on the cover. One tap runs the opening sequence:
 * seal lets go → flap opens → paper slides out → the letter takes over.
 * The visual choreography lives in CSS (".is-open"); this file only starts it
 * and decides when the letter should take over.
 */
(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  /** Used only if the CSS variable --t-handoff cannot be read. */
  const FALLBACK_HAND_OFF_MS = 1900;
  /** The idle "bobbing" is eased to a stop over this long, so the envelope never jumps. */
  const SETTLE_MS = 600;

  /**
   * @param {object} options
   * @param {object} options.elements  { card, cover, envelope, paper }
   * @param {number} options.scale     Slow-motion factor (1 = normal speed).
   * @param {object} options.letter    Result of createLetter().
   * @param {Function} options.onOpen  Called once, on the first tap.
   */
  function createEnvelope({ elements, scale, letter, onOpen }) {
    const { card, cover, envelope, paper } = elements;
    let opened = false;

    /** Stops the idle bobbing by easing the envelope back to rest instead of snapping. */
    function settle() {
      const frozenPose = getComputedStyle(envelope).transform;
      envelope.style.animation = 'none';
      envelope.style.transform = frozenPose === 'none' ? '' : frozenPose;
      void envelope.offsetWidth; // commit the frozen pose before easing out of it
      envelope.style.transition = `transform ${SETTLE_MS * scale}ms cubic-bezier(0.3, 0.7, 0.3, 1)`;
      envelope.style.transform = 'none';
    }

    /** When the paper has cleared the envelope. Defined in CSS (--t-handoff) next to the animation it must match. */
    function readHandOffMs() {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--t-handoff');
      const value = parseFloat(raw);
      return Number.isFinite(value) ? value : FALLBACK_HAND_OFF_MS;
    }

    function handOffToLetter() {
      // Measure the paper while it is still on screen, then let the letter fly from there.
      letter.arrive(paper.getBoundingClientRect());
    }

    function open() {
      if (opened) return;
      opened = true;
      onOpen();

      if (reducedMotion.matches) {
        handOffToLetter();
        return;
      }

      card.style.setProperty('--envelope-scale', scale); // CSS multiplies its durations by this
      settle();
      card.classList.add('card--opening');
      cover.classList.add('is-opening');
      envelope.classList.add('is-open');
      setTimeout(handOffToLetter, readHandOffMs() * scale);
    }

    envelope.addEventListener('click', open);
  }

  window.Theletter.createEnvelope = createEnvelope;
})();
