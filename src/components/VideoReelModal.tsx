import React, { useEffect, useState } from "react";
import { X, Play, Pause, Download, ChevronLeft, ChevronRight, Music2 } from "lucide-react";
import type { VideoStoryboard } from "../types";
import { buildStandaloneReelHtml } from "../utils/reelExporter";

interface VideoReelModalProps {
  storyboard: VideoStoryboard | null;
  agencyName: string;
  onClose: () => void;
}

export function VideoReelModal({ storyboard, agencyName, onClose }: VideoReelModalProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setSceneIdx(0);
    setElapsed(0);
    setPlaying(true);
  }, [storyboard]);

  useEffect(() => {
    if (!storyboard || !playing || storyboard.scenes.length === 0) return;
    const current = storyboard.scenes[sceneIdx];
    const duration = Math.max(2, current?.durationSec || 5);

    const id = window.setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 0.1;
        if (next >= duration) {
          setSceneIdx((idx) => (idx + 1) % storyboard.scenes.length);
          return 0;
        }
        return next;
      });
    }, 100);

    return () => window.clearInterval(id);
  }, [storyboard, playing, sceneIdx]);

  if (!storyboard || storyboard.scenes.length === 0) return null;

  const scene = storyboard.scenes[sceneIdx];
  const duration = Math.max(2, scene.durationSec || 5);
  const progressPct = Math.min(100, (elapsed / duration) * 100);

  const handleDownload = () => {
    const html = buildStandaloneReelHtml(storyboard, agencyName);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Vera_Reel_${(storyboard.niche || storyboard.title).replace(/[^\wáéíóúñ]+/gi, "_")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="grid w-full max-w-[820px] grid-cols-1 gap-6 rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-6 shadow-2xl md:grid-cols-[310px_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 9:16 Vertical Reel Preview */}
        <div
          className="relative mx-auto flex aspect-[9/16] w-full max-w-[300px] flex-col justify-between overflow-hidden rounded-2xl p-5 text-white shadow-xl"
          style={{
            background: `linear-gradient(155deg, ${scene.bgFrom || "#1e1b4b"}, ${scene.bgTo || "#312e81"})`,
          }}
        >
          {/* Ambient motion scrim */}
          <div
            key={sceneIdx}
            className="anim-kenburns pointer-events-none absolute inset-0 opacity-30"
            style={{
              background: `radial-gradient(circle at 70% 25%, ${scene.accent || "#fff"}, transparent 60%)`,
            }}
          />

          {/* Progress Bars */}
          <div className="relative z-10">
            <div className="flex gap-1">
              {storyboard.scenes.map((_, i) => (
                <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                  <div
                    className="h-full bg-white transition-[width] duration-100 ease-linear"
                    style={{
                      width: i < sceneIdx ? "100%" : i > sceneIdx ? "0%" : `${progressPct}%`,
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-white/85">
              <span>{scene.label}</span>
              <span className="tabular-nums">
                {sceneIdx + 1}/{storyboard.scenes.length}
              </span>
            </div>
          </div>

          {/* Center Kinetic Text */}
          <div className="relative z-10 my-auto space-y-4">
            <h3
              className="text-[26px] font-bold leading-[1.12] tracking-tight"
              style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
            >
              {scene.headline}
            </h3>
            <p className="rounded-xl bg-black/35 px-3.5 py-2.5 text-[12.5px] leading-relaxed backdrop-blur-sm">
              “{scene.voiceover}”
            </p>
          </div>

          {/* Footer CTA & Playback */}
          <div className="relative z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setElapsed(0);
                  setSceneIdx((idx) => (idx - 1 + storyboard.scenes.length) % storyboard.scenes.length);
                }}
                className="rounded-lg bg-white/15 p-2 hover:bg-white/25 transition-colors cursor-pointer"
                aria-label="Escena anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="rounded-lg bg-white/20 p-2 hover:bg-white/30 transition-colors cursor-pointer"
                aria-label={playing ? "Pausar" : "Reproducir"}
              >
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setElapsed(0);
                  setSceneIdx((idx) => (idx + 1) % storyboard.scenes.length);
                }}
                className="rounded-lg bg-white/15 p-2 hover:bg-white/25 transition-colors cursor-pointer"
                aria-label="Siguiente escena"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span
              className="rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#111] truncate max-w-[140px]"
              style={{ backgroundColor: scene.accent || "#ffffff" }}
            >
              {storyboard.cta}
            </span>
          </div>
        </div>

        {/* Right Side Details */}
        <div className="flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] text-[var(--ink-muted)]">
                  Estudio de video · Vera {storyboard.niche ? `· ${storyboard.niche}` : ""}
                </p>
                <h2
                  className="mt-0.5 text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
                  style={{ fontFamily: "var(--font-display)" }}
                >
                  {storyboard.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
                aria-label="Cerrar estudio de video"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[13px] text-[var(--ink-muted)]">
              <Music2 className="h-4 w-4 shrink-0" />
              <span>Ambiente musical: {storyboard.musicMood}</span>
            </div>

            {/* Scene selector list */}
            <div className="office-scroll max-h-[290px] space-y-2 overflow-y-auto pr-1">
              {storyboard.scenes.map((sc, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setSceneIdx(idx);
                    setElapsed(0);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                    idx === sceneIdx
                      ? "border-[var(--accent)] bg-[var(--accent)]/6"
                      : "border-[var(--line-subtle)] hover:bg-[var(--surface-canvas)]"
                  }`}
                >
                  <div className="flex items-center justify-between text-[12px] font-semibold text-[var(--ink-primary)]">
                    <span>
                      {idx + 1}. {sc.label}
                    </span>
                    <span className="tabular-nums text-[var(--ink-muted)] font-normal">{sc.durationSec}s</span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-[var(--ink-muted)]">{sc.visualNote}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--line-subtle)] pt-4">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="h-4 w-4" />
              Descargar reel interactivo (.html)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
