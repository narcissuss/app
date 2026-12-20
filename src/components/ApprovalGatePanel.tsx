import React, { useState } from "react";
import {
  Check,
  X,
  Play,
  Volume2,
  Square,
  Globe,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { EMPLOYEE_MAP } from "../data/employees";
import type { EmployeeId, ProjectProposal, StaceyReviewPacket } from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface ApprovalGatePanelProps {
  packet: StaceyReviewPacket | null;
  proposals: ProjectProposal[];
  loading: boolean;
  executing: boolean;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onSpeak: (key: string, empId: EmployeeId, text: string) => void;
  onSetDecision: (id: string, decision: "approved" | "discarded") => void;
  onApproveAll: () => void;
  onDiscardAll: () => void;
  onExecuteApproved: () => void;
  onRequestFresh: (extraNote?: string) => void;
}

const VERDICT_LABEL: Record<ProjectProposal["staceyVerdict"], string> = {
  recommended: "Stacey recomienda mantener",
  review: "Stacey sugiere revisar",
  discard: "Stacey sugiere descartar",
};

export function ApprovalGatePanel({
  packet,
  proposals,
  loading,
  executing,
  playingVoiceKey,
  loadingVoiceKey,
  onSpeak,
  onSetDecision,
  onApproveAll,
  onDiscardAll,
  onExecuteApproved,
  onRequestFresh,
}: ApprovalGatePanelProps) {
  const [note, setNote] = useState("");
  const stacey = EMPLOYEE_MAP.jefa;

  if (loading) {
    return (
      <section
        id="aprobacion"
        className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-panel)] p-6 space-y-3"
      >
        <div className="flex items-center gap-3">
          {stacey && <CharacterAvatar employee={stacey} activity="working" bustOnly size="md" />}
          <div>
            <h2
              className="text-lg font-semibold text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Stacey está revisando las propuestas e investigando en Internet...
            </h2>
            <p className="text-[13px] text-[var(--ink-muted)]">
              Ningún proyecto empezará hasta que ella te los muestre y tú decidas cuáles mantener o descartar.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!packet && proposals.length === 0) return null;

  const approvedCount = proposals.filter((p) => p.decision === "approved").length;
  const pendingCount = proposals.filter((p) => p.decision === "pending").length;
  const discardedCount = proposals.filter((p) => p.decision === "discarded").length;
  const voiceKey = "stacey-gate-intro";
  const isPlaying = playingVoiceKey === voiceKey;
  const isVoiceLoading = loadingVoiceKey === voiceKey;

  return (
    <section
      id="aprobacion"
      className="rounded-2xl border border-[var(--accent)]/40 bg-[var(--surface-panel)] p-5 space-y-5"
    >
      {/* Header: Stacey presenting reviewed projects to the Founder */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line-subtle)] pb-4">
        <div className="flex items-start gap-3.5 max-w-3xl">
          {stacey && <CharacterAvatar employee={stacey} bustOnly size="md" />}
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--ink-muted)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Bandeja de aprobación · Nada inicia sin tu permiso</span>
              {packet?.updatedAt && <span>· {packet.updatedAt}</span>}
            </div>
            <h2
              className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Revisión de Stacey para tu decisión
            </h2>
            {packet?.intro && (
              <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">{packet.intro}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {packet?.intro && (
            <button
              type="button"
              onClick={() => onSpeak(voiceKey, "jefa", packet.intro)}
              disabled={isVoiceLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] px-3 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-50"
            >
              {isPlaying ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
              {isVoiceLoading ? "Voz..." : isPlaying ? "Detener" : "Escuchar a Stacey"}
            </button>
          )}
        </div>
      </div>

      {/* Real Web Research Sources found by Stacey */}
      {packet && (packet.researchNote || packet.sources.length > 0) && (
        <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink-primary)]">
            <Globe className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Investigación en Internet consultada por Stacey</span>
          </div>
          {packet.researchNote && (
            <p className="text-[12.5px] leading-relaxed text-[var(--ink-muted)] line-clamp-4">
              {packet.researchNote}
            </p>
          )}
          {packet.sources.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {packet.sources.map((src, idx) => (
                <a
                  key={idx}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--accent)] hover:underline max-w-[260px] truncate"
                >
                  <ExternalLink className="h-3 w-3 shrink-0" />
                  <span className="truncate">{src.title || src.url.replace(/^https?:\/\//, "")}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Proposal Cards */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {proposals.map((prop) => {
          const emp = EMPLOYEE_MAP[prop.employeeId];
          const isApproved = prop.decision === "approved";
          const isDiscarded = prop.decision === "discarded";

          return (
            <div
              key={prop.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                isApproved
                  ? "border-emerald-600/55 bg-emerald-500/[0.04]"
                  : isDiscarded
                    ? "border-[var(--line-subtle)] bg-[var(--surface-canvas)]/55 opacity-65"
                    : "border-[var(--line-subtle)] bg-[var(--surface-canvas)]"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {emp && <CharacterAvatar employee={emp} bustOnly size="sm" />}
                    <div className="min-w-0">
                      <div className="text-[11.5px] text-[var(--ink-muted)] truncate">
                        {emp?.name || prop.employeeId} · {VERDICT_LABEL[prop.staceyVerdict]}
                      </div>
                      <h3 className={`text-[14.5px] font-semibold text-[var(--ink-primary)] ${isDiscarded ? "line-through" : ""}`}>
                        {prop.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <p className="text-[13px] leading-relaxed text-[var(--ink-muted)]">{prop.summary}</p>
                <p className="text-[12.5px] leading-snug text-[var(--ink-primary)]">
                  <span className="font-semibold">Opinión de Stacey: </span>
                  <span className="text-[var(--ink-muted)]">{prop.staceyReview}</span>
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--line-subtle)] pt-2.5">
                <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                  {isApproved ? "Mantener (aprobado)" : isDiscarded ? "Descartado" : "Esperando tu decisión"}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={executing}
                    onClick={() => onSetDecision(prop.id, "discarded")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                      isDiscarded
                        ? "border-red-500 bg-red-500 text-white"
                        : "border-[var(--line-subtle)] bg-[var(--surface-panel)] text-[var(--ink-primary)] hover:border-red-500"
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                    Descartar
                  </button>
                  <button
                    type="button"
                    disabled={executing}
                    onClick={() => onSetDecision(prop.id, "approved")}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer transition-colors disabled:opacity-50 ${
                      isApproved
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-[var(--line-subtle)] bg-[var(--surface-panel)] text-[var(--ink-primary)] hover:border-emerald-600"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mantener
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Executive Decision Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line-subtle)] pt-4">
        <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--ink-muted)] tabular-nums">
          <span>
            {approvedCount} aprobados · {pendingCount} pendientes · {discardedCount} descartados
          </span>
          <button
            type="button"
            onClick={onApproveAll}
            disabled={executing}
            className="text-[var(--accent)] font-medium hover:underline cursor-pointer"
          >
            Mantener todos
          </button>
          <span>·</span>
          <button
            type="button"
            onClick={onDiscardAll}
            disabled={executing}
            className="hover:text-[var(--ink-primary)] hover:underline cursor-pointer"
          >
            Descartar todos
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Nota para otras propuestas..."
            className="flex-1 sm:w-[210px] rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3 py-2 text-[12.5px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="button"
            disabled={executing}
            onClick={() => {
              onRequestFresh(note.trim() || undefined);
              setNote("");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] px-3 py-2 text-[12.5px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Otras propuestas
          </button>
          <button
            type="button"
            disabled={executing || approvedCount === 0}
            onClick={onExecuteApproved}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            {executing ? "Ejecutando..." : `Aprobar y arrancar (${approvedCount})`}
          </button>
        </div>
      </div>
    </section>
  );
}
