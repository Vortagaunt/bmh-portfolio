"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";
import { ALBUMS, PHOTOS, SYNCED, TRACKS, indexLetter, type Track } from "./library";
import { FLOW_ROWS, ROWS, isIndexed, isSplit, type Frame, type Item } from "./nav";
import { BrickGame, type GameApi } from "./BrickGame";
import { MusicQuiz } from "./MusicQuiz";
import type { Player } from "./usePlayer";
import css from "./ipod.module.css";

/* eslint-disable @next/next/no-img-element -- tiny, already-sized art inside a
   scaled screen; next/image (unoptimized here) would only add wrappers */

function fmt(t: number) {
  const s = Number.isFinite(t) && t > 0 ? t : 0;
  return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
}

export function TitleBar({ title, playing, loaded, half }: { title: string; playing: boolean; loaded: boolean; half?: boolean }) {
  return (
    <div className={css.bar} data-half={half || undefined}>
      <span className={css.barState} aria-hidden>
        {loaded && (
          <svg viewBox="0 0 10 10">
            {playing ? <path d="M1.5 .6 9 5 1.5 9.4z" /> : <path d="M1.5 1h2.6v8H1.5zM5.9 1h2.6v8H5.9z" />}
          </svg>
        )}
      </span>
      <span className={css.barTitle}>{title}</span>
      <span className={css.battery} aria-hidden><i /></span>
    </div>
  );
}

/** The drifting picture beside a menu. Several pictures take turns. */
function SidePicture({ art, still }: { art: string[]; still: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (still || art.length < 2) return;
    const id = window.setInterval(() => setN((v) => v + 1), 5000);
    return () => window.clearInterval(id);
  }, [art.length, still]);
  const src = art[n % art.length];
  return (
    <div className={css.side} aria-hidden>
      <img key={src} src={src} alt="" draggable={false} data-odd={n % 2 ? "" : undefined} />
    </div>
  );
}

function Row({ item, on, onPick }: { item: Item; on: boolean; onPick: () => void }) {
  return (
    <div className={css.row} data-on={on || undefined} onClick={onPick}>
      <span className={css.label}><span>{item.label}</span></span>
      {item.value !== undefined ? <span className={css.value}>{item.value}</span> : "go" in item.act && <Chevron />}
    </div>
  );
}

const Chevron = () => (
  <svg className={css.chevron} viewBox="0 0 6 10" aria-hidden><path d="M1 1l4 4-4 4" /></svg>
);

function ScrollBar({ n, top, rows }: { n: number; top: number; rows: number }) {
  if (n <= rows) return null;
  const style = { "--h": rows / n, "--y": top / (n - rows) } as CSSProperties;
  return <div className={css.scroll} style={style} aria-hidden><i /></div>;
}

type ScreenProps = {
  frame: Frame;
  items: Item[];
  player: Player;
  /** Spinning fast enough to show the index letter. */
  fast: boolean;
  scrubbing: boolean;
  volumeUp: boolean;
  flipTracks: Track[] | "loading" | "none";
  still: boolean;
  active: boolean;
  game: RefObject<GameApi | null>;
  onPick: (i: number) => void;
};

export function Screen(p: ScreenProps) {
  const { frame, player } = p;
  const bar = { playing: player.playing, loaded: !!player.track };
  switch (frame.k) {
    case "list": {
      const split = isSplit(frame.id);
      const shown = p.items.slice(frame.top, frame.top + ROWS);
      const art = p.items[frame.sel]?.art;
      return (
        <div className={css.screen} data-split={split || undefined}>
          <TitleBar {...bar} title={frame.title} half={split} />
          <div className={css.list}>
            {shown.map((it, i) => (
              <Row key={frame.top + i} item={it} on={frame.top + i === frame.sel} onPick={() => p.onPick(frame.top + i)} />
            ))}
            <ScrollBar n={p.items.length} top={frame.top} rows={ROWS} />
          </div>
          {split && art && <SidePicture key={art[0] + art.length} art={art} still={p.still} />}
          {p.fast && isIndexed(frame.id) && p.items[frame.sel] && (
            <div className={css.letter} aria-hidden>{indexLetter(p.items[frame.sel].label)}</div>
          )}
        </div>
      );
    }
    case "now":
      return <NowPlaying {...p} />;
    case "flow":
      return <CoverFlow {...p} frame={frame} />;
    case "photos":
      return <Photos frame={frame} bar={bar} onPick={p.onPick} />;
    case "brick":
      return (
        <div className={css.screen}>
          <TitleBar {...bar} title="Brick" />
          <div className={css.body}><BrickGame apiRef={p.game} active={p.active} /></div>
        </div>
      );
    case "quiz":
      return (
        <div className={css.screen}>
          <TitleBar {...bar} title="Music Quiz" />
          <div className={css.body}><MusicQuiz apiRef={p.game} active={p.active} volume={player.volume} onStart={player.pause} /></div>
        </div>
      );
    case "about":
      return (
        <div className={css.screen}>
          <TitleBar {...bar} title="About" />
          <div className={css.about}>
            <strong>Bronx’s iPod</strong>
            <dl>
              <div><dt>Songs</dt><dd>{TRACKS.length}</dd></div>
              <div><dt>Albums</dt><dd>{SYNCED.length}</dd></div>
              <div><dt>Photos</dt><dd>{PHOTOS.length}</dd></div>
              <div><dt>Games</dt><dd>2</dd></div>
            </dl>
            <p>Songs are 30-second previews from Apple.</p>
          </div>
        </div>
      );
  }
}

function NowPlaying({ player, scrubbing, volumeUp }: ScreenProps) {
  const t = player.track;
  const done = player.dur ? player.time / player.dur : 0;
  return (
    <div className={css.screen}>
      <TitleBar title="Now Playing" playing={player.playing} loaded={!!t} />
      {t ? (
        <div className={css.now}>
          <div className={css.nowArt} key={t.src}>
            <img src={t.art} alt="" draggable={false} />
            <img src={t.art} alt="" draggable={false} aria-hidden />
          </div>
          <div className={css.nowText}>
            <strong>{t.title}</strong>
            <span>{t.artist}</span>
            <span>{t.album}</span>
            <small>
              {player.failed ? "This preview won’t play" : `${player.qi + 1} of ${player.queue.length}`}
              {player.shuffle && (
                <svg viewBox="0 0 16 12" aria-label="Shuffle on"><path d="M0 3h3l6 6h4M0 9h3l2-2M7 5l2-2h4M11.5.8 14 3l-2.500 2.200M11.500 6.800 14 9l-2.500 2.200" /></svg>
              )}
              {player.repeat !== "Off" && (
                <svg viewBox="0 0 16 12" aria-label={`Repeat ${player.repeat.toLowerCase()}`}><path d="M2 7V5.500A2.500 2.500 0 0 1 4.500 3H13M11 .8 13.300 3 11 5.200M14 5v1.500A2.500 2.500 0 0 1 11.500 9H3M5 6.800 2.700 9 5 11.200" /></svg>
              )}
              {player.repeat === "One" && <b>1</b>}
            </small>
          </div>
          {volumeUp ? (
            <div className={css.meter} data-kind="volume">
              <svg viewBox="0 0 12 12" aria-hidden><path d="M1 4.200h2L6 1.500v9L3 7.800H1z" /></svg>
              <span className={css.track}><i style={{ transform: `scaleX(${player.volume})` }} /></span>
              <svg viewBox="0 0 12 12" aria-hidden><path d="M0 4.200h2L5 1.500v9L2 7.800H0z" /><path className={css.waves} d="M6.800 4a3 3 0 0 1 0 4M8.400 2.400a5.200 5.200 0 0 1 0 7.200" /></svg>
            </div>
          ) : (
            <div className={css.meter} data-kind={scrubbing ? "scrub" : "time"}>
              <span>{fmt(player.time)}</span>
              <span className={css.track}>
                <i style={{ transform: `scaleX(${done})` }} />
                {scrubbing && <b style={{ left: `${done * 100}%` }} />}
              </span>
              <span>-{fmt(player.dur - player.time)}</span>
            </div>
          )}
        </div>
      ) : (
        <div className={css.empty}>Nothing playing yet</div>
      )}
    </div>
  );
}

function CoverFlow({ frame, player, flipTracks, onPick }: ScreenProps & { frame: Extract<Frame, { k: "flow" }> }) {
  const album = ALBUMS[frame.i];
  return (
    <div className={css.screen}>
      <TitleBar title="Cover Flow" playing={player.playing} loaded={!!player.track} />
      <div className={css.flow} data-flipped={frame.flipped || undefined}>
        {ALBUMS.map((a, i) => {
          const o = i - frame.i;
          if (Math.abs(o) > 6) return null;
          const style = {
            "--x": o === 0 ? 0 : Math.sign(o) * (80 + (Math.abs(o) - 1) * 27),
            "--r": o === 0 ? 0 : o < 0 ? 1 : -1,
            zIndex: 20 - Math.abs(o),
          } as CSSProperties;
          return (
            <div key={a.id} className={css.cover} style={style} data-on={o === 0 || undefined} onClick={() => onPick(i)}>
              <img src={a.cover} alt="" draggable={false} />
              <img src={a.cover} alt="" draggable={false} aria-hidden />
            </div>
          );
        })}
        <div className={css.flowName}>
          <strong>{album.title}</strong>
          <span>{album.artist}</span>
        </div>
        <div className={css.flip} aria-hidden={!frame.flipped}>
          <header>
            <div><strong>{album.title}</strong><span>{album.artist}</span></div>
          </header>
          {Array.isArray(flipTracks) ? (
            <div className={css.flipList}>
              {flipTracks.slice(frame.top, frame.top + FLOW_ROWS).map((t, i) => (
                <div key={t.src} data-on={frame.top + i === frame.sel || undefined} onClick={() => onPick(frame.top + i)}>
                  <span>{t.title}</span>
                </div>
              ))}
              <ScrollBar n={flipTracks.length} top={frame.top} rows={FLOW_ROWS} />
            </div>
          ) : (
            <p>{flipTracks === "loading" ? "Finding songs…" : "No songs from this one yet"}</p>
          )}
        </div>
      </div>
    </div>
  );
}

const COLS = 5;
const GRID_ROWS = 3;

function Photos({ frame, bar, onPick }: { frame: Extract<Frame, { k: "photos" }>; bar: { playing: boolean; loaded: boolean }; onPick: (i: number) => void }) {
  const photo = PHOTOS[frame.i];
  if (frame.full) {
    return (
      <div className={css.screen}>
        <div className={css.photo}>
          <img key={photo.thumb} src={photo.thumb} alt={photo.alt} draggable={false} onClick={() => onPick(frame.i)} />
          <p><span>{photo.title}</span><span>{frame.i + 1} of {PHOTOS.length}</span></p>
        </div>
      </div>
    );
  }
  const rows = Math.ceil(PHOTOS.length / COLS);
  const row = Math.floor(frame.i / COLS);
  const top = Math.min(Math.max(0, row - 1), Math.max(0, rows - GRID_ROWS));
  return (
    <div className={css.screen}>
      <TitleBar {...bar} title="Recent Works" />
      <div className={css.grid}>
        {PHOTOS.slice(top * COLS, (top + GRID_ROWS) * COLS).map((ph, i) => (
          <div key={ph.thumb} data-on={top * COLS + i === frame.i || undefined} onClick={() => onPick(top * COLS + i)}>
            <img src={ph.thumb} alt="" draggable={false} />
          </div>
        ))}
        <p>{photo.title}</p>
      </div>
    </div>
  );
}
