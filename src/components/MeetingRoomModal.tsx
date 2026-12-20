import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Send,
  Volume2,
  VolumeX,
  Square,
  Check,
  RotateCcw,
  Users,
  MessagesSquare,
  ClipboardCheck,
  Lightbulb,
  Play,
} from "lucide-react";
import { EMPLOYEES, EMPLOYEE_MAP } from "../data/employees";
import type {
  Deliverable,
  EmployeeId,
  MeetingMessage,
  MeetingVerdict,
} from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface MeetingRoomModalProps {
  open: boolean;
  title: string;
  participants: EmployeeId[];
  messages: MeetingMessage[];
  consensus: string;
  nextIdeas: string[];
  suggestedVerdicts: MeetingVerdict[];
  deliverables: Deliverable[];
  busy: boolean;
  autoSpeak: boolean;
  activeSpeakerId: EmployeeId | null;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onClose: () => void;
  onToggleParticipant: (id: EmployeeId) => void;
  onSetParticipants: (ids: EmployeeId[]) => void;
  onToggleAutoSpeak: () => void;
  onSpeakTurn: (key: string, empId: EmployeeId, text: string) => void;
  onSendUserMessage: (text: string) => void;
  onDebateAmongThemselves: () => void;
  onReviewProjects: () => void;
  onProjectDecision: (deliv: Deliverable, decision: "approve" | "reject" | "new") => void;
  onLaunchIdea: (idea: string) => void;
  onConcludeAndSave: () => void;
}

export function MeetingRoomModal({
  open,
  title,
  participants,
  messages,
  consensus,
  nextIdeas,
  suggestedVerdicts,
  deliverables,
  busy,
  autoSpeak,
  activeSpeakerId,
  playingVoiceKey,
  loadingVoiceKey,
  onClose,
  onToggleParticipant,
  onSetParticipants,
  onToggleAutoSpeak,
  onSpeakTurn,
  onSendUserMessage,
  onDebateAmongThemselves,
  onReviewProjects,
  onProjectDecision,
  onLaunchIdea,
  onConcludeAndSave,
}: MeetingRoomModalProps) {
  const [input, setInput] = useState("");
  const [showInviteBar, setShowInviteBar] = useState(false);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  if (!open) return null;

  const readyDeliverables = deliverables.filter((d) => d.done && !d.error);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || busy) return;
    onSendUserMessage(trimmed);
    setInput("");
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="flex h-[min(90vh,820px)] w-full max-w-[1140px] flex-col overflow-hidden rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Sala de reuniones interactiva"
      >
        {/* TOP HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-subtle)] px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[12px] text-[var(--ink-muted)]">
              <span>Sala de reuniones en vivo</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{participants.length} empleados + tú</span>
            </div>
            <h2
              className="truncate text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {title || "Reunión de equipo"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowInviteBar((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer whitespace-nowrap"
            >
              <Users className="h-3.5 w-3.5" />
              Invitados
            </button>
            <button
              type="button"
              onClick={onToggleAutoSpeak}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium cursor-pointer whitespace-nowrap ${
                autoSpeak
                  ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                  : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              Voz de sala: {autoSpeak ? "Activa" : "Silencio"}
            </button>
            <button
              type="button"
              onClick={onConcludeAndSave}
              disabled={busy || messages.length === 0}
              className="rounded-lg border border-[var(--line-subtle)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              Cerrar acuerdo
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] cursor-pointer"
              aria-label="Salir de la sala"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* OPTIONAL PARTICIPANT SELECTOR */}
        {showInviteBar && (
          <div className="border-b border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-5 py-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--ink-muted)]">
              <span>Elige quién entra a la mesa (máx. 6 para debates claros):</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetParticipants(["jefa", "mkt", "web", "vid", "wa", "con"])}
                  className="text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Clientes
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => onSetParticipants(["jefa", "strat", "sys", "ideas", "con", "ctr"])}
                  className="text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Mi empresa
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EMPLOYEES.map((emp) => {
                const inRoom = participants.includes(emp.id);
                return (
                  <button
                    key={emp.id}
                    type="button"
                    onClick={() => onToggleParticipant(emp.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-colors ${
                      inRoom
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--line-subtle)] bg-[var(--surface-panel)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {emp.name} · {emp.shortRole}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* SEATED TABLE STRIP */}
        <div className="flex items-center justify-center gap-3 overflow-x-auto border-b border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-5 py-3">
          {participants.map((id) => {
            const emp = EMPLOYEE_MAP[id];
            if (!emp) return null;
            const speaking = activeSpeakerId === id;
            return (
              <div
                key={id}
                className={`flex shrink-0 flex-col items-center gap-1 rounded-xl border px-2.5 py-1.5 transition-all ${
                  speaking
                    ? "border-[var(--accent)] bg-[var(--surface-panel)] shadow-sm scale-[1.03]"
                    : "border-transparent"
                }`}
              >
                <CharacterAvatar
                  employee={emp}
                  activity={speaking ? "working" : busy ? "thinking" : "idle"}
                  bustOnly
                  size="sm"
                />
                <span className="text-[11px] font-semibold text-[var(--ink-primary)] leading-none">{emp.name}</span>
                <span className="text-[9.5px] text-[var(--ink-muted)] leading-none">
                  {speaking ? "Hablando" : emp.shortRole}
                </span>
              </div>
            );
          })}
          <div className="flex shrink-0 flex-col items-center gap-1 rounded-xl border border-dashed border-[var(--line-subtle)] px-3 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent)]/12 text-[12px] font-bold text-[var(--accent)]">
              Tú
            </div>
            <span className="text-[11px] font-semibold text-[var(--ink-primary)] leading-none">Fundadora</span>
            <span className="text-[9.5px] text-[var(--ink-muted)] leading-none">Apruebas</span>
          </div>
        </div>

        {/* MAIN 2-COLUMN BODY: Live Group Chat + Projects & Decisions */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_340px]">
          {/* LEFT: GROUP CONVERSATION */}
          <div className="flex min-h-0 flex-col border-b lg:border-b-0 lg:border-r border-[var(--line-subtle)]">
            {/* Messages */}
            <div className="office-scroll flex-1 overflow-y-auto px-5 py-4 space-y-3.5">
              {messages.length === 0 && (
                <div className="rounded-xl border border-dashed border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-6 text-center space-y-3">
                  <p className="text-[14.5px] font-medium text-[var(--ink-primary)]">
                    Todos están sentados en la mesa esperando arrancar.
                  </p>
                  <p className="mx-auto max-w-md text-[13px] text-[var(--ink-muted)]">
                    Escríbeles cualquier duda, pídeles que revisen los proyectos actuales para aprobarlos o descartarlos, o déjalos debatir entre ellos para proponer ideas nuevas.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={onDebateAmongThemselves}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13px] font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer disabled:opacity-55"
                    >
                      <MessagesSquare className="h-4 w-4" />
                      Que debatan entre ellos
                    </button>
                    {readyDeliverables.length > 0 && (
                      <button
                        type="button"
                        onClick={onReviewProjects}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] px-4 py-2 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer disabled:opacity-55"
                      >
                        <ClipboardCheck className="h-4 w-4" />
                        Revisar y aprobar proyectos
                      </button>
                    )}
                  </div>
                </div>
              )}

              {messages.map((msg) => {
                if (msg.sender === "system") {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-[90%] rounded-lg bg-[var(--surface-subtle)] px-3 py-1.5 text-center text-[12px] text-[var(--ink-muted)]"
                    >
                      {msg.text}
                    </div>
                  );
                }

                if (msg.sender === "user") {
                  return (
                    <div key={msg.id} className="flex flex-col items-end">
                      <div className="max-w-[82%] rounded-2xl bg-[var(--accent)] px-4 py-2.5 text-[13.5px] leading-relaxed text-white">
                        {msg.text}
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-[var(--ink-muted)] tabular-nums">
                        Tú · {msg.timestamp}
                      </span>
                    </div>
                  );
                }

                const emp = EMPLOYEE_MAP[msg.sender];
                if (!emp) return null;
                const voiceKey = `mtg-${msg.id}`;
                const isPlaying = playingVoiceKey === voiceKey;
                const isLoading = loadingVoiceKey === voiceKey;

                return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <CharacterAvatar employee={emp} bustOnly size="sm" />
                    <div className="min-w-0 flex-1 max-w-[86%]">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px]">
                        <span className="font-semibold text-[var(--ink-primary)]">{emp.name}</span>
                        <span className="text-[var(--ink-muted)]">{emp.shortRole}</span>
                        {msg.replyTo && (
                          <span className="text-[11px] text-[var(--ink-muted)]">
                            → {msg.replyTo}
                          </span>
                        )}
                        <span className="text-[11px] text-[var(--ink-muted)] tabular-nums">{msg.timestamp}</span>
                        <button
                          type="button"
                          onClick={() => onSpeakTurn(voiceKey, emp.id, msg.text)}
                          disabled={isLoading}
                          className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer disabled:opacity-50"
                        >
                          {isPlaying ? <Square className="h-2.5 w-2.5 fill-current" /> : <Volume2 className="h-3 w-3" />}
                          {isLoading ? "Voz..." : isPlaying ? "Detener" : "Escuchar"}
                        </button>
                      </div>
                      <div className="mt-1 rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[var(--ink-primary)]">
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })}

              {busy && (
                <div className="flex items-center gap-2 text-[12.5px] text-[var(--ink-muted)] pl-1">
                  <span>El equipo está conversando y preparando su postura...</span>
                </div>
              )}
              <div ref={feedEndRef} />
            </div>

            {/* Quick Meeting Actions Bar */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line-subtle)] bg-[var(--surface-panel)] px-4 pt-2.5 pb-1">
              <button
                type="button"
                onClick={onDebateAmongThemselves}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <MessagesSquare className="h-3.5 w-3.5" />
                Que sigan debatiendo
              </button>
              {readyDeliverables.length > 0 && (
                <button
                  type="button"
                  onClick={onReviewProjects}
                  disabled={busy}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-50 whitespace-nowrap"
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Revisar proyectos
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => onSendUserMessage("No entendí del todo, explíquenmelo con un ejemplo simple para decidir si lo apruebo.")}
                className="rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                No entendí, explíquenme
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onSendUserMessage("Ese enfoque no me convence del todo. Hablen entre ustedes y propónganme otro proyecto mejor.")}
                className="rounded-lg border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-2.5 py-1.5 text-[12px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                Propongan otro
              </button>
            </div>

            {/* Composer */}
            <form onSubmit={handleSubmit} className="flex items-center gap-2 p-4 pt-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={busy}
                placeholder="Habla con todo el grupo... Ej: Apruebo el primero, explíquenme el precio del segundo"
                className="flex-1 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2.5 text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-xl bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] disabled:opacity-45 cursor-pointer shrink-0"
                aria-label="Enviar al grupo"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* RIGHT: CONSENSUS, PROJECTS APPROVAL BOARD, & NEW IDEAS */}
          <aside className="office-scroll flex flex-col gap-4 overflow-y-auto bg-[var(--surface-canvas)]/60 p-4">
            {/* Live Consensus */}
            <div className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-3.5 space-y-1.5">
              <h3 className="text-[12px] font-semibold text-[var(--ink-muted)]">Acuerdo actual de la mesa</h3>
              <p className="text-[13px] leading-relaxed text-[var(--ink-primary)]">
                {consensus || "Todavía no hay acuerdo. Inicia el debate o revisa los proyectos para acordar con el equipo."}
              </p>
            </div>

            {/* Projects on the table for Approve / Reject / Redo */}
            <div className="space-y-2">
              <h3 className="text-[12px] font-semibold text-[var(--ink-muted)] px-0.5">
                Proyectos en revisión ({readyDeliverables.length})
              </h3>
              {readyDeliverables.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--line-subtle)] p-3 text-[12.5px] text-[var(--ink-muted)]">
                  Aún no hay entregables en la mesa. Puedes debatir y lanzar ideas nuevas desde esta misma sala.
                </div>
              ) : (
                readyDeliverables.slice(0, 8).map((d) => {
                  const rec = suggestedVerdicts.find((v) => v.key === d.key);
                  return (
                    <div
                      key={d.key}
                      className={`rounded-xl border bg-[var(--surface-panel)] p-3 space-y-2 ${
                        d.approved ? "border-emerald-600/50" : "border-[var(--line-subtle)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-[13px] font-semibold text-[var(--ink-primary)]">
                            {d.employeeName} · {d.role}
                          </div>
                          <div className="text-[11px] text-[var(--ink-muted)] truncate">
                            {d.alignedBrand || d.niche || (d.mode === "internal" ? "Empresa interna" : "Proyecto")} ·{" "}
                            {d.approved ? "Aprobado" : "Pendiente"}
                          </div>
                        </div>
                      </div>

                      {rec && (
                        <p className="text-[11.5px] leading-snug text-[var(--ink-muted)]">
                          Sugerencia ({rec.status === "approved" ? "Aprobar" : "Ajustar"}): {rec.note}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onProjectDecision(d, "approve")}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium cursor-pointer disabled:opacity-50 ${
                            d.approved
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-[var(--line-subtle)] text-[var(--ink-primary)] hover:border-emerald-600"
                          }`}
                        >
                          <Check className="h-3 w-3" />
                          {d.approved ? "Aprobado" : "Aprobar"}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onProjectDecision(d, "reject")}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-amber-500 cursor-pointer disabled:opacity-50"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Otro enfoque
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onProjectDecision(d, "new")}
                          className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-subtle)] px-2 py-1 text-[11px] font-medium text-[var(--ink-primary)] hover:border-[var(--accent)] cursor-pointer disabled:opacity-50"
                        >
                          Rehacer
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* New Ideas hatched in this meeting */}
            {nextIdeas.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-[12px] font-semibold text-[var(--ink-muted)] px-0.5 flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5" />
                  Ideas nuevas acordadas
                </h3>
                {nextIdeas.map((idea, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-3 space-y-2"
                  >
                    <p className="text-[12.5px] leading-snug text-[var(--ink-primary)]">{idea}</p>
                    <button
                      type="button"
                      onClick={() => onLaunchIdea(idea)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                    >
                      <Play className="h-2.5 w-2.5 fill-white" />
                      Enviar a revisión de Stacey
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
