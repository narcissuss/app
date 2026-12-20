import React, { useEffect, useRef, useState } from "react";
import { X, Send, Coffee, Laptop, Users, FileText, Volume2, VolumeX, Square, Lightbulb } from "lucide-react";
import { ZONE_LABELS } from "../data/employees";
import type { ChatMessage, Deliverable, EmployeeConfig, RuntimeEmployee, ZoneId } from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface EmployeeDrawerProps {
  employee: EmployeeConfig | null;
  runtime: RuntimeEmployee | null;
  messages: ChatMessage[];
  deliverables: Deliverable[];
  sending: boolean;
  autoSpeak: boolean;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onToggleAutoSpeak: () => void;
  onSpeakMessage: (key: string, text: string) => void;
  onRequestIdea: () => void;
  onClose: () => void;
  onSendMessage: (text: string) => void;
  onMoveToZone: (zone: ZoneId) => void;
  onRunSoloTask: () => void;
  onJumpToDeliverable: (key: string) => void;
}

export function EmployeeDrawer({
  employee,
  runtime,
  messages,
  deliverables,
  sending,
  autoSpeak,
  playingVoiceKey,
  loadingVoiceKey,
  onToggleAutoSpeak,
  onSpeakMessage,
  onRequestIdea,
  onClose,
  onSendMessage,
  onMoveToZone,
  onRunSoloTask,
  onJumpToDeliverable,
}: EmployeeDrawerProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, employee?.id]);

  if (!employee || !runtime) return null;

  const latestDeliverable = deliverables.find((d) => d.employeeId === employee.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || sending) return;
    onSendMessage(trimmed);
    setInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-[460px] flex-col border-l border-[var(--line-subtle)] bg-[var(--surface-panel)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Conversar con ${employee.name}`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line-subtle)] p-5">
          <div className="flex items-center gap-3.5 min-w-0">
            <CharacterAvatar employee={employee} activity={runtime.activity} bustOnly size="lg" />
            <div className="min-w-0">
              <h2
                className="text-xl font-semibold tracking-tight text-[var(--ink-primary)] truncate"
                style={{ fontFamily: "var(--font-display)" }}
              >
                {employee.name}
              </h2>
              <p className="text-[13px] text-[var(--ink-muted)] truncate">
                {employee.role} · {ZONE_LABELS[runtime.zone]}
              </p>
              <p className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                Voz: {employee.voiceStyle} · Energía <span className="tabular-nums font-medium text-[var(--ink-primary)]">{runtime.energy}%</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleAutoSpeak}
              title={autoSpeak ? "Desactivar voz automática" : "Activar voz automática"}
              className={`rounded-lg p-2 transition-colors cursor-pointer ${
                autoSpeak
                  ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]"
              }`}
              aria-label={autoSpeak ? "Voz automática activa" : "Activar voz automática"}
            >
              {autoSpeak ? <Volume2 className="h-4.5 w-4.5" /> : <VolumeX className="h-4.5 w-4.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
              aria-label="Cerrar panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Bio & quick movement controls */}
        <div className="border-b border-[var(--line-subtle)] px-5 py-3.5 space-y-3">
          <p className="text-[13.5px] leading-relaxed text-[var(--ink-muted)]">{employee.bio}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onMoveToZone("desk")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                runtime.zone === "desk"
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Laptop className="h-3.5 w-3.5" />
              Escritorio
            </button>
            <button
              type="button"
              onClick={() => onMoveToZone("coffee")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                runtime.zone === "coffee"
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Coffee className="h-3.5 w-3.5" />
              Café
            </button>
            <button
              type="button"
              onClick={() => onMoveToZone("meeting")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                runtime.zone === "meeting"
                  ? "border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]"
                  : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Juntas
            </button>
            <button
              type="button"
              onClick={onRequestIdea}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Iniciativa
            </button>
            {latestDeliverable ? (
              <button
                type="button"
                onClick={() => {
                  onJumpToDeliverable(latestDeliverable.key);
                  onClose();
                }}
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <FileText className="h-3.5 w-3.5" />
                Entregable
              </button>
            ) : (
              !employee.boss && (
                <button
                  type="button"
                  onClick={onRunSoloTask}
                  className="ml-auto rounded-lg bg-[var(--accent)] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[var(--accent-hover)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Asignar
                </button>
              )
            )}
          </div>
        </div>

        {/* Conversation history */}
        <div className="office-scroll flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {messages.length === 0 && (
            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-3.5 text-[13.5px] leading-relaxed text-[var(--ink-primary)] space-y-2">
              <div className="flex items-center justify-between text-[11px] font-medium text-[var(--ink-muted)]">
                <span>{employee.name}</span>
                <button
                  type="button"
                  onClick={() => onSpeakMessage(`greet-${employee.id}`, employee.greeting)}
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Escuchar saludo
                </button>
              </div>
              <p>{employee.greeting}</p>
            </div>
          )}

          {messages.map((msg) => {
            const voiceKey = `msg-${msg.id}`;
            const isPlaying = playingVoiceKey === voiceKey;
            const isLoading = loadingVoiceKey === voiceKey;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.from === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap ${
                    msg.from === "user"
                      ? "bg-[var(--accent)] text-white"
                      : "border border-[var(--line-subtle)] bg-[var(--surface-canvas)] text-[var(--ink-primary)]"
                  }`}
                >
                  {msg.text || (msg.streaming ? "..." : "")}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-[var(--line-subtle)] pt-1.5 text-[11px]">
                      {msg.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--accent)] hover:underline max-w-[220px] truncate"
                        >
                          {src.title || src.url.replace(/^https?:\/\//, "")}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 px-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
                  <span>
                    {msg.from === "user" ? "Tú" : employee.name} · {msg.timestamp}
                  </span>
                  {msg.from === "bot" && !msg.streaming && msg.text && (
                    <button
                      type="button"
                      onClick={() => onSpeakMessage(voiceKey, msg.text)}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1 font-medium text-[var(--accent)] hover:underline cursor-pointer disabled:opacity-50"
                    >
                      {isPlaying ? (
                        <>
                          <Square className="h-2.5 w-2.5 fill-current" />
                          Detener
                        </>
                      ) : isLoading ? (
                        "Generando voz..."
                      ) : (
                        <>
                          <Volume2 className="h-3 w-3" />
                          Escuchar
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        {/* Quick prompts */}
        <div className="border-t border-[var(--line-subtle)] px-5 pt-3 pb-2">
          <div className="office-scroll flex gap-1.5 overflow-x-auto pb-1">
            {employee.quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                disabled={sending}
                onClick={() => onSendMessage(qp)}
                className="rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[11.5px] text-[var(--ink-muted)] hover:border-[var(--accent)] hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[var(--line-subtle)] p-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Escríbele a ${employee.name}...`}
            disabled={sending}
            className="flex-1 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-45 transition-colors cursor-pointer shrink-0"
            aria-label="Enviar mensaje"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
}
