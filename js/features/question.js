/**
 * features/question.js
 *
 * "เรามาเป็นแฟนกันนะ" with its two buttons.
 *   - "yes"  → calls `onYes` (once).
 *   - "later" → playfully slides away twice, then gives up and is disabled.
 */
(() => {
  'use strict';

  const DODGE_LIMIT = 2;
  const DODGE_DISTANCE_PX = 60;

  function createQuestion({ yes, later, onYes }) {
    let dodges = 0;

    /** Slides the "later" button aside (left, then right), then disables it. */
    function dodge() {
      if (dodges >= DODGE_LIMIT) return;
      dodges += 1;

      const roomOnEachSide = (later.parentElement.clientWidth - later.offsetWidth) / 2;
      const distance = Math.min(DODGE_DISTANCE_PX, Math.max(0, roomOnEachSide));
      const direction = dodges === 1 ? -1 : 1;

      later.style.transform = `translateX(${distance * direction}px)`;
      if (dodges === DODGE_LIMIT) later.disabled = true;
    }

    later.addEventListener('click', dodge);
    yes.addEventListener('click', onYes);
  }

  window.Theletter.createQuestion = createQuestion;
})();
