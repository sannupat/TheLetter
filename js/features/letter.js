/**
 * features/letter.js
 *
 * The small paper note:
 *   1. `arrive()`  – the paper glides out of the envelope and becomes the note,
 *                    showing only the heading ("To Pang").
 *   2. `advance()` – each tap fades the current text out and the next sentence
 *                    in, slowly. After the last sentence the next tap moves on
 *                    to the question page.
 *
 * Tapping anywhere on the paper counts: the whole letter is one <button>.
 */
(() => {
  'use strict';

  const { reducedMotion } = window.Theletter;

  /** The "please click" hint waits for the heading, then follows it. */
  const HINT_DELAY_MS = 450;
  const HINT_REVEAL_MS = 700;
  const SOFT_EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)'; // quick start, long gentle finish

  /**
   * @param {object} options
   * @param {object} options.elements  { letter, heading, message, hint, heart }
   * @param {Array<string|{text:string, style?:string}>} options.lines
   * @param {object} options.timing    { landMs, headingRevealMs, textRevealMs, heartRevealMs, textBlankMs, textFadeMs }
   * @param {number} options.scale     Slow-motion factor for the arrival (1 = normal).
   * @param {object} options.pages     Result of createPages().
   */
  function createLetter({ elements, lines, timing, scale, pages }) {
    const { letter, heading, message, hint, heart } = elements;
    const canAnimate = () => !reducedMotion.matches;

    let lineIndex = -1; // -1 = only the heading is showing
    let busy = false;   // true while an animation runs, so fast taps cannot skip a sentence

    /** Writes the current sentence and fades it in. Resolves when fully visible. */
    function renderLine() {
      const line = lines[lineIndex];
      const { text, style } = typeof line === 'string' ? { text: line } : line;

      message.textContent = text;
      message.classList.toggle('letter__highlight', style === 'highlight');
      pages.report(lineIndex + 1);

      if (!canAnimate() || !message.animate) return Promise.resolve();

      // The sentence drifts up a few pixels while it fades in, so it seems to surface on the paper.
      return message.animate(
        [
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        {
          duration: timing.textRevealMs,
          delay: timing.textBlankMs, // a beat of empty paper before the words appear
          fill: 'backwards',
          easing: SOFT_EASE,
        },
      ).finished.catch(() => {});
    }

    /**
     * The heart above the sentences only appears from the first sentence on.
     * It surfaces the same way the text does, just a touch quicker, so it is
     * already there when the words finish appearing.
     */
    function revealHeart() {
      if (!canAnimate() || !heart.animate) return;

      heart.animate(
        [
          { opacity: 0, transform: 'translateY(4px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: timing.heartRevealMs, delay: timing.textBlankMs, fill: 'backwards', easing: SOFT_EASE },
      );
    }

    /** Fades out whatever is on the paper (heading first, then each sentence). */
    async function fadeOutCurrent() {
      const outgoing = lineIndex < 0 ? heading : message;

      if (canAnimate() && outgoing.animate) {
        const fade = outgoing.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: timing.textFadeMs, easing: 'ease-in-out', fill: 'forwards' },
        );
        await fade.finished.catch(() => {});
        if (lineIndex < 0) letter.classList.remove('letter--title-only');
        fade.cancel();
      } else if (lineIndex < 0) {
        letter.classList.remove('letter--title-only');
      }
    }

    /**
     * Moves the paper from the envelope's position to its reading position.
     * @param {DOMRect} from  Where the envelope's paper was on screen.
     */
    async function arrive(from) {
      const animated = canAnimate() && Boolean(letter.animate);
      busy = true;
      if (animated) letter.classList.add('letter--arriving');
      pages.show('note');

      try {
        if (animated) {
          const to = letter.getBoundingClientRect();
          const deltaX = from.left + from.width / 2 - (to.left + to.width / 2);
          const deltaY = from.top + from.height / 2 - (to.top + to.height / 2);

          await letter.animate(
            [
              { transform: `translate3d(${deltaX}px,${deltaY}px,0) scale(${from.width / to.width},${from.height / to.height})` },
              { transform: 'translate3d(0,0,0) scale(1)' },
            ],
            { duration: timing.landMs * scale, easing: 'cubic-bezier(.4,0,.22,1)' },
          ).finished.catch(() => {});
        }

        // While the paper flew, the heading and hint were hidden by CSS (.letter--arriving).
        // Now they surface: the heading first, the hint a moment later.
        const headingReveal = animated && heading.animate?.(
          [
            { opacity: 0, transform: 'translateY(6px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ],
          { duration: timing.headingRevealMs * scale, easing: SOFT_EASE },
        );
        if (animated) {
          hint.animate?.(
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: HINT_REVEAL_MS, delay: HINT_DELAY_MS * scale, easing: 'ease-out', fill: 'backwards' },
          );
        }
        letter.classList.remove('letter--arriving');
        if (headingReveal) await headingReveal.finished.catch(() => {});
      } finally {
        busy = false;
      }
    }

    /** Handles one tap on the letter. */
    async function advance() {
      if (busy || pages.current !== 'note') return;

      busy = true;
      try {
        const isLastSentence = lineIndex + 1 === lines.length;
        if (isLastSentence) {
          await pages.leaveTo('ask'); // the paper fades away, then the question appears
          return;
        }

        const isFirstSentence = lineIndex < 0;
        await fadeOutCurrent();
        if (isFirstSentence) revealHeart(); // the heart is shown by fadeOutCurrent(); start its fade-in at once
        lineIndex += 1;
        await renderLine();
      } finally {
        busy = false;
      }
    }

    letter.addEventListener('click', advance);

    return { arrive };
  }

  window.Theletter.createLetter = createLetter;
})();
