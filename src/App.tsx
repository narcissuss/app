import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Sun, Moon, Play, Users, RotateCcw, MessageCircle, Volume2, Square, Building2, Briefcase, Globe } from "lucide-react";
import { AlignmentBanner } from "./components/AlignmentBanner";
import { ApprovalGatePanel } from "./components/ApprovalGatePanel";
import { CharacterAvatar } from "./components/CharacterAvatar";
import { DeliverableCard } from "./components/DeliverableCard";
import { EmployeeDrawer } from "./components/EmployeeDrawer";
import { HuddlePanel } from "./components/HuddlePanel";
import { InitiativesPanel } from "./components/InitiativesPanel";
import { MeetingRoomModal } from "./components/MeetingRoomModal";
import { VideoReelModal } from "./components/VideoReelModal";
import { VirtualOffice } from "./components/VirtualOffice";
import {
  AMBIENT_EXCHANGES,
  EMPLOYEES,
  EMPLOYEE_MAP,
  ZONE_LABELS,
  ZONE_SPOTS,
} from "./data/employees";
import type {
  ActivityLogItem,
  AgencyBrief,
  CampaignAlignment,
  ChatMessage,
  Deliverable,
  EmployeeId,
  HuddleRecord,
  InitiativeItem,
  MeetingActionType,
  MeetingMessage,
  MeetingVerdict,
  ProjectProposal,
  RuntimeEmployee,
  StaceyReviewPacket,
  VideoStoryboard,
  WorkMode,
  ZoneId,
} from "./types";
import {
  alignTeamCampaign,
  chatWithEmployee,
  generateEmployeeInitiative,
  generateVideoStoryboard,
  proposeProjectsForApproval,
  reviseDeliverable,
  runEmployeeWork,
  runMeetingTurn,
} from "./utils/api";
import { playEmployeeVoice, playEmployeeVoiceAndWait, stopVoice, subscribeVoice } from "./utils/voice";

const STORAGE_KEY = "stacey_co_office_v3";

const DEFAULT_BRIEF: AgencyBrief = {
  agencyName: "Stacey & Co.",
  services:
    "páginas web, sistemas de control, contabilidad, menús digitales, reservas, invitaciones digitales y soluciones tecnológicas a medida",
  nichesText: "restaurante, barbería, clínica dental",
  brief:
    "Consolidar muestras profesionales coherentes, demostrar que nos adaptamos al mercado y cerrar 3 clientes nuevos este mes",
};

function nowTime(): string {
  return new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
}

function makeInitialRuntime(): Record<EmployeeId, RuntimeEmployee> {
  const map = {} as Record<EmployeeId, RuntimeEmployee>;
  EMPLOYEES.forEach((emp, i) => {
    map[emp.id] = {
      id: emp.id,
      zone: "desk",
      pos: { ...emp.deskPos },
      facingLeft: emp.deskPos.x > 65,
      activity: "idle",
      statusText: "Disponible",
      bubble: null,
      monitorText: "",
      energy: 86 + ((i * 7) % 13),
    };
  });
  return map;
}

export default function App() {
  const saved = useMemo(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const [workMode, setWorkMode] = useState<WorkMode>(saved?.workMode === "internal" ? "internal" : "client");
  const [brief, setBrief] = useState<AgencyBrief>(saved?.brief || DEFAULT_BRIEF);
  const [selectedAreas, setSelectedAreas] = useState<Record<EmployeeId, boolean>>(() => {
    const initial = {} as Record<EmployeeId, boolean>;
    EMPLOYEES.forEach((e) => {
      if (!e.boss) initial[e.id] = saved?.selectedAreas?.[e.id] ?? true;
    });
    return initial;
  });

  const [nightMode, setNightMode] = useState<boolean>(Boolean(saved?.nightMode));
  const [autoSpeak, setAutoSpeak] = useState<boolean>(Boolean(saved?.autoSpeak));
  const [autoThinking, setAutoThinking] = useState<boolean>(Boolean(saved?.autoThinking));
  const [useWebSearch, setUseWebSearch] = useState<boolean>(saved?.useWebSearch !== false);
  const [employeesState, setEmployeesState] = useState<Record<EmployeeId, RuntimeEmployee>>(makeInitialRuntime);
  const [reviewPacket, setReviewPacket] = useState<StaceyReviewPacket | null>(saved?.reviewPacket || null);
  const [proposals, setProposals] = useState<ProjectProposal[]>(Array.isArray(saved?.proposals) ? saved.proposals : []);
  const [proposing, setProposing] = useState(false);
  const [alignment, setAlignment] = useState<CampaignAlignment | null>(saved?.alignment || null);
  const [aligning, setAligning] = useState(false);
  const [deliverables, setDeliverables] = useState<Deliverable[]>(saved?.deliverables || []);
  const [initiatives, setInitiatives] = useState<InitiativeItem[]>(saved?.initiatives || []);
  const [thinkingNow, setThinkingNow] = useState(false);
  const [chatByEmployee, setChatByEmployee] = useState<Record<string, ChatMessage[]>>(saved?.chatByEmployee || {});
  const [huddles, setHuddles] = useState<HuddleRecord[]>(saved?.huddles || []);
  const [activityLog, setActivityLog] = useState<ActivityLogItem[]>(() => [
    {
      id: "boot",
      employeeId: "jefa",
      title: "Oficina lista",
      detail: "Equipo alineado para soluciones web, control, contabilidad, menús, reservas e invitaciones digitales.",
      timestamp: nowTime(),
      kind: "system",
    },
  ]);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<EmployeeId | null>(null);
  const [isWorkingBatch, setIsWorkingBatch] = useState(false);
  const [batchMessage, setBatchMessage] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [revisingKey, setRevisingKey] = useState<string | null>(null);
  const [huddleLoading, setHuddleLoading] = useState(false);
  const [producingReelKey, setProducingReelKey] = useState<string | null>(null);
  const [activeStoryboard, setActiveStoryboard] = useState<VideoStoryboard | null>(null);
  const [deliverableFilter, setDeliverableFilter] = useState<"all" | "approved" | "web" | "internal">("all");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [playingVoiceKey, setPlayingVoiceKey] = useState<string | null>(null);
  const [loadingVoiceKey, setLoadingVoiceKey] = useState<string | null>(null);

  // Live Interactive Group Meeting Room State
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState("Sala de reuniones · Equipo");
  const [meetingParticipants, setMeetingParticipants] = useState<EmployeeId[]>(["jefa", "mkt", "web", "con", "strat"]);
  const [meetingMessages, setMeetingMessages] = useState<MeetingMessage[]>([]);
  const [meetingConsensus, setMeetingConsensus] = useState("");
  const [meetingIdeas, setMeetingIdeas] = useState<string[]>([]);
  const [meetingVerdicts, setMeetingVerdicts] = useState<MeetingVerdict[]>([]);
  const [meetingAutoSpeak, setMeetingAutoSpeak] = useState(false);
  const [meetingSpeakerId, setMeetingSpeakerId] = useState<EmployeeId | null>(null);
  const meetingMessagesRef = useRef<MeetingMessage[]>([]);
  meetingMessagesRef.current = meetingMessages;

  const employeesStateRef = useRef(employeesState);
  employeesStateRef.current = employeesState;
  const briefRef = useRef(brief);
  briefRef.current = brief;
  const alignmentRef = useRef(alignment);
  alignmentRef.current = alignment;
  const workModeRef = useRef(workMode);
  workModeRef.current = workMode;
  const deliverablesRef = useRef(deliverables);
  deliverablesRef.current = deliverables;
  const useWebSearchRef = useRef(useWebSearch);
  useWebSearchRef.current = useWebSearch;
  const timersRef = useRef<number[]>([]);

  // Subscribe to global single-channel voice playback state
  useEffect(() => subscribeVoice((p, l) => {
    setPlayingVoiceKey(p);
    setLoadingVoiceKey(l);
  }), []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", nightMode);
  }, [nightMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          workMode,
          brief,
          selectedAreas,
          nightMode,
          autoSpeak,
          autoThinking,
          useWebSearch,
          reviewPacket,
          proposals,
          alignment,
          deliverables: deliverables.filter((d) => d.done),
          initiatives: initiatives.slice(0, 10),
          chatByEmployee,
          huddles: huddles.slice(0, 6),
        })
      );
    } catch {
      // ignore storage quota
    }
  }, [workMode, brief, selectedAreas, nightMode, autoSpeak, autoThinking, useWebSearch, reviewPacket, proposals, alignment, deliverables, initiatives, chatByEmployee, huddles]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      stopVoice();
    };
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const addLog = useCallback((entry: Omit<ActivityLogItem, "id" | "timestamp">) => {
    setActivityLog((prev) => [
      { ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, timestamp: nowTime() },
      ...prev.slice(0, 32),
    ]);
  }, []);

  const handleSpeak = useCallback(async (key: string, empId: EmployeeId, text: string) => {
    setGlobalError(null);
    try {
      await playEmployeeVoice(key, empId, text);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "No se pudo reproducir la voz.");
    }
  }, []);

  const parsedNiches = useMemo(() => {
    const list = brief.nichesText
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .slice(0, 4);
    return list.length ? list : ["restaurante", "barbería", "clínica dental"];
  }, [brief.nichesText]);

  const setEmployeeBubble = useCallback(
    (id: EmployeeId, text: string | null, durationMs = 3600) => {
      setEmployeesState((prev) => ({
        ...prev,
        [id]: { ...prev[id], bubble: text },
      }));
      if (text && durationMs > 0) {
        schedule(() => {
          setEmployeesState((prev) =>
            prev[id]?.bubble === text ? { ...prev, [id]: { ...prev[id], bubble: null } } : prev
          );
        }, durationMs);
      }
    },
    [schedule]
  );

  const moveEmployeeToZone = useCallback(
    (id: EmployeeId, zone: ZoneId, customBubble?: string, spotIndex?: number) => {
      const emp = EMPLOYEE_MAP[id];
      if (!emp) return;

      const targetPos =
        zone === "desk"
          ? { ...emp.deskPos }
          : ZONE_SPOTS[zone][(spotIndex ?? Math.floor(Math.random() * ZONE_SPOTS[zone].length)) % ZONE_SPOTS[zone].length];

      setEmployeesState((prev) => {
        const cur = prev[id];
        return {
          ...prev,
          [id]: {
            ...cur,
            zone,
            facingLeft: targetPos.x < cur.pos.x,
            pos: targetPos,
            activity: "walking",
            statusText: `Yendo a ${ZONE_LABELS[zone].toLowerCase()}`,
            bubble: customBubble ?? cur.bubble,
          },
        };
      });

      schedule(() => {
        setEmployeesState((prev) => {
          const cur = prev[id];
          if (cur.activity === "working") return prev;
          return {
            ...prev,
            [id]: {
              ...cur,
              activity: zone === "coffee" ? "coffee" : zone === "meeting" ? "chatting" : "idle",
              statusText: ZONE_LABELS[zone],
              energy: zone === "coffee" ? Math.min(100, cur.energy + 8) : cur.energy,
            },
          };
        });
      }, 1700);
    },
    [schedule]
  );

  // Trigger a real autonomous thought/initiative from an employee
  const triggerInitiative = useCallback(
    async (preferredEmpId?: EmployeeId) => {
      if (thinkingNow) return;
      setThinkingNow(true);
      setGlobalError(null);

      const empId = preferredEmpId;
      if (empId) setEmployeeBubble(empId, "Pensando una mejora...", 4200);

      try {
        const summary = deliverablesRef.current
          .filter((d) => d.done && !d.error)
          .slice(0, 5)
          .map((d) => `${d.employeeName} (${d.role}): ${d.content.slice(0, 200)}`)
          .join("\n");

        const result = await generateEmployeeInitiative({
          employeeId: empId,
          agencyName: briefRef.current.agencyName,
          services: briefRef.current.services,
          niches: parsedNiches,
          brief: briefRef.current.brief,
          alignment: alignmentRef.current,
          deliverablesSummary: summary,
        });

        const item: InitiativeItem = {
          id: `init-${Date.now()}`,
          timestamp: nowTime(),
          status: "new",
          ...result,
        };

        setInitiatives((prev) => [item, ...prev.slice(0, 9)]);
        setEmployeeBubble(item.employeeId, `Idea: ${item.title}`, 5200);
        addLog({
          employeeId: item.employeeId,
          title: `${EMPLOYEE_MAP[item.employeeId]?.name || "Equipo"} propuso una iniciativa`,
          detail: item.title,
          kind: "initiative",
        });
      } catch (err) {
        setGlobalError(err instanceof Error ? err.message : "No se pudo generar una iniciativa.");
      } finally {
        setThinkingNow(false);
      }
    },
    [addLog, parsedNiches, setEmployeeBubble, thinkingNow]
  );

  // Ambient living office loop (walking, coffee, corridor banter)
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (huddleLoading) return;
      const state = employeesStateRef.current;
      const idleEmployees = EMPLOYEES.filter(
        (e) => state[e.id]?.activity === "idle" || state[e.id]?.activity === "coffee" || state[e.id]?.activity === "done"
      );
      if (!idleEmployees.length) return;

      const roll = Math.random();
      if (roll < 0.28 && idleEmployees.length >= 2) {
        const exchange = AMBIENT_EXCHANGES[Math.floor(Math.random() * AMBIENT_EXCHANGES.length)];
        const [aId, aLine, bId, bLine] = exchange as [EmployeeId, string, EmployeeId, string];
        if (state[aId]?.activity !== "working" && state[bId]?.activity !== "working") {
          setEmployeeBubble(aId, aLine, 4200);
          schedule(() => {
            setEmployeeBubble(bId, bLine, 4200);
            addLog({
              employeeId: aId,
              title: `${EMPLOYEE_MAP[aId].name} y ${EMPLOYEE_MAP[bId].name}`,
              detail: `“${aLine}” — “${bLine}”`,
              kind: "social",
            });
          }, 1900);
        }
        return;
      }

      const actor = idleEmployees[Math.floor(Math.random() * idleEmployees.length)];
      const actorState = state[actor.id];
      if (!actorState) return;

      if (actorState.zone !== "desk" && Math.random() < 0.65) {
        moveEmployeeToZone(actor.id, "desk", "De vuelta al puesto");
        schedule(() => setEmployeeBubble(actor.id, null), 2400);
      } else if (actorState.zone === "desk" && Math.random() < 0.42) {
        const targetZone: ZoneId = Math.random() < 0.48 ? "coffee" : Math.random() < 0.5 ? "lounge" : "window";
        const phrase = actor.breakPhrases[Math.floor(Math.random() * actor.breakPhrases.length)];
        moveEmployeeToZone(actor.id, targetZone, phrase);
        schedule(() => setEmployeeBubble(actor.id, null), 3600);
      } else {
        const phrase = actor.idlePhrases[Math.floor(Math.random() * actor.idlePhrases.length)];
        setEmployeeBubble(actor.id, phrase, 3400);
      }
    }, 5200);

    return () => window.clearInterval(interval);
  }, [addLog, huddleLoading, moveEmployeeToZone, schedule, setEmployeeBubble]);

  // Optional Autonomous Self-Thinking loop (every 45s while toggled on)
  useEffect(() => {
    if (!autoThinking) return;
    const id = window.setInterval(() => {
      if (!isWorkingBatch && !huddleLoading && !thinkingNow) {
        const candidates: EmployeeId[] = ["strat", "sys", "jefa", "mkt", "ideas", "con"];
        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        triggerInitiative(chosen);
      }
    }, 45000);
    return () => window.clearInterval(id);
  }, [autoThinking, huddleLoading, isWorkingBatch, thinkingNow, triggerInitiative]);

  const upsertDeliverable = useCallback((next: Deliverable) => {
    setDeliverables((prev) => {
      const idx = prev.findIndex((d) => d.key === next.key);
      if (idx === -1) {
        return next.employeeId === "jefa" ? [next, ...prev] : [...prev, next];
      }
      const copy = [...prev];
      copy[idx] = next;
      return copy;
    });
  }, []);

  const executeTask = useCallback(
    async (
      empId: EmployeeId,
      options?: {
        key?: string;
        niche?: string;
        mode?: WorkMode;
        alignment?: CampaignAlignment | null;
        teamDeliverables?: Array<{ label: string; content: string }>;
      }
    ): Promise<string | null> => {
      const emp = EMPLOYEE_MAP[empId];
      if (!emp) return null;
      const modeToUse = options?.mode || workModeRef.current;
      const alignToUse = options?.alignment !== undefined ? options.alignment : alignmentRef.current;
      const key = options?.key || `${modeToUse}-${emp.id}`;
      const currentBrief = briefRef.current;

      const matchedBrand =
        modeToUse === "client" && options?.niche && alignToUse?.nicheProfiles
          ? alignToUse.nicheProfiles.find((np) =>
              np.niche.toLowerCase().includes(options.niche!.toLowerCase())
            )?.brandName
          : modeToUse === "internal"
            ? currentBrief.agencyName
            : undefined;

      setEmployeesState((prev) => ({
        ...prev,
        [empId]: {
          ...prev[empId],
          zone: "desk",
          pos: { ...emp.deskPos },
          facingLeft: emp.deskPos.x > 65,
          activity: "working",
          statusText: options?.niche ? `Creando para ${options.niche}` : "Trabajando...",
          bubble: empId === "jefa" ? "Auditando coherencia..." : matchedBrand ? `Para ${matchedBrand}` : "Trabajando...",
          monitorText: "",
        },
      }));

      upsertDeliverable({
        key,
        employeeId: emp.id,
        employeeName: emp.name,
        role: emp.role,
        color: emp.color,
        mode: modeToUse,
        niche: options?.niche,
        alignedBrand: matchedBrand,
        content: "",
        html: emp.html,
        done: false,
        approved: false,
        updatedAt: nowTime(),
      });

      try {
        const finalResult = await runEmployeeWork(
          {
            employeeId: emp.id,
            mode: modeToUse,
            agencyName: currentBrief.agencyName,
            services: currentBrief.services,
            niches: parsedNiches,
            brief: currentBrief.brief,
            niche: options?.niche,
            useWebSearch: useWebSearchRef.current,
            alignment: alignToUse,
            teamDeliverables: options?.teamDeliverables,
          },
          (partial) => {
            setEmployeesState((prev) => ({
              ...prev,
              [empId]: { ...prev[empId], monitorText: partial.slice(-70) },
            }));
            upsertDeliverable({
              key,
              employeeId: emp.id,
              employeeName: emp.name,
              role: emp.role,
              color: emp.color,
              mode: modeToUse,
              niche: options?.niche,
              alignedBrand: matchedBrand,
              content: partial,
              html: emp.html,
              done: false,
              approved: false,
              updatedAt: nowTime(),
            });
          }
        );

        upsertDeliverable({
          key,
          employeeId: emp.id,
          employeeName: emp.name,
          role: emp.role,
          color: emp.color,
          mode: modeToUse,
          niche: options?.niche,
          alignedBrand: matchedBrand,
          content: finalResult.text,
          sources: finalResult.sources,
          html: emp.html,
          done: true,
          approved: false,
          updatedAt: nowTime(),
        });

        const celebration = emp.donePhrases[Math.floor(Math.random() * emp.donePhrases.length)];
        setEmployeesState((prev) => ({
          ...prev,
          [empId]: {
            ...prev[empId],
            activity: "done",
            statusText: "Entregó ✓",
            bubble: celebration,
            monitorText: "",
            energy: Math.max(45, prev[empId].energy - 4),
          },
        }));

        addLog({
          employeeId: empId,
          title: `${emp.name} entregó ${emp.shortRole.toLowerCase()}`,
          detail: matchedBrand ? `Alineado con ${matchedBrand}.` : modeToUse === "internal" ? "Mejora interna lista." : "Disponible en entregables.",
          kind: "done",
        });

        schedule(() => {
          setEmployeesState((prev) =>
            prev[empId]?.activity === "done"
              ? { ...prev, [empId]: { ...prev[empId], activity: "idle", bubble: null, statusText: "Disponible" } }
              : prev
          );
        }, 4200);

        return finalResult.text;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "No se pudo completar el trabajo.";
        setGlobalError(msg);
        upsertDeliverable({
          key,
          employeeId: emp.id,
          employeeName: emp.name,
          role: emp.role,
          color: emp.color,
          mode: modeToUse,
          niche: options?.niche,
          alignedBrand: matchedBrand,
          content: "",
          html: emp.html,
          done: true,
          approved: false,
          error: msg,
          updatedAt: nowTime(),
        });
        setEmployeesState((prev) => ({
          ...prev,
          [empId]: { ...prev[empId], activity: "error", statusText: "Con error", bubble: "Tuve un error", monitorText: "" },
        }));
        return null;
      }
    },
    [addLog, parsedNiches, schedule, upsertDeliverable]
  );

  // Step 1 (Mandatory Gate): Stacey investigates online, reviews proposals, and presents them to the Founder.
  // NOTHING executes until the Founder explicitly approves proposals in ApprovalGatePanel.
  const handleProposeWithStacey = async (
    extraInstruction?: string,
    overrideBrief?: string,
    overrideMode?: WorkMode
  ) => {
    if (proposing || isWorkingBatch) return;
    const modeToUse = overrideMode || workMode;
    const goalText = (overrideBrief ?? brief.brief).trim();
    if (!goalText) {
      setBatchMessage("Escribe primero el objetivo de la jornada.");
      return;
    }
    if (overrideBrief) setBrief((b) => ({ ...b, brief: overrideBrief }));
    if (overrideMode) setWorkMode(overrideMode);

    const selectedEmployeeIds = EMPLOYEES.filter((e) => !e.boss && selectedAreas[e.id]).map((e) => e.id);
    if (!selectedEmployeeIds.length) {
      setBatchMessage("Elige al menos un área para que Stacey revise propuestas.");
      return;
    }

    setGlobalError(null);
    setProposing(true);
    setBatchMessage(
      useWebSearch
        ? "Stacey está investigando en Internet y revisando las propuestas para tu aprobación..."
        : "Stacey está revisando las propuestas para tu aprobación..."
    );
    setEmployeeBubble("jefa", "Revisando propuestas para ti...", 5500);
    window.setTimeout(() => {
      document.getElementById("aprobacion")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);

    try {
      const res = await proposeProjectsForApproval({
        mode: modeToUse,
        agencyName: brief.agencyName,
        services: brief.services,
        niches: parsedNiches,
        brief: goalText,
        selectedEmployeeIds,
        useWebSearch,
        extraInstruction,
      });
      setReviewPacket({
        intro: res.intro,
        researchNote: res.researchNote,
        sources: res.sources,
        updatedAt: res.updatedAt || nowTime(),
      });
      setProposals(res.proposals.map((p) => ({ ...p, decision: "pending" })));
      setBatchMessage("Stacey ya revisó las propuestas. Decide cuáles mantener o descartar antes de arrancar.");
      setEmployeeBubble("jefa", "Listo, te muestro mis recomendaciones", 4500);
      addLog({
        employeeId: "jefa",
        title: "Bandeja lista para tu aprobación",
        detail: `${res.proposals.length} propuestas revisadas por Stacey${res.sources.length ? ` con ${res.sources.length} fuentes web` : ""}.`,
        kind: "system",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Stacey no pudo preparar las propuestas.";
      setGlobalError(msg);
      setBatchMessage(msg);
    } finally {
      setProposing(false);
    }
  };

  // Step 2: Execute ONLY the proposals explicitly approved by the Founder.
  const handleExecuteApprovedProposals = async () => {
    if (isWorkingBatch || proposing) return;
    const approved = proposals.filter((p) => p.decision === "approved");
    if (!approved.length) {
      setBatchMessage("Marca al menos un proyecto como “Mantener” para arrancarlo.");
      return;
    }

    const modeToUse = approved[0].mode || workMode;
    const goalText = brief.brief.trim();

    setGlobalError(null);
    setIsWorkingBatch(true);
    setDeliverables([]);

    // Phase 1: Align the approved scope around ONE shared Plan Maestro
    setAligning(true);
    setBatchMessage(`Fase 1/3 · Alineando el Plan Maestro para tus ${approved.length} proyectos aprobados...`);
    setEmployeeBubble("jefa", "Alineando lo aprobado...", 5000);
    setEmployeeBubble("strat", "Definiendo prioridades...", 5000);

    let sharedAlignment: CampaignAlignment | null = null;
    try {
      sharedAlignment = await alignTeamCampaign({
        mode: modeToUse,
        agencyName: brief.agencyName,
        services: brief.services,
        niches: parsedNiches,
        brief: `${goalText}\nProyectos aprobados por la Fundadora: ${approved.map((p) => p.title).join("; ")}`,
      });
      setAlignment(sharedAlignment);
      addLog({
        employeeId: "jefa",
        title: "Plan Maestro acordado",
        detail: sharedAlignment.headline,
        kind: "huddle",
      });
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "No se pudo crear el Plan Maestro.");
    } finally {
      setAligning(false);
    }

    // Phase 2: Parallel execution ONLY for Founder-approved proposals
    setBatchMessage(`Fase 2/3 · Ejecutando ${approved.length} proyectos aprobados...`);
    const queue = [...approved];
    const collected: Array<{ label: string; content: string }> = [];

    const worker = async () => {
      while (queue.length) {
        const next = queue.shift();
        if (!next) break;
        const result = await executeTask(next.employeeId, {
          key: next.key,
          niche: next.niche,
          mode: next.mode,
          alignment: sharedAlignment,
        });
        if (result) {
          const emp = EMPLOYEE_MAP[next.employeeId];
          collected.push({
            label: next.niche ? `${emp.role} (${next.niche})` : emp.role,
            content: result.slice(0, 1400),
          });
        }
      }
    };

    await Promise.all([worker(), worker(), worker()]);

    // Phase 3: Stacey executive audit & coherence check
    if (collected.length > 0) {
      setBatchMessage("Fase 3/3 · Stacey está auditando coherencia y preparando el dictamen...");
      await executeTask("jefa", {
        key: `${modeToUse}-jefa`,
        mode: modeToUse,
        alignment: sharedAlignment,
        teamDeliverables: collected,
      });
      setBatchMessage("Listo. Solo se ejecutaron los proyectos que tú aprobaste.");
    } else {
      setBatchMessage("No se completaron entregables. Revisa el error mostrado.");
    }

    setIsWorkingBatch(false);
  };

  const buildMeetingDeliverablesSummary = useCallback(() => {
    return deliverablesRef.current
      .filter((d) => d.done && !d.error)
      .slice(0, 8)
      .map((d) => ({
        key: d.key,
        label: `${d.employeeName} · ${d.role}${d.niche ? ` (${d.niche})` : ""}${d.alignedBrand ? ` [${d.alignedBrand}]` : ""}`,
        status: d.approved ? "aprobado" : "pendiente",
        excerpt: d.content.replace(/\s+/g, " ").slice(0, 260),
      }));
  }, []);

  const executeMeetingTurn = useCallback(
    async (
      action: MeetingActionType,
      opts?: { userMessage?: string; decisionContext?: string; participantsOverride?: EmployeeId[] }
    ) => {
      if (huddleLoading) return;
      const activeParts = opts?.participantsOverride || meetingParticipants;
      setGlobalError(null);
      setHuddleLoading(true);

      const currentHistory = meetingMessagesRef.current;
      let nextHistory = currentHistory;

      if (action === "user" && opts?.userMessage) {
        const userMsg: MeetingMessage = {
          id: `mu-${Date.now()}`,
          sender: "user",
          text: opts.userMessage,
          timestamp: nowTime(),
        };
        nextHistory = [...currentHistory, userMsg];
        setMeetingMessages(nextHistory);
      } else if (action === "decision" && opts?.decisionContext) {
        const sysMsg: MeetingMessage = {
          id: `ms-${Date.now()}`,
          sender: "system",
          text: opts.decisionContext,
          timestamp: nowTime(),
        };
        nextHistory = [...currentHistory, sysMsg];
        setMeetingMessages(nextHistory);
      }

      try {
        const res = await runMeetingTurn({
          action,
          participantIds: activeParts,
          mode: workModeRef.current,
          agencyName: briefRef.current.agencyName,
          services: briefRef.current.services,
          niches: parsedNiches,
          brief: briefRef.current.brief,
          alignment: alignmentRef.current,
          deliverablesSummary: buildMeetingDeliverablesSummary(),
          messages: nextHistory.map((m) => ({ sender: m.sender, text: m.text })),
          userMessage: opts?.userMessage,
          decisionContext: opts?.decisionContext,
        });

        if (res.title) setMeetingTitle(res.title);
        if (res.consensus) setMeetingConsensus(res.consensus);
        if (Array.isArray(res.suggestedVerdicts) && res.suggestedVerdicts.length) {
          setMeetingVerdicts((prev) => {
            const byKey = new Map(prev.map((v) => [v.key, v]));
            res.suggestedVerdicts!.forEach((v) => byKey.set(v.key, v));
            return Array.from(byKey.values());
          });
        }
        if (Array.isArray(res.newIdeas) && res.newIdeas.length) {
          setMeetingIdeas((prev) => Array.from(new Set([...res.newIdeas, ...prev])).slice(0, 6));
        }

        const turns = Array.isArray(res.turns) ? res.turns : [];
        const newMsgs: MeetingMessage[] = [];
        for (let i = 0; i < turns.length; i++) {
          const turn = turns[i];
          const empId = (EMPLOYEE_MAP[turn.employeeId] ? turn.employeeId : activeParts[0]) as EmployeeId;
          const m: MeetingMessage = {
            id: `mt-${Date.now()}-${i}`,
            sender: empId,
            text: turn.message,
            replyTo: turn.replyTo,
            timestamp: nowTime(),
          };
          newMsgs.push(m);
          setMeetingMessages((prev) => [...prev, m]);
          setMeetingSpeakerId(empId);
          setEmployeeBubble(empId, turn.message, 4600);

          if (meetingAutoSpeak) {
            try {
              await playEmployeeVoiceAndWait(`mtg-${m.id}`, empId, turn.message);
            } catch {
              // continue quietly if voice fails
            }
          } else {
            await new Promise((r) => window.setTimeout(r, 420));
          }
        }
        setMeetingSpeakerId(null);

        if (action === "conclude") {
          const savedRecord: HuddleRecord = {
            id: `${Date.now()}`,
            title: res.title || meetingTitle,
            participants: activeParts,
            turns: turns.map((t) => ({
              employeeId: (EMPLOYEE_MAP[t.employeeId] ? t.employeeId : activeParts[0]) as EmployeeId,
              message: t.message,
            })),
            takeaway: res.consensus || "Acuerdo registrado en sala.",
            timestamp: nowTime(),
          };
          setHuddles((prev) => [savedRecord, ...prev.slice(0, 7)]);
          addLog({
            employeeId: "jefa",
            title: "Acuerdo cerrado en sala",
            detail: savedRecord.takeaway.slice(0, 90),
            kind: "huddle",
          });
          setMeetingOpen(false);
          activeParts.forEach((id) => {
            if (employeesStateRef.current[id]?.activity !== "working") {
              moveEmployeeToZone(id, "desk", "Aplicando lo acordado");
            }
          });
        }
      } catch (err) {
        setGlobalError(err instanceof Error ? err.message : "No se pudo continuar la reunión.");
        setMeetingSpeakerId(null);
      } finally {
        setHuddleLoading(false);
      }
    },
    [
      addLog,
      buildMeetingDeliverablesSummary,
      huddleLoading,
      meetingAutoSpeak,
      meetingParticipants,
      meetingTitle,
      moveEmployeeToZone,
      parsedNiches,
      setEmployeeBubble,
    ]
  );

  // Open the live interactive Group Meeting Room & physically walk teammates to the table
  const handleStartHuddle = async (topic?: string) => {
    const defaultGroup: EmployeeId[] =
      workMode === "internal"
        ? ["jefa", "strat", "sys", "ideas", "con"]
        : ["jefa", "mkt", "web", "vid", "con"];

    setMeetingParticipants(defaultGroup);
    setMeetingOpen(true);

    defaultGroup.forEach((id, idx) => {
      moveEmployeeToZone(id, "meeting", idx === 0 ? "Entrando a sala" : "Ya voy a la mesa", idx);
    });

    addLog({
      employeeId: "jefa",
      title: "Sala de reuniones abierta",
      detail: defaultGroup.map((id) => EMPLOYEE_MAP[id].name).join(", ") + " están sentados en la mesa.",
      kind: "huddle",
    });

    if (topic) {
      await executeMeetingTurn("user", { userMessage: topic, participantsOverride: defaultGroup });
    } else if (meetingMessages.length === 0) {
      const hasReady = deliverablesRef.current.some((d) => d.done && !d.error);
      await executeMeetingTurn(hasReady ? "review" : "debate", { participantsOverride: defaultGroup });
    }
  };

  const handleCloseMeeting = () => {
    setMeetingOpen(false);
    setMeetingSpeakerId(null);
    meetingParticipants.forEach((id) => {
      if (employeesStateRef.current[id]?.activity !== "working") {
        moveEmployeeToZone(id, "desk");
      }
    });
  };

  // Real 1-on-1 streaming chat (+ optional auto-voice reply!)
  const handleSendChat = async (text: string) => {
    if (!selectedEmployeeId || chatSending) return;
    const empId = selectedEmployeeId;
    const emp = EMPLOYEE_MAP[empId];
    setGlobalError(null);
    setChatSending(true);

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, from: "user", text, timestamp: nowTime() };
    const botMsgId = `b-${Date.now() + 1}`;
    const placeholder: ChatMessage = { id: botMsgId, from: "bot", text: "", timestamp: nowTime(), streaming: true };

    const history = chatByEmployee[empId] || [];
    setChatByEmployee((prev) => ({
      ...prev,
      [empId]: [...(prev[empId] || []), userMsg, placeholder],
    }));

    setEmployeeBubble(empId, "Respondiéndote...", 4000);

    const myDeliverable = deliverables.find((d) => d.employeeId === empId && d.done)?.content;
    const teamSummary = deliverables
      .filter((d) => d.employeeId !== empId && d.done)
      .slice(0, 4)
      .map((d) => `${d.employeeName} (${d.role}): ${d.content.slice(0, 220)}`)
      .join("\n");

    try {
      const fullReply = await chatWithEmployee(
        {
          employeeId: empId,
          mode: workMode,
          agencyName: brief.agencyName,
          services: brief.services,
          niches: parsedNiches,
          brief: brief.brief,
          useWebSearch,
          alignment,
          myDeliverable,
          teamSummary,
          messages: history.map((m) => ({ from: m.from, text: m.text })),
          userMessage: text,
        },
        (partial) => {
          setChatByEmployee((prev) => ({
            ...prev,
            [empId]: (prev[empId] || []).map((m) => (m.id === botMsgId ? { ...m, text: partial } : m)),
          }));
        }
      );

      setChatByEmployee((prev) => ({
        ...prev,
        [empId]: (prev[empId] || []).map((m) =>
          m.id === botMsgId ? { ...m, text: fullReply.text, sources: fullReply.sources, streaming: false } : m
        ),
      }));
      setEmployeeBubble(empId, fullReply.text.slice(0, 62), 4500);
      addLog({
        employeeId: empId,
        title: `Charla con ${emp.name}`,
        detail: text.slice(0, 72),
        kind: "social",
      });

      if (autoSpeak && fullReply.text.trim()) {
        handleSpeak(`msg-${botMsgId}`, empId, fullReply.text);
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : "No pude responder ahora.";
      setChatByEmployee((prev) => ({
        ...prev,
        [empId]: (prev[empId] || []).map((m) =>
          m.id === botMsgId ? { ...m, text: errText, streaming: false } : m
        ),
      }));
    } finally {
      setChatSending(false);
    }
  };

  // Revise a deliverable keeping Plan Maestro alignment
  const handleReviseDeliverable = async (key: string, feedback: string) => {
    const target = deliverables.find((d) => d.key === key);
    if (!target) return;
    setGlobalError(null);
    setRevisingKey(key);

    setEmployeesState((prev) => ({
      ...prev,
      [target.employeeId]: {
        ...prev[target.employeeId],
        zone: "desk",
        pos: { ...EMPLOYEE_MAP[target.employeeId].deskPos },
        activity: "working",
        bubble: "Ajustando entregable...",
        monitorText: "",
      },
    }));

    try {
      const revised = await reviseDeliverable(
        {
          employeeId: target.employeeId,
          agencyName: brief.agencyName,
          niche: target.niche,
          alignment,
          currentContent: target.content,
          feedback,
        },
        (partial) => {
          setEmployeesState((prev) => ({
            ...prev,
            [target.employeeId]: { ...prev[target.employeeId], monitorText: partial.slice(-70) },
          }));
          upsertDeliverable({ ...target, content: partial, done: false, updatedAt: nowTime() });
        }
      );

      upsertDeliverable({
        ...target,
        content: revised.text,
        sources: revised.sources.length ? revised.sources : target.sources,
        done: true,
        error: undefined,
        updatedAt: nowTime(),
      });
      setEmployeesState((prev) => ({
        ...prev,
        [target.employeeId]: {
          ...prev[target.employeeId],
          activity: "done",
          bubble: "Versión refinada ✓",
          monitorText: "",
        },
      }));
      addLog({
        employeeId: target.employeeId,
        title: `${target.employeeName} actualizó su trabajo`,
        detail: `Cambio: “${feedback.slice(0, 60)}”`,
        kind: "done",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "No se pudieron aplicar los cambios.";
      setGlobalError(msg);
      upsertDeliverable({ ...target, done: true, error: msg });
    } finally {
      setRevisingKey(null);
    }
  };

  // Produce Vera's animated 9:16 vertical reel aligned with the brand
  const handleProduceReel = async (deliv: Deliverable) => {
    setGlobalError(null);
    setProducingReelKey(deliv.key);
    setEmployeeBubble("vid", "Produciendo reel alineado...", 5000);
    try {
      const storyboard = await generateVideoStoryboard({
        script: deliv.content,
        agencyName: brief.agencyName,
        niche: parsedNiches[0],
        alignment,
      });
      setActiveStoryboard({ ...storyboard, niche: parsedNiches[0] });
      addLog({
        employeeId: "vid",
        title: "Vera produjo un reel demo 9:16",
        detail: `${storyboard.title} (${storyboard.scenes.length} escenas).`,
        kind: "done",
      });
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "No se pudo producir el reel.");
    } finally {
      setProducingReelKey(null);
    }
  };

  const filteredDeliverables = useMemo(() => {
    if (deliverableFilter === "approved") return deliverables.filter((d) => d.approved);
    if (deliverableFilter === "web") return deliverables.filter((d) => d.html);
    if (deliverableFilter === "internal") return deliverables.filter((d) => d.mode === "internal");
    return deliverables;
  }, [deliverables, deliverableFilter]);

  const approvedCount = useMemo(() => deliverables.filter((d) => d.approved).length, [deliverables]);
  const completedCount = useMemo(() => deliverables.filter((d) => d.done && !d.error).length, [deliverables]);

  const selectedEmployee = selectedEmployeeId ? EMPLOYEE_MAP[selectedEmployeeId] : null;
  const selectedRuntime = selectedEmployeeId ? employeesState[selectedEmployeeId] : null;

  return (
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] transition-colors">
      {/* TOP BAR CONTRACT: 1 row, 3 zones */}
      <header className="sticky top-0 z-30 border-b border-[var(--line-subtle)] bg-[var(--surface-panel)]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1260px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#oficina"
            className="text-lg font-bold tracking-tight text-[var(--ink-primary)] whitespace-nowrap shrink-0"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {brief.agencyName || "Stacey & Co."}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[var(--ink-muted)]">
            <a href="#oficina" className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0">
              Oficina
            </a>
            <a href="#aprobacion" className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0">
              Aprobación
            </a>
            <a href="#iniciativas" className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0">
              Iniciativas
            </a>
            <a href="#entregables" className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0">
              Entregables
            </a>
            <a href="#reuniones" className="hover:text-[var(--ink-primary)] transition-colors whitespace-nowrap shrink-0">
              Reuniones
            </a>
          </nav>

          <button
            type="button"
            onClick={() => handleProposeWithStacey()}
            disabled={proposing || isWorkingBatch}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-55 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-white" />
            {proposing ? "Revisando..." : isWorkingBatch ? "Trabajando..." : "Proponer con Stacey"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-[1260px] space-y-8 px-4 py-6 sm:px-6">
        {/* Intro + Mode Switch + Brief Deck */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1
                className="text-[28px] sm:text-[34px] font-bold tracking-tight leading-[1.12] text-[var(--ink-primary)]"
                style={{ fontFamily: "var(--font-display)", textWrap: "balance" }}
              >
                Tu empresa tecnológica, once mentes coordinadas
              </h1>
              <p className="mt-1.5 text-[14.5px] text-[var(--ink-muted)]">
                Investigan en Internet con fuentes reales, pero ningún proyecto empieza sin tu permiso: Stacey los revisa en tu nombre y te los muestra para que tú decidas cuáles mantener o descartar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {playingVoiceKey && (
                <button
                  type="button"
                  onClick={stopVoice}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/10 px-3 py-2 text-[13px] font-medium text-[var(--accent)] cursor-pointer whitespace-nowrap"
                >
                  <Square className="h-3 w-3 fill-current" />
                  Detener voz
                </button>
              )}
              <button
                type="button"
                onClick={() => handleStartHuddle()}
                disabled={huddleLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] px-3.5 py-2 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-55"
              >
                <Users className="h-4 w-4" />
                {huddleLoading ? "En sala..." : "Sala de reuniones"}
              </button>
              <button
                type="button"
                onClick={() => setNightMode((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] px-3.5 py-2 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Cambiar luces de la oficina"
              >
                {nightMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {nightMode ? "Día" : "Noche"}
              </button>
            </div>
          </div>

          {/* Brief Composer */}
          <div className="rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-4 sm:p-5 space-y-4">
            {/* Mode Switch: Client Projects vs Internal Company Improvement */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] p-1">
                <button
                  type="button"
                  onClick={() => setWorkMode("client")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    workMode === "client"
                      ? "bg-[var(--surface-panel)] text-[var(--ink-primary)] shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  Para clientes (alineado)
                </button>
                <button
                  type="button"
                  onClick={() => setWorkMode("internal")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    workMode === "internal"
                      ? "bg-[var(--surface-panel)] text-[var(--ink-primary)] shadow-sm"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Mejorar mi empresa
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setUseWebSearch((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    useWebSearch
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                      : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5" />
                  Internet en vivo: {useWebSearch ? "Sí" : "No"}
                </button>
                <button
                  type="button"
                  onClick={() => setAutoSpeak((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    autoSpeak
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                      : "border-[var(--line-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  Voz automática en chat: {autoSpeak ? "Sí" : "No"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <label className="space-y-1">
                <span className="text-[12px] font-medium text-[var(--ink-muted)]">Nombre de tu empresa</span>
                <input
                  value={brief.agencyName}
                  onChange={(e) => setBrief((b) => ({ ...b, agencyName: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="space-y-1 md:col-span-2">
                <span className="text-[12px] font-medium text-[var(--ink-muted)]">Catálogo de soluciones tecnológicas</span>
                <input
                  value={brief.services}
                  onChange={(e) => setBrief((b) => ({ ...b, services: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <label className="space-y-1">
                <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                  {workMode === "internal"
                    ? "Sectores donde queremos crecer (referencia)"
                    : "Giros a prospectar (máx. 4, separados por coma)"}
                </span>
                <input
                  value={brief.nichesText}
                  onChange={(e) => setBrief((b) => ({ ...b, nichesText: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[12px] font-medium text-[var(--ink-muted)]">Objetivo principal</span>
                <input
                  value={brief.brief}
                  onChange={(e) => setBrief((b) => ({ ...b, brief: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-canvas)] px-3.5 py-2 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {EMPLOYEES.filter((e) => !e.boss).map((emp) => {
                  const active = selectedAreas[emp.id];
                  return (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() =>
                        setSelectedAreas((prev) => ({ ...prev, [emp.id]: !prev[emp.id] }))
                      }
                      className={`rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? emp.teamGroup === "internal"
                            ? "border-[#0f766e] bg-[#0f766e] text-white"
                            : "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--line-subtle)] bg-[var(--surface-canvas)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                      }`}
                    >
                      {emp.shortRole}
                    </button>
                  );
                })}
              </div>

              <div className="text-[12.5px] text-[var(--ink-muted)] tabular-nums">
                {batchMessage || `${completedCount} entregados · ${approvedCount} aprobadas`}
              </div>
            </div>
          </div>

          {globalError && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-red-400/40 bg-red-500/8 px-4 py-3 text-[13.5px] text-red-700 dark:text-red-300">
              <span>{globalError}</span>
              <button
                type="button"
                onClick={() => setGlobalError(null)}
                className="text-[12px] font-semibold underline cursor-pointer shrink-0"
              >
                Cerrar
              </button>
            </div>
          )}
        </section>

        {/* VIRTUAL OFFICE WORLD */}
        <div className="office-scroll overflow-x-auto pb-1">
          <VirtualOffice
            agencyName={brief.agencyName}
            nightMode={nightMode}
            employeesState={employeesState}
            selectedId={selectedEmployeeId}
            onSelectEmployee={setSelectedEmployeeId}
            onTriggerHuddle={() => handleStartHuddle()}
            huddleLoading={huddleLoading}
          />
        </div>

        {/* MANDATORY FOUNDER APPROVAL GATE (Stacey reviews first, Founder approves/discards) */}
        <ApprovalGatePanel
          packet={reviewPacket}
          proposals={proposals}
          loading={proposing}
          executing={isWorkingBatch}
          playingVoiceKey={playingVoiceKey}
          loadingVoiceKey={loadingVoiceKey}
          onSpeak={handleSpeak}
          onSetDecision={(id, decision) =>
            setProposals((prev) => prev.map((p) => (p.id === id ? { ...p, decision } : p)))
          }
          onApproveAll={() =>
            setProposals((prev) => prev.map((p) => ({ ...p, decision: "approved" })))
          }
          onDiscardAll={() =>
            setProposals((prev) => prev.map((p) => ({ ...p, decision: "discarded" })))
          }
          onExecuteApproved={handleExecuteApprovedProposals}
          onRequestFresh={(extraNote) => handleProposeWithStacey(extraNote)}
        />

        {/* SHARED MASTER PLAN BANNER */}
        <AlignmentBanner alignment={alignment} aligning={aligning} />

        {/* AUTONOMOUS INITIATIVES PANEL */}
        <InitiativesPanel
          initiatives={initiatives}
          autoThinking={autoThinking}
          thinkingNow={thinkingNow}
          playingVoiceKey={playingVoiceKey}
          loadingVoiceKey={loadingVoiceKey}
          onToggleAutoThinking={() => setAutoThinking((v) => !v)}
          onRequestInitiative={() => triggerInitiative()}
          onSpeak={handleSpeak}
          onApply={(item) => {
            setInitiatives((prev) =>
              prev.map((x) => (x.id === item.id ? { ...x, status: "applied" } : x))
            );
            handleProposeWithStacey(undefined, item.actionPrompt, "internal");
            document.getElementById("aprobacion")?.scrollIntoView({ behavior: "smooth" });
          }}
          onDismiss={(id) =>
            setInitiatives((prev) =>
              prev.map((x) => (x.id === id ? { ...x, status: "dismissed" } : x))
            )
          }
          onChatWith={(id) => setSelectedEmployeeId(id)}
        />

        {/* TEAM DIRECTORY */}
        <section id="equipo" className="space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2
              className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              El equipo completo ({EMPLOYEES.length})
            </h2>
            <span className="text-[13px] text-[var(--ink-muted)]">
              Especialistas de clientes, mejora interna de tu empresa y dirección con voz propia
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {EMPLOYEES.map((emp) => {
              const rt = employeesState[emp.id];
              return (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => setSelectedEmployeeId(emp.id)}
                  className="group flex items-center gap-3.5 rounded-2xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-3.5 text-left hover:border-[var(--accent)]/60 transition-colors cursor-pointer"
                >
                  <CharacterAvatar employee={emp} activity={rt.activity} bustOnly size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[14.5px] text-[var(--ink-primary)] truncate">
                        {emp.name}
                      </span>
                      <MessageCircle className="h-4 w-4 text-[var(--ink-muted)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                    </div>
                    <p className="text-[12.5px] text-[var(--ink-muted)] truncate">
                      {emp.role} · {ZONE_LABELS[rt.zone]}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[var(--ink-muted)] truncate">
                      {rt.activity === "working" ? "Escribiendo ahora..." : `${emp.trait} · Voz ${emp.voiceStyle}`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* DELIVERABLES STUDIO */}
        <section id="entregables" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-xl font-semibold tracking-tight text-[var(--ink-primary)]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Entregables coordinados
              </h2>
              <p className="mt-0.5 text-[13px] text-[var(--ink-muted)]">
                Todos los documentos siguen exactamente el Plan Maestro para mantener coherencia en webs, videos, precios y contratos.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-[var(--line-subtle)] bg-[var(--surface-panel)] p-1">
                {(
                  [
                    ["all", `Todos (${deliverables.length})`],
                    ["approved", `Aprobadas (${approvedCount})`],
                    ["web", "Webs demo"],
                    ["internal", "Mi empresa"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDeliverableFilter(val)}
                    className={`rounded-lg px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      deliverableFilter === val
                        ? "bg-[var(--surface-subtle)] text-[var(--ink-primary)]"
                        : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {deliverables.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDeliverables([])}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line-subtle)] px-3 py-2 text-[12px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {filteredDeliverables.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--line-subtle)] bg-[var(--surface-panel)] p-10 text-center space-y-3">
              <p className="text-[15px] font-medium text-[var(--ink-primary)]">
                {deliverables.length === 0
                  ? "Todavía no hay entregables generados."
                  : "No hay entregables en este filtro."}
              </p>
              <p className="mx-auto max-w-md text-[13.5px] text-[var(--ink-muted)]">
                {deliverables.length === 0
                  ? "Pulsa “Enviar propuestas a Stacey” para que investigue en Internet, revise el plan y te lo muestre. Nada arranca hasta que tú decidas qué mantener o descartar."
                  : "Prueba volver a la pestaña Todos para ver el resto del trabajo."}
              </p>
              {deliverables.length === 0 && (
                <button
                  type="button"
                  onClick={() => handleProposeWithStacey()}
                  disabled={proposing || isWorkingBatch}
                  className="mt-1 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-55 transition-colors cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  Enviar propuestas a Stacey
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeliverables.map((d) => (
                <DeliverableCard
                  key={d.key}
                  deliverable={d}
                  revising={revisingKey === d.key}
                  producingReel={producingReelKey === d.key}
                  playingVoiceKey={playingVoiceKey}
                  loadingVoiceKey={loadingVoiceKey}
                  onSpeak={handleSpeak}
                  onToggleApprove={(key) =>
                    setDeliverables((prev) =>
                      prev.map((item) => (item.key === key ? { ...item, approved: !item.approved } : item))
                    )
                  }
                  onChatWith={(empId) => setSelectedEmployeeId(empId)}
                  onRevise={handleReviseDeliverable}
                  onProduceReel={handleProduceReel}
                />
              ))}
            </div>
          )}
        </section>

        {/* TEAM MEETINGS & LIVE OFFICE FEED */}
        <HuddlePanel
          huddles={huddles}
          activityLog={activityLog}
          huddleLoading={huddleLoading}
          playingVoiceKey={playingVoiceKey}
          loadingVoiceKey={loadingVoiceKey}
          onSpeak={handleSpeak}
          onStartHuddle={handleStartHuddle}
          onSelectEmployee={setSelectedEmployeeId}
        />

        <footer className="border-t border-[var(--line-subtle)] pt-5 pb-8 text-[12.5px] text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>{brief.agencyName || "Stacey & Co."} · Empresa tecnológica virtual</span>
          <span>Contratos y modelos financieros son borradores profesionales; revísalos con un especialista antes de firmar.</span>
        </footer>
      </main>

      {/* 1-on-1 Coworker Drawer with real Gemini TTS voices */}
      <EmployeeDrawer
        employee={selectedEmployee}
        runtime={selectedRuntime}
        messages={selectedEmployeeId ? chatByEmployee[selectedEmployeeId] || [] : []}
        deliverables={deliverables}
        sending={chatSending}
        autoSpeak={autoSpeak}
        playingVoiceKey={playingVoiceKey}
        loadingVoiceKey={loadingVoiceKey}
        onToggleAutoSpeak={() => setAutoSpeak((v) => !v)}
        onSpeakMessage={(key, text) => {
          if (selectedEmployeeId) handleSpeak(key, selectedEmployeeId, text);
        }}
        onRequestIdea={() => {
          if (selectedEmployeeId) {
            triggerInitiative(selectedEmployeeId);
            setSelectedEmployeeId(null);
            document.getElementById("iniciativas")?.scrollIntoView({ behavior: "smooth" });
          }
        }}
        onClose={() => setSelectedEmployeeId(null)}
        onSendMessage={handleSendChat}
        onMoveToZone={(zone) => {
          if (selectedEmployeeId) {
            moveEmployeeToZone(
              selectedEmployeeId,
              zone,
              zone === "coffee" ? "Voy por un café" : zone === "meeting" ? "Te veo en la mesa" : "De vuelta al trabajo"
            );
          }
        }}
        onRunSoloTask={() => {
          if (selectedEmployeeId && !EMPLOYEE_MAP[selectedEmployeeId].boss) {
            const empId = selectedEmployeeId;
            setSelectedEmployeeId(null);
            executeTask(
              empId,
              empId === "web" && workMode === "client" ? { key: "client-web-0", niche: parsedNiches[0] } : undefined
            );
            document.getElementById("entregables")?.scrollIntoView({ behavior: "smooth" });
          }
        }}
        onJumpToDeliverable={(key) => {
          setDeliverableFilter("all");
          window.setTimeout(() => {
            document.getElementById(`deliv-${key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }, 80);
        }}
      />

      {/* Vera's Playable 9:16 Vertical Video Reel Studio */}
      <VideoReelModal
        storyboard={activeStoryboard}
        agencyName={brief.agencyName || "Stacey & Co."}
        onClose={() => setActiveStoryboard(null)}
      />

      {/* Interactive Live Group Meeting Room */}
      <MeetingRoomModal
        open={meetingOpen}
        title={meetingTitle}
        participants={meetingParticipants}
        messages={meetingMessages}
        consensus={meetingConsensus}
        nextIdeas={meetingIdeas}
        suggestedVerdicts={meetingVerdicts}
        deliverables={deliverables}
        busy={huddleLoading}
        autoSpeak={meetingAutoSpeak}
        activeSpeakerId={meetingSpeakerId}
        playingVoiceKey={playingVoiceKey}
        loadingVoiceKey={loadingVoiceKey}
        onClose={handleCloseMeeting}
        onToggleParticipant={(id) => {
          setMeetingParticipants((prev) => {
            if (prev.includes(id)) {
              if (prev.length <= 2) return prev;
              if (employeesStateRef.current[id]?.activity !== "working") moveEmployeeToZone(id, "desk");
              return prev.filter((x) => x !== id);
            }
            if (prev.length >= 6) return prev;
            moveEmployeeToZone(id, "meeting", "Me sumo a la mesa", prev.length);
            return [...prev, id];
          });
        }}
        onSetParticipants={(ids) => {
          setMeetingParticipants(ids);
          ids.forEach((id, idx) => moveEmployeeToZone(id, "meeting", "Listo en la sala", idx));
        }}
        onToggleAutoSpeak={() => setMeetingAutoSpeak((v) => !v)}
        onSpeakTurn={handleSpeak}
        onSendUserMessage={(text) => executeMeetingTurn("user", { userMessage: text })}
        onDebateAmongThemselves={() => executeMeetingTurn("debate")}
        onReviewProjects={() => executeMeetingTurn("review")}
        onProjectDecision={(deliv, decision) => {
          if (decision === "approve") {
            setDeliverables((prev) =>
              prev.map((item) => (item.key === deliv.key ? { ...item, approved: true } : item))
            );
            executeMeetingTurn("decision", {
              decisionContext: `La Fundadora APROBÓ el proyecto "${deliv.employeeName} · ${deliv.role}${deliv.alignedBrand ? ` (${deliv.alignedBrand})` : ""}".`,
            });
          } else if (decision === "reject") {
            setDeliverables((prev) =>
              prev.map((item) => (item.key === deliv.key ? { ...item, approved: false } : item))
            );
            executeMeetingTurn("decision", {
              decisionContext: `La Fundadora pidió OTRO ENFOQUE para "${deliv.employeeName} · ${deliv.role}". Propongan entre ustedes una idea nueva y mejor y pregúntenle si la aprueba.`,
            });
          } else {
            setMeetingOpen(false);
            executeTask(deliv.employeeId, {
              key: deliv.key,
              niche: deliv.niche,
              mode: deliv.mode,
              alignment,
            });
            document.getElementById(`deliv-${deliv.key}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }}
        onLaunchIdea={(idea) => {
          setMeetingOpen(false);
          handleProposeWithStacey(undefined, idea, workMode);
          document.getElementById("aprobacion")?.scrollIntoView({ behavior: "smooth" });
        }}
        onConcludeAndSave={() => executeMeetingTurn("conclude")}
      />
    </div>
  );
}
