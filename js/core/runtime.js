/**
 * core/runtime.js
 *
 * Shared foundations every other file builds on:
 *   - the `Theletter` namespace (the only global the app adds, apart from the
 *     two config objects `LETTER_CONTENT` and `LETTER_TRACKING`)
 *   - the user's "reduce motion" preference
 *   - a tiny event bus used to tell the tracker what the reader is doing
 *
 * The app uses classic <script> tags instead of ES modules so the page also
 * works when index.html is opened straight from disk. Load order is therefore
 * significant and is listed in index.html.
 */
(() => {
  'use strict';

  const app = (window.Theletter = window.Theletter || {});

  /** Events other parts of the app can listen to. */
  const EVENT = Object.freeze({
    /** The reader moved: { page, step, steps } */
    PROGRESS: 'theletter:progress',
    /** The reader pressed "yes" (fired once). */
    ACCEPTED: 'theletter:accepted',
  });

  app.events = Object.freeze({
    EVENT,

    /** Announces something happened. `detail` is delivered to every listener. */
    emit(name, detail) {
      document.dispatchEvent(new CustomEvent(name, { detail }));
    },

    /** Calls `handler(detail)` every time `name` is emitted. */
    on(name, handler) {
      document.addEventListener(name, (event) => handler(event.detail));
    },
  });

  /** True when the reader asked their device to minimise animation. */
  app.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** Shorthand for document.getElementById. */
  app.byId = (id) => document.getElementById(id);
})();
