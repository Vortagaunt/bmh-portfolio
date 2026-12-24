/** Countdown to Kickoff, 60 seconds. See page/countdown.js. */
import { countdownFull, countdownOverlay } from "../page/countdown.js";

const piece = {
  id: "16-60", slug: "countdown-60", title: "Kickoff Countdown, 60 s", loopAt: 2.2,
  seconds: { full: 66.4, overlay: 62.4 },
  use: "The last minute before kickoff. 60 lands at 3 s, zero at 63 s. It uses the same title loop as the 10-second one.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [2.0, 26.1, 64.4], overlay: [0.5, 24.4, 57.4] },
  holds: { full: [[1.3, 2.3], [3.1, 61.5], [62.1, 62.5], [63.9, 65.4]], overlay: [[1.0, 61.199999999999996]] },

  full: (S, clock) => countdownFull(S, clock, 60),
  overlay: (S, clock) => countdownOverlay(S, clock, 60),
};
export default piece;
