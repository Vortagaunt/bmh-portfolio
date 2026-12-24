/** Go Mustangs. The same finish without the score or the confetti: GO lands, MUSTANGS comes up under it. */
import { kick } from "../page/time.js";
import { LIVE, inScene } from "../page/stage.js";
import { director, lowerThird } from "../page/build.js";
import { finalePiece } from "../page/finale.js";

const piece = {
  id: "10-alt", slug: "go-mustangs", title: "Go Mustangs", loopAt: 4.2,
  seconds: { full: 12, loop: 8, overlay: 6 },
  use: "Any time. Works after any result.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.46, 1.0, 6.0], loop: [0, 2.7, 5.3], overlay: [0.5, 2.6, 5.35] },
  holds: { full: [[2.6, 11.0]], overlay: [[1.0, 5.0]] },

  full: (S, clock) => finalePiece(S, clock, { top: "GO", bottom: "MUSTANGS", capTop: 262, capBottom: 204, fromDepth: true }, { director, kick, inScene, LIVE, out: 11.1 }),
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "GO", cap: 134 }, { text: "MUSTANGS", cap: 150 }], mark: "LRHS Emblem.svg" }),
};
export default piece;
