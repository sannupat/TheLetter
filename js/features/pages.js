/**
 * features/pages.js
 *
 * The card shows exactly one "page" at a time:
 *
 *   cover  →  note  →  ask  →  end
 *   (envelope) (letter) (question) (celebration)
 *
 * This module switches between them and announces every move, so the tracker
 * never has to look at the DOM to know where the reader is.
 */
(() => {
  'use strict';

  const { events, byId, reducedMotion } = window.Theletter;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * @param {object} options
   * @param {HTMLElement} options.card     The card that holds every page.
   * @param {HTMLElement} options.letter   The letter button (focus target on the "note" page).
   * @param {number}      options.steps    How many sentences the letter has.
   * @param {number}      options.fadeOutMs  How long a page takes to fade away in leaveTo().
   */
  function createPages({ card, letter, steps, fadeOutMs }) {
    const pages = document.querySelectorAll('.page');
    let current = 'cover';

    /** Tells listeners where the reader is. `step` = sentences shown so far. */
    function report(step = 0) {
      events.emit(events.EVENT.PROGRESS, { page: current, step, steps });
    }

    /** Shows one page, hides the rest, and reports the move. */
    function show(id) {
      current = id;
      pages.forEach((page) => { page.hidden = page.id !== id; });

      // The "note" page uses a transparent, paper-sized card (see CSS: .card--reading).
      card.classList.remove('card--opening');
      card.classList.toggle('card--reading', id === 'note');

      // Keep keyboard / screen-reader focus on something meaningful.
      const focusTarget = id === 'note' ? letter : byId(id).querySelector('h2');
      if (id !== 'note') focusTarget.tabIndex = -1;
      focusTarget.focus({ preventScroll: true });

      window.scrollTo(0, 0);
      report(0);
    }

    /**
     * Fades the current page away, then shows `id`. Use it when the old page
     * should not just vanish (the letter → the question).
     */
    async function leaveTo(id) {
      const outgoing = byId(current);

      if (!reducedMotion.matches && outgoing.animate) {
        const fade = outgoing.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: fadeOutMs, easing: 'ease-in', fill: 'forwards' },
        );
        // The timer is a safety net: a paused animation (hidden tab) must never trap the reader here.
        await Promise.race([fade.finished.catch(() => {}), wait(fadeOutMs + 150)]);
        fade.cancel();
      }
      show(id);
    }

    return {
      show,
      leaveTo,
      report,
      /** Id of the page on screen: "cover" | "note" | "ask" | "end". */
      get current() { return current; },
    };
  }

  window.Theletter.createPages = createPages;
})();
