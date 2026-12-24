/** Mustangs Win. MUSTANGS stands up letter by letter, WIN drives up under it, and the stadium fills with confetti. */
import { kick } from "../page/time.js";
import { LIVE, inScene } from "../page/stage.js";
import { director, lowerThird } from "../page/build.js";
import { finalePiece } from "../page/finale.js";

const piece = {
  id: "10", slug: "mustangs-win", title: "Mustangs Win", loopAt: 4.2,
  seconds: { full: 12, loop: 8, overlay: 8 },
  use: "Final whistle, home win.",
  marks: "Emblem (LRHS Emblem.svg)",
  keys: { full: [0.46, 1.0, 6.0], loop: [0, 2.7, 5.3], overlay: [0.5, 2.6, 7.35] },
  holds: { full: [[2.6, 11.0]], overlay: [[1.0, 7.0]] },

  full: (S, clock) => finalePiece(S, clock, { top: "MUSTANGS", bottom: "WIN", capTop: 200, capBottom: 262, party: true }, { director, kick, inScene, LIVE, out: 11.1 }),
  overlay: (S, clock) => lowerThird(S, clock, { lines: [{ text: "MUSTANGS", cap: 150 }, { text: "WIN", cap: 134 }], mark: "LRHS Emblem.svg", pop: [S.confetti(150, { seed: 71, colors: [S.T.paper, S.T.paper, S.T.red, S.T.onGreen] }), S.confetti(150, { seed: 72, colors: [S.T.paper, S.T.paper, S.T.red, S.T.onGreen] })] }),
};
export default piece;
