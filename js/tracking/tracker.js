/**
 * tracking/tracker.js
 *
 * Reports the reader's progress to a Google Apps Script web app (see
 * /backend/Code.gs), which writes it to a Google Sheet and emails the sender
 * when the reader presses "yes".
 *
 * What is sent — and nothing else:
 *   session  random id created on page load (not stored, not linked to a person)
 *   seq      1, 2, 3 … so the server can ignore reports that arrive out of order
 *   event    why this report was sent (see EVENTS below)
 *   page     "cover" | "note" | "ask" | "end"
 *   step     how many sentences of the letter have been shown
 *   steps    how many sentences the letter has in total
 *   visible  whether the tab is in the foreground
 *   accepted true once "yes" was pressed
 *
 * No IP address, device details, location or cookies are collected by this file.
 */
(() => {
  'use strict';

  const { events } = window.Theletter;

  const ENDPOINT_PATTERN = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  const DEFAULT_HEARTBEAT_MS = 5000;

  /** The "yes" report triggers the email, so it is worth retrying if the network hiccups. */
  const ACCEPT_MAX_ATTEMPTS = 4;
  const ACCEPT_RETRY_BASE_MS = 1500;

  /** Reasons a report is sent. Must match the list in backend/Code.gs. */
  const EVENTS = Object.freeze({
    PROGRESS: 'progress',     // moved to another page or sentence
    VISIBILITY: 'visibility', // switched tab / locked the phone / came back
    HEARTBEAT: 'heartbeat',   // "still here" ping
    ACCEPTED: 'accepted',     // pressed "yes"
  });

  /** crypto.randomUUID needs a secure context and a recent browser; fall back gracefully. */
  function createSessionId() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  /**
   * @param {object} config
   * @param {string} config.endpoint     The Apps Script web-app URL (ends in /exec).
   * @param {number} [config.heartbeatMs]
   * @param {number} config.steps        Sentences in the letter (for the "3/5" display).
   */
  function createTracker({ endpoint, heartbeatMs = DEFAULT_HEARTBEAT_MS, steps }) {
    const session = createSessionId();
    let sequence = 0;
    let inFlight = 0;
    let accepted = false;
    let position = { page: 'cover', step: 0, steps };

    /** One network call. Resolves true when the browser managed to send it. */
    async function post(event) {
      const body = JSON.stringify({
        session,
        seq: (sequence += 1),
        event,
        page: position.page,
        step: position.step,
        steps: position.steps,
        visible: !document.hidden,
        accepted,
      });

      inFlight += 1;
      try {
        // "no-cors" + a plain-text body avoids the CORS preflight Apps Script cannot answer.
        // `keepalive` lets the request finish even while the page is closing.
        await fetch(endpoint, {
          method: 'POST',
          mode: 'no-cors',
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          keepalive: true,
          body,
        });
        return true;
      } catch {
        return false;
      } finally {
        inFlight -= 1;
      }
    }

    /** Sends the "yes" report, retrying with growing pauses. The server ignores duplicates. */
    async function postAcceptance() {
      for (let attempt = 1; attempt <= ACCEPT_MAX_ATTEMPTS; attempt += 1) {
        if (await post(EVENTS.ACCEPTED)) return;
        await wait(ACCEPT_RETRY_BASE_MS * attempt);
      }
    }

    function start() {
      events.on(events.EVENT.PROGRESS, (detail) => {
        position = detail;
        post(EVENTS.PROGRESS);
      });

      events.on(events.EVENT.ACCEPTED, () => {
        accepted = true;
        postAcceptance();
      });

      document.addEventListener('visibilitychange', () => post(EVENTS.VISIBILITY));
      window.addEventListener('pagehide', () => post(EVENTS.VISIBILITY));

      // Heartbeat: keeps "last seen" fresh. Skipped while hidden or while a request is still pending.
      setInterval(() => {
        if (!document.hidden && inFlight === 0) post(EVENTS.HEARTBEAT);
      }, heartbeatMs);

      post(EVENTS.PROGRESS); // the very first report: "opened the link"
    }

    return { start };
  }

  /**
   * Starts tracking if (and only if) a valid endpoint is configured.
   * A mistake here must never break the letter itself, hence the try/catch.
   */
  function initTracking({ config, steps }) {
    const endpoint = config?.endpoint ?? '';
    if (!ENDPOINT_PATTERN.test(endpoint)) return;

    try {
      createTracker({ endpoint, heartbeatMs: config.heartbeatMs, steps }).start();
    } catch (error) {
      console.warn('Tracking disabled:', error);
    }
  }

  window.Theletter.initTracking = initTracking;
})();
