"use client";

import { useEffect, useRef, useState } from "react";
import { Expand, Muted, Pause, Play, Volume } from "./icons";
import { Mark } from "./Logo";

export type VideoSource = { src: string; type: string };

type Props = {
  title: string;
  /** Arquivos locais (MP4/WebM). */
  sources?: VideoSource[];
  /** Vídeo externo (YouTube, Vimeo ou URL de iframe). */
  external?: string;
  poster?: string;
  /** Texto exibido quando ainda não há vídeo. */
  pendingText?: string;
  labels?: { play: string; pause: string; mute: string; unmute: string; fullscreen: string; seek: string };
};

const DEFAULT_LABELS = { play: "Reproduzir", pause: "Pausar", mute: "Silenciar", unmute: "Ativar som", fullscreen: "Tela cheia", seek: "Posição do vídeo" };

function embedUrl(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com") || u.hostname === "youtu.be") {
      const id = u.hostname === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") ?? u.pathname.split("/").pop();
      return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`;
    }
    if (u.hostname.includes("vimeo.com")) {
      const id = u.pathname.split("/").filter(Boolean).pop();
      return `https://player.vimeo.com/video/${id}?autoplay=1&dnt=1`;
    }
    return url;
  } catch {
    return url;
  }
}

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

/** Player próprio e reutilizável: vídeos locais, externos, capa, controles e layout responsivo. */
export function VideoPlayer({ title, sources, external, poster, pendingText, labels = DEFAULT_LABELS }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);

  const hasLocal = !!sources?.length;
  const hasVideo = hasLocal || !!external;

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    const onTime = () => setTime(v.currentTime);
    const onMeta = () => setDur(v.duration);
    const onPlay = () => setPaused(false);
    const onPause = () => setPaused(true);
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("play", onPlay);
    v.addEventListener("pause", onPause);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("play", onPlay);
      v.removeEventListener("pause", onPause);
    };
  }, [started]);

  const start = () => {
    setStarted(true);
    requestAnimationFrame(() => vid.current?.play().catch(() => setPaused(true)));
  };
  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) v.play();
    else v.pause();
  };
  const toggleMute = () => {
    const v = vid.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };
  const full = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };
  const onKey = (e: React.KeyboardEvent) => {
    const v = vid.current;
    if (!v || (e.target as HTMLElement).tagName === "INPUT") return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); toggle(); }
    if (e.key === "ArrowRight") v.currentTime = Math.min(v.duration, v.currentTime + 5);
    if (e.key === "ArrowLeft") v.currentTime = Math.max(0, v.currentTime - 5);
    if (e.key === "m") toggleMute();
    if (e.key === "f") full();
  };

  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <div ref={box} className="player" data-paused={paused} onKeyDown={onKey} role="region" aria-label={title}>
      {started && hasLocal && (
        <video ref={vid} poster={poster} playsInline preload="metadata" onClick={toggle} aria-label={title}>
          {sources!.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
        </video>
      )}
      {started && !hasLocal && external && (
        <iframe src={embedUrl(external)} title={title} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen loading="lazy" />
      )}

      {!started && (
        <div className="player__poster">
          {poster && <img src={poster} alt="" loading="lazy" />}
          {hasVideo ? (
            <button className="player__play" type="button" onClick={start} aria-label={`${labels.play}: ${title}`}>
              <Play />
            </button>
          ) : (
            <div className="player__pending">
              <Mark id="player" />
              <p className="mono small">{pendingText}</p>
            </div>
          )}
        </div>
      )}

      {started && hasLocal && (
        <div className="player__bar">
          <button className="player__btn" type="button" onClick={toggle} aria-label={paused ? labels.play : labels.pause}>
            {paused ? <Play /> : <Pause />}
          </button>
          <input
            className="player__range" type="range" min={0} max={dur || 0} step={0.1} value={time}
            style={{ ["--v" as string]: `${pct}%` }}
            onChange={(e) => { if (vid.current) vid.current.currentTime = Number(e.target.value); }}
            aria-label={labels.seek} aria-valuetext={`${fmt(time)} / ${fmt(dur)}`}
          />
          <span className="player__time">{fmt(time)} / {fmt(dur)}</span>
          <button className="player__btn" type="button" onClick={toggleMute} aria-label={muted ? labels.unmute : labels.mute}>
            {muted ? <Muted /> : <Volume />}
          </button>
          <button className="player__btn" type="button" onClick={full} aria-label={labels.fullscreen}>
            <Expand />
          </button>
        </div>
      )}
    </div>
  );
}
