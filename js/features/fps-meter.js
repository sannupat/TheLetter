/**
 * features/fps-meter.js
 *
 * Developer aid: open the page with ?fps=1 to see a live frame-rate counter.
 */
(() => {
  'use strict';

  function initFpsMeter() {
    if (new URLSearchParams(location.search).get('fps') !== '1') return;

    const meter = document.createElement('output');
    meter.className = 'fps-meter';
    document.body.append(meter);

    let windowStart = 0;
    let frames = 0;

    function tick(now) {
      if (!windowStart) windowStart = now;
      else frames += 1;

      if (now - windowStart >= 1000) {
        meter.textContent = `${Math.round((frames * 1000) / (now - windowStart))} fps`;
        windowStart = now;
        frames = 0;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  window.Theletter.initFpsMeter = initFpsMeter;
})();
