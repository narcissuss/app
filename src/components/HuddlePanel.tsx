import React, { useState } from "react";
import { Users, MessageSquare, Clock, Volume2, Square } from "lucide-react";
import { EMPLOYEE_MAP } from "../data/employees";
import type { ActivityLogItem, EmployeeId, HuddleRecord } from "../types";
import { CharacterAvatar } from "./CharacterAvatar";

interface HuddlePanelProps {
  huddles: HuddleRecord[];
  activityLog: ActivityLogItem[];
  huddleLoading: boolean;
  playingVoiceKey: string | null;
  loadingVoiceKey: string | null;
  onSpeak: (key: string, empId: EmployeeId, text: string) => void;
  onStartHuddle: (topic?: string) => void;
  onSelectEmployee: (id: EmployeeId) => void;
}

export function HuddlePanel({
  huddles,
  activityLog,
  huddleLoading,
  playingVoiceKey,
  loadingVoiceKey,
  onSpeak,
  onStartHuddle,
  onSelectEmployee,
}: HuddlePanelProps) {
  const [topic, setTopic] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartHuddle(topic.trim() || undefined);
    setTopic("");
  };

  return (
    <section id="reuniones" className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      {/* Real Team Huddles */}
      <div className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2
              className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Reuniones del equipo
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
              Convoca a tus empleados a la sala de juntas para debatir, acordar y escuchar sus opiniones.
            </p>
          </div>
          <Users className="h-5 w-5 text-[var(--ink-muted)] shrink-0" />
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap gap-2">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Tema para abrir la sala. Ej: revisar proyectos y decidir qué aprobamos"
            className="flex-1 min-w-[200px] rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2 text-[13.5px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={huddleLoading}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-[13.5px] font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-55 transition-colors cursor-pointer whitespace-nowrap"
          >
            {huddleLoading ? "Abriendo sala..." : "Entrar a la sala"}
          </button>
        </form>

        <div className="mt-5 space-y-4">
          {huddles.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--line-subtle)] p-6 text-center text-[13.5px] text-[var(--ink-muted)]">
              Aún no hay reuniones registradas. Pulsa “Iniciar reunión” para ver a tus empleados caminar a la mesa y debatir tu empresa de verdad.
            </div>
          ) : (
            huddles.slice(0, 3).map((huddle) => (
              <div
                key={huddle.id}
                className="rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[14.5px] font-semibold text-[var(--ink-primary)]">{huddle.title}</h3>
                  <span className="text-[12px] text-[var(--ink-muted)] tabular-nums">{huddle.timestamp}</span>
                </div>

                <div className="space-y-2.5">
                  {huddle.turns.map((turn, idx) => {
                    const emp = EMPLOYEE_MAP[turn.employeeId];
                    if (!emp) return null;
                    const voiceKey = `hud-${huddle.id}-${idx}`;
                    const isPlaying = playingVoiceKey === voiceKey;
                    const isLoading = loadingVoiceKey === voiceKey;
                    return (
                      <div key={idx} className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectEmployee(emp.id)}
                          className="cursor-pointer shrink-0 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                          title={`Hablar con ${emp.name}`}
                        >
                          <CharacterAvatar employee={emp} bustOnly size="sm" />
                        </button>
                        <div className="min-w-0 flex-1 text-[13.5px] leading-relaxed">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[var(--ink-primary)]">{emp.name}</span>
                            <span className="text-[11.5px] text-[var(--ink-muted)]">{emp.shortRole}</span>
                            <button
                              type="button"
                              onClick={() => onSpeak(voiceKey, emp.id, turn.message)}
                              disabled={isLoading}
                              className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer disabled:opacity-50"
                            >
                              {isPlaying ? <Square className="h-2.5 w-2.5 fill-current" /> : <Volume2 className="h-3 w-3" />}
                              {isLoading ? "Voz..." : isPlaying ? "Detener" : "Escuchar"}
                            </button>
                          </div>
                          <p className="text-[var(--ink-muted)]">{turn.message}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[var(--line-subtle)] pt-2.5 text-[13px] text-[var(--ink-primary)]">
                  <span className="font-semibold">Acuerdo: </span>
                  <span className="text-[var(--ink-muted)]">{huddle.takeaway}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Live Activity Feed ("Vida en la oficina") */}
      <div className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2
              className="text-lg font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Vida en la oficina
            </h2>
            <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
              Movimientos, pausas de café y entregas recientes del equipo.
            </p>
          </div>
          <Clock className="h-5 w-5 text-[var(--ink-muted)] shrink-0" />
        </div>

        <div className="office-scroll mt-4 max-h-[380px] space-y-3 overflow-y-auto pr-1">
          {activityLog.map((item) => {
            const emp = item.employeeId ? EMPLOYEE_MAP[item.employeeId] : null;
            return (
              <div
                key={item.id}
                className="flex items-start gap-2.5 border-b border-[var(--line-subtle)] pb-2.5 last:border-b-0 last:pb-0"
              >
                {emp ? (
                  <button
                    type="button"
                    onClick={() => onSelectEmployee(emp.id)}
                    className="cursor-pointer shrink-0 rounded-full"
                    title={`Hablar con ${emp.name}`}
                  >
                    <CharacterAvatar employee={emp} bustOnly size="sm" />
                  </button>
                ) : (
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                    <MessageSquare className="h-4 w-4" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-[13px] font-semibold text-[var(--ink-primary)]">
                      {item.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--ink-muted)] tabular-nums">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12.5px] leading-snug text-[var(--ink-muted)]">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
