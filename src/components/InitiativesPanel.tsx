import React from "react";
import { Lightbulb, Volume2, Square, MessageCircle, Play, X } from "lucide-react";
import { EMPLOYEE_MAP } from "../data/employees";
import type { EmployeeId, InitiativeItem } from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface InitiativesPanelProps {
  initiatives: InitiativeItem[];
  autoThinking: boolean;
  thinkingNow: boolean;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onToggleAutoThinking: () => void;
  onRequestInitiative: () => void;
  onSpeak: (key: string, empId: EmployeeId, text: string) => void;
  onApply: (item: InitiativeItem) => void;
  onDismiss: (id: string) => void;
  onChatWith: (empId: EmployeeId) => void;
}

export function InitiativesPanel({
  initiatives,
  autoThinking,
  thinkingNow,
  playingVoiceKey,
  loadingVoiceKey,
  onToggleAutoThinking,
  onRequestInitiative,
  onSpeak,
  onApply,
  onDismiss,
  onChatWith,
}: InitiativesPanelProps) {
  const visible = initiatives.filter((i) => i.status !== "dismissed");

  return (
    <section id="iniciativas" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Iniciativas autónomas del equipo
          </h2>
          <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
            Tus empleados piensan por su cuenta y proponen mejoras para tu empresa, nuevos productos y ajustes de coherencia.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAutoThinking}
            className={`rounded-xl border px-3 py-2 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              autoThinking
                ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                : "border-[var(--line-subtle)] bg-[var(--surface-panel)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Pensar solos: {autoThinking ? "Activo" : "En pausa"}
          </button>
          <button
            type="button"
            onClick={onRequestInitiative}
            disabled={thinkingNow}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {thinkingNow ? "Pensando..." : "Pedir iniciativa"}
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line-subtle)] bg-[var(--surface-panel)] p-8 text-center text-[13.5px] text-[var(--ink-muted)]">
          Pulsa “Pedir iniciativa” o activa “Pensar solos” para que Sofía, Mateo, Stacey o cualquier especialista te proponga una mejora real para tu empresa tecnológica.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visible.slice(0, 6).map((item) => {
            const emp = EMPLOYEE_MAP[item.employeeId];
            if (!emp) return null;
            const voiceKey = `init-${item.id}`;
            const isPlaying = playingVoiceKey === voiceKey;
            const isLoading = loadingVoiceKey === voiceKey;

            return (
              <article
                key={item.id}
                className={`rounded-2xl border bg-[var(--surface-panel)] p-4 flex flex-col justify-between gap-3 ${
                  item.status === "applied" ? "border-emerald-600/45" : "border-[var(--line-subtle)]"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CharacterAvatar employee={emp} bustOnly size="sm" />
                      <div className="min-w-0">
                        <div className="text-[12px] text-[var(--ink-muted)] truncate">
                          {emp.name} · {item.category} · {item.timestamp}
                        </div>
                        <h3 className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDismiss(item.id)}
                      className="rounded-lg p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] cursor-pointer shrink-0"
                      aria-label="Descartar iniciativa"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">{item.proposal}</p>
                  <p className="text-[12.5px] text-[var(--ink-primary)]">
                    <span className="font-semibold">Impacto: </span>
                    <span className="text-[var(--ink-muted)]">{item.impact}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => onSpeak(voiceKey, emp.id, `${item.title}. ${item.proposal} Impacto esperado: ${item.impact}`)}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-50"
                  >
                    {isPlaying ? <Square className="h-3 w-3 fill-current" /> : <Volume2 className="h-3.5 w-3.5" />}
                    {isLoading ? "Audio..." : isPlaying ? "Detener" : "Escuchar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChatWith(emp.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Debatir
                  </button>
                  <button
                    type="button"
                    disabled={item.status === "applied"}
                    onClick={() => onApply(item)}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:bg-emerald-600 cursor-pointer"
                  >
                    <Play className="h-3 w-3 fill-white" />
                    {item.status === "applied" ? "En revisión con Stacey" : "Enviar a Stacey"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
