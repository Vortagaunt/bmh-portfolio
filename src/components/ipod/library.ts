import cascadeManifest from "@/data/cascade.json";
import { WORKS } from "@/data/recent-works";

/* Everything that's on the iPod. Songs come from the Cascade Creations
 * manifest (scripts/build-cascade-itunes.mjs); albums and artists are worked
 * out from it, so adding songs there is all it takes. */

export type Track = { title: string; artist: string; album: string; art: string; src: string };

/** Covers picked by hand for Cover Flow. `match` is the tidied album name(s)
 *  each one stands for; the ones with none aren't in the playlist, so their
 *  songs are looked up when the cover is flipped. */
const PICKS: { n: number; title: string; artist: string; match: string[] }[] = [
  { n: 1, title: "Hurry Up Tomorrow", artist: "The Weeknd", match: ["timeless"] },
  { n: 2, title: "GNX", artist: "Kendrick Lamar", match: [] },
  { n: 3, title: "MM..FOOD", artist: "MF DOOM", match: [] },
  { n: 4, title: "IGOR", artist: "Tyler, The Creator", match: [] },
  { n: 5, title: "CHROMAKOPIA", artist: "Tyler, The Creator", match: ["chromakopia"] },
  { n: 6, title: "808s & Heartbreak", artist: "Kanye West", match: ["808s & heartbreak"] },
  { n: 7, title: "Man on the Moon", artist: "Kid Cudi", match: ["man on the moon: the end of day"] },
  { n: 8, title: "Thriller", artist: "Michael Jackson", match: ["thriller"] },
  { n: 9, title: "Donda", artist: "Kanye West", match: ["donda"] },
  { n: 10, title: "Blonde", artist: "Frank Ocean", match: ["blonde"] },
  { n: 11, title: "Ten", artist: "Pearl Jam", match: [] },
  { n: 12, title: "Shake Your Money Maker", artist: "The Black Crowes", match: [] },
  { n: 13, title: "Because the Internet", artist: "Childish Gambino", match: [] },
];

export type Album = { id: number; title: string; artist: string; cover: string; tracks: Track[] };

/** The screen shows art at 150px or so; Apple's 600px source janks on decode. */
const smallArt = (u: string) => u.replace("600x600bb", "300x300bb");

export const TRACKS: Track[] = (cascadeManifest as Track[]).map((t) => ({
  ...t,
  album: t.album || "Unknown Album",
  art: t.art ? smallArt(t.art) : "/images/dali-bear.jpg",
}));

/** "The Weeknd" files under W, as on the real thing. */
export const sortKey = (s: string) => s.replace(/^(the|a|an)\s+/i, "").replace(/^[^\p{L}\p{N}]+/u, "").toLowerCase();
const byName = (a: string, b: string) => sortKey(a).localeCompare(sortKey(b));

/** Letter shown over a list when the wheel is spinning fast. */
export const indexLetter = (s: string) => {
  const c = sortKey(s).normalize("NFD").charAt(0).toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
};

const tidyAlbum = (s: string) =>
  s
    .replace(/\s*[([][^)\]]*(deluxe|anniversary|expanded|bonus|version|remix|edition|feat\.)[^)\]]*[)\]]/gi, "")
    .replace(/\s+-\s+(single|ep)$/i, "")
    .replace(/\s*\+$/, "")
    .replace(/^Thriller 40$/, "Thriller")
    .trim();

/** First-billed artist: "Kanye West & Lil Pump" files under Kanye West. */
const billed = (s: string) => {
  if (s.startsWith("Tyler, The Creator")) return "Tyler, The Creator";
  return s.split(/ & |, | featuring /)[0].replace("JAŸ-Z", "JAY-Z");
};

export const SONGS: Track[] = [...TRACKS].sort((a, b) => byName(a.title, b.title));

export const ALBUMS: Album[] = (() => {
  const groups = new Map<string, { title: string; tracks: Track[] }>();
  for (const t of TRACKS) {
    const title = tidyAlbum(t.album);
    const g = groups.get(title.toLowerCase()) ?? { title, tracks: [] };
    g.tracks.push(t);
    groups.set(title.toLowerCase(), g);
  }
  const out: Omit<Album, "id">[] = [];
  for (const p of PICKS) {
    const tracks = p.match.flatMap((m) => groups.get(m)?.tracks ?? []);
    p.match.forEach((m) => groups.delete(m));
    out.push({ title: p.title, artist: p.artist, cover: `/images/cover-flow/album${p.n}.webp`, tracks });
  }
  for (const g of groups.values()) {
    out.push({ title: g.title, artist: billed(g.tracks[0].artist), cover: g.tracks[0].art, tracks: g.tracks });
  }
  return out
    .sort((a, b) => byName(a.artist, b.artist) || byName(a.title, b.title))
    .map((a, id) => ({ ...a, id }));
})();

/** Albums with songs on board (Cover Flow also shows the hand-picked rest). */
export const SYNCED = ALBUMS.filter((a) => a.tracks.length).sort((a, b) => byName(a.title, b.title));

export const ARTISTS: { name: string; tracks: Track[] }[] = (() => {
  const m = new Map<string, Track[]>();
  for (const t of TRACKS) m.set(billed(t.artist), [...(m.get(billed(t.artist)) ?? []), t]);
  return [...m].map(([name, tracks]) => ({ name, tracks })).sort((a, b) => byName(a.name, b.name));
})();

/* Photos: the Recent Works list. Small copies for the screen are made by
 * scripts/build-ipod-photos.mjs. */
export const PHOTOS = WORKS.map((w) => ({
  title: w.title ?? w.alt,
  alt: w.alt,
  thumb: `/images/ipod/photos/${w.src.split("/").pop()!.replace(/\.\w+$/, "")}.webp`,
  full: w.src,
}));

/** Find an album's 30-second previews through Apple's public search API. */
export async function findAlbum(a: Album): Promise<Track[]> {
  const q = new URLSearchParams({ term: `${a.title} ${a.artist}`, entity: "song", limit: "60", country: "US" });
  const res = await fetch(`https://itunes.apple.com/search?${q}`);
  if (!res.ok) throw new Error(String(res.status));
  type Hit = { trackName?: string; artistName?: string; collectionName?: string; previewUrl?: string; trackNumber?: number; discNumber?: number };
  const { results } = (await res.json()) as { results: Hit[] };
  const plain = (s = "") => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const seen = new Set<string>();
  return results
    .filter((r) => r.previewUrl && r.trackName && plain(tidyAlbum(r.collectionName ?? "")) === plain(a.title) && plain(r.artistName).includes(plain(a.artist)))
    .sort((x, y) => (x.discNumber ?? 1) - (y.discNumber ?? 1) || (x.trackNumber ?? 0) - (y.trackNumber ?? 0))
    .filter((r) => !seen.has(plain(r.trackName)) && seen.add(plain(r.trackName)))
    .map((r) => ({ title: r.trackName!, artist: r.artistName!, album: a.title, art: a.cover, src: r.previewUrl! }));
}
