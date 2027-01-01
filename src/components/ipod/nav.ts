import { ALBUMS, ARTISTS, PHOTOS, SONGS, SYNCED, TRACKS, type Track } from "./library";
import type { Repeat } from "./usePlayer";

/* The iPod's menus: a stack of screens, and what each list holds. */

export type Frame =
  | { k: "list"; id: string; title: string; sel: number; top: number }
  | { k: "flow"; i: number; flipped: boolean; sel: number; top: number }
  | { k: "photos"; i: number; full: boolean }
  | { k: "now" | "brick" | "quiz" | "about" };

export type Act =
  | { go: Frame }
  | { play: Track[]; at: number; shuffle?: boolean }
  | { set: "shuffle" | "repeat" | "clicker" };

export type Item = { label: string; value?: string; act: Act; art?: string[] };
export type Settings = { shuffle: boolean; repeat: Repeat; clicker: boolean; loaded: Track | undefined };

/** Rows that fit under the title bar. */
export const ROWS = 9;
export const FLOW_ROWS = 6;

const list = (id: string, title: string): Frame => ({ k: "list", id, title, sel: 0, top: 0 });
const songs = (t: Track[]): Item[] => t.map((x, at) => ({ label: x.title, act: { play: t, at } }));

const BEAR = "/images/dali-bear.jpg";
const BRICK = "/images/ipod/brick.svg";
const covers = SYNCED.filter((a) => a.cover.startsWith("/")).map((a) => a.cover);
const works = PHOTOS.filter((_, i) => i % 3 === 1).map((p) => p.thumb);
const FLOW_START = Math.max(0, ALBUMS.findIndex((a) => a.title === "Donda"));

/** Lists that show a picture on the right half of the screen. */
export const isSplit = (id: string) => ["root", "music", "playlists", "extras", "settings"].includes(id);
/** Lists long enough, and alphabetical, to show a letter on a fast spin. */
export const isIndexed = (id: string) => ["songs", "artists", "albums"].includes(id);

export const ROOT = list("root", "iPod");

export function itemsFor(id: string, s: Settings): Item[] {
  const [kind, arg] = id.split(":");
  switch (kind) {
    case "root":
      return [
        { label: "Music", act: { go: list("music", "Music") }, art: covers },
        { label: "Photos", act: { go: { k: "photos", i: 0, full: false } }, art: works },
        { label: "Extras", act: { go: list("extras", "Extras") }, art: [BRICK] },
        { label: "Settings", act: { go: list("settings", "Settings") }, art: [BEAR] },
        { label: "Shuffle Songs", act: { play: TRACKS, at: 0, shuffle: true }, art: [...covers].reverse() },
        ...(s.loaded ? [{ label: "Now Playing", act: { go: { k: "now" } as Frame }, art: [s.loaded.art] }] : []),
      ];
    case "music":
      return [
        { label: "Cover Flow", act: { go: { k: "flow", i: FLOW_START, flipped: false, sel: 0, top: 0 } }, art: covers },
        { label: "Playlists", act: { go: list("playlists", "Playlists") }, art: [BEAR] },
        { label: "Artists", act: { go: list("artists", "Artists") }, art: covers.slice(1) },
        { label: "Albums", act: { go: list("albums", "Albums") }, art: covers.slice(2) },
        { label: "Songs", act: { go: list("songs", "Songs") }, art: covers.slice(3) },
      ];
    case "playlists":
      return [{ label: "Cascade Creations", act: { go: list("playlist", "Cascade Creations") }, art: [BEAR] }];
    case "playlist":
      return songs(TRACKS);
    case "songs":
      return songs(SONGS);
    case "albums":
      return SYNCED.map((a) => ({ label: a.title, act: { go: list(`album:${a.id}`, a.title) } }));
    case "album":
      return songs(ALBUMS[Number(arg)].tracks);
    case "artists":
      return ARTISTS.map((a, i) => ({ label: a.name, act: { go: list(`artist:${i}`, a.name) } }));
    case "artist":
      return songs(ARTISTS[Number(arg)].tracks);
    case "extras":
      return [
        { label: "Brick", act: { go: { k: "brick" } }, art: [BRICK] },
        { label: "Music Quiz", act: { go: { k: "quiz" } }, art: covers.slice(4) },
      ];
    case "settings":
      return [
        { label: "About", act: { go: { k: "about" } }, art: [BEAR] },
        { label: "Shuffle", value: s.shuffle ? "On" : "Off", act: { set: "shuffle" }, art: [BEAR] },
        { label: "Repeat", value: s.repeat, act: { set: "repeat" }, art: [BEAR] },
        { label: "Clicker", value: s.clicker ? "On" : "Off", act: { set: "clicker" }, art: [BEAR] },
      ];
    default:
      return [];
  }
}

export type Nav = {
  stack: Frame[];
  /** The screen sliding away, and which way. */
  prev: Frame | null;
  dir: 1 | -1;
  seq: number;
  /** Goes up once per move of the highlight; the clicker listens to it. */
  ticks: number;
};

export const START: Nav = { stack: [ROOT], prev: null, dir: 1, seq: 0, ticks: 0 };

export type NavAction =
  | { t: "step"; d: number; n: number }
  | { t: "pick"; i: number }
  | { t: "push"; frame: Frame }
  | { t: "pop" }
  | { t: "home" }
  | { t: "flip"; on: boolean }
  | { t: "photo"; full: boolean }
  | { t: "settled" };

const clamp = (v: number, n: number) => Math.min(n - 1, Math.max(0, v));
const scrolled = (top: number, sel: number, rows: number) => (sel < top ? sel : sel >= top + rows ? sel - rows + 1 : top);

function moved(f: Frame, to: (sel: number) => number): Frame {
  if (f.k === "list") {
    const sel = to(f.sel);
    return { ...f, sel, top: scrolled(f.top, sel, ROWS) };
  }
  if (f.k === "flow" && f.flipped) {
    const sel = to(f.sel);
    return { ...f, sel, top: scrolled(f.top, sel, FLOW_ROWS) };
  }
  if (f.k === "flow" || f.k === "photos") return { ...f, i: to(f.i) };
  return f;
}
const place = (f: Frame) => (f.k === "list" || (f.k === "flow" && f.flipped) ? f.sel : f.k === "flow" || f.k === "photos" ? f.i : 0);

export function navReducer(s: Nav, a: NavAction): Nav {
  const cur = s.stack[s.stack.length - 1];
  const swap = (f: Frame): Nav => ({ ...s, stack: [...s.stack.slice(0, -1), f] });
  const leave = (stack: Frame[], dir: 1 | -1): Nav => ({ ...s, stack, prev: cur, dir, seq: s.seq + 1 });
  switch (a.t) {
    case "step": {
      if (!a.n) return s;
      const f = moved(cur, (v) => clamp(v + a.d, a.n));
      return place(f) === place(cur) ? s : { ...swap(f), ticks: s.ticks + 1 };
    }
    case "pick":
      return swap(moved(cur, () => a.i));
    case "push":
      return leave([...s.stack, a.frame], 1);
    case "pop":
      return s.stack.length > 1 ? leave(s.stack.slice(0, -1), -1) : s;
    case "home":
      return s.stack.length > 1 ? leave([s.stack[0]], -1) : s;
    case "flip":
      return cur.k === "flow" ? swap({ ...cur, flipped: a.on, sel: 0, top: 0 }) : s;
    case "photo":
      return cur.k === "photos" ? swap({ ...cur, full: a.full }) : s;
    case "settled":
      return s.prev ? { ...s, prev: null } : s;
  }
}
