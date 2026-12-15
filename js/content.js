/**
 * content.js — everything the reader can see or hear, in one place.
 *
 * To change wording, edit the text here. To add or remove a sentence of the
 * letter, add or remove an entry in `letter.lines`; the progress report
 * ("ประโยคที่ 3/5") adapts automatically.
 */
window.LETTER_CONTENT = Object.freeze({
  assets: {
    background: './assets/Couple.MP4', // looping background video
    music: './assets/MyBeatingHeart.FLAC',
  },

  /**
   * Timing of the letter, in milliseconds (envelopeScale is a plain factor).
   * The envelope's own choreography is in css/styles.css (--t-* variables).
   */
  animation: {
    envelopeScale: 1,      // slow-motion factor for the envelope and landing: 1.5 = 50% slower
    landMs: 800,           // the paper glides from the envelope to its reading position
    headingRevealMs: 900,  // "To Pang" fades in once the paper has landed
    textRevealMs: 1000,    // a new sentence fades in over this long
    heartRevealMs: 700,    // the heart above the first sentence fades in a little faster than the text
    textBlankMs: 60,       // a beat of empty paper before it starts
    textFadeMs: 300,       // the old text fades out over this long
    pageFadeOutMs: 320,    // the letter fades away before the question page
  },

  cover: {
    title: 'For Pang',
    teaser: 'พี่มีอะไรอยากจะบอกหนูแหละ',
    hint: 'please click the envelope ♡',
    envelopeLabel: 'ซองจดหมาย กดเพื่อเปิด', // read by screen readers only
  },

  letter: {
    greeting: 'To Pang',
    // One tap per entry; each new sentence replaces the previous one.
    // An entry is a string, or { text, style: 'highlight' } for the big pink line.
    lines: [
      'พิมพ์โค้ดมาตั้งหลายบรรทัด',
      'เพิ่งมาเขินเอาตรงบรรทัดนี้แหละ',
      'เวลาเจออะไรน่ารัก ๆ เรามักคิดว่า “อันนี้ต้องส่งให้เธอดู”',
      { text: 'แค่เราชอบเธอนะ', style: 'highlight' },
      'ตั้งแต่นี้ไป พี่ขอดูแลหนูได้มั้ยครับ',
    ],
    nextHint: 'please click ♡',
  },

  question: {
    title: 'เรามาเป็นแฟนกันนะ',
    yes: 'เป็นสิ',
    later: 'ขอคิดก่อนนะ',
  },

  celebration: {
    title: 'เย้ เป็นแฟนกันแล้วนะ',
    text: 'ตอนนี้เธอคงเห็นแล้วว่าเรายิ้มกว้างแค่ไหน',
    callout: 'บอกเราผ่านวิดีโอคอลนี้ด้วยนะ',
  },

  ui: {
    // The music button shows only an icon; these are its tooltip / screen-reader labels.
    musicPlay: 'เปิดเพลง',
    musicPause: 'พักเพลง',
    musicRetry: 'ลองเปิดเพลง',
  },
});
