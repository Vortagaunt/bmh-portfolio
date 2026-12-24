/** Countdown to Kickoff, 10 seconds. See page/countdown.js. */
import { countdownFull, countdownOverlay } from "../page/countdown.js";

const piece = {
  id: "16", slug: "countdown-10", title: "Kickoff Countdown, 10 s", loopAt: 2.2,
  seconds: { full: 16.4, loop: 4, overlay: 12.4 },
  use: "The last ten seconds before kickoff. Loop the title, then roll full: 10 lands at 3 s, zero at 13 s.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [2.0, 6.1, 14.4], loop: [0, 1.4, 2.8], overlay: [0.5, 4.4, 9.4] },
  holds: { full: [[1.3, 2.3], [3.1, 11.5], [12.1, 12.5], [13.9, 15.399999999999999]], overlay: [[1.0, 11.200000000000001]] },

  full: (S, clock) => countdownFull(S, clock, 10),
  overlay: (S, clock) => countdownOverlay(S, clock, 10),
};
export default piece;
