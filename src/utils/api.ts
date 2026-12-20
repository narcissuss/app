import type {
  CampaignAlignment,
  EmployeeId,
  GroundingSource,
  HuddleRecord,
  InitiativeItem,
  MeetingActionType,
  MeetingMessage,
  MeetingTurn,
  MeetingVerdict,
  ProjectProposal,
  VideoStoryboard,
  WorkMode,
} from "../types";

export interface SSEResult {
  text: string;
  sources: GroundingSource[];
}

async function consumeSSE(
  url: string,
  body: Record<string, unknown>,
  onDelta: (fullText: string) => void
): Promise<SSEResult> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "Error de servidor");
    throw new Error(errText || `Error ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error("No se pudo abrir la respuesta en tiempo real.");
  }

  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";
  let finalText = "";
  let sources: GroundingSource[] = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (!raw) continue;
      const payload = JSON.parse(raw) as {
        delta?: string;
        done?: boolean;
        text?: string;
        sources?: GroundingSource[];
        error?: string;
      };
      if (payload.error) {
        throw new Error(payload.error);
      }
      if (payload.delta) {
        accumulated += payload.delta;
        onDelta(accumulated);
      }
      if (payload.done) {
        if (typeof payload.text === "string") finalText = payload.text;
        if (Array.isArray(payload.sources)) sources = payload.sources;
      }
    }
  }

  return { text: finalText || accumulated, sources };
}

export async function researchWeb(params: {
  query: string;
  employeeId?: EmployeeId;
  agencyName: string;
}): Promise<SSEResult> {
  const res = await fetch("/api/research", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo consultar Internet.");
  }
  return { text: data.text || "", sources: Array.isArray(data.sources) ? data.sources : [] };
}

export async function proposeProjectsForApproval(params: {
  mode: WorkMode;
  agencyName: string;
  services: string;
  niches: string[];
  brief: string;
  selectedEmployeeIds: EmployeeId[];
  useWebSearch: boolean;
  extraInstruction?: string;
}): Promise<{
  intro: string;
  researchNote: string;
  sources: GroundingSource[];
  proposals: ProjectProposal[];
  updatedAt: string;
}> {
  const res = await fetch("/api/propose-projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "Stacey no pudo preparar la revisión de propuestas.");
  }
  return data;
}

export async function alignTeamCampaign(params: {
  mode: WorkMode;
  agencyName: string;
  services: string;
  niches: string[];
  brief: string;
}): Promise<CampaignAlignment> {
  const res = await fetch("/api/align", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo alinear el Plan Maestro del equipo.");
  }
  return data;
}

export function runEmployeeWork(
  params: {
    employeeId: EmployeeId;
    mode: WorkMode;
    agencyName: string;
    services: string;
    niches: string[];
    brief: string;
    niche?: string;
    useWebSearch?: boolean;
    alignment?: CampaignAlignment | null;
    teamDeliverables?: Array<{ label: string; content: string }>;
  },
  onDelta: (text: string) => void
): Promise<SSEResult> {
  return consumeSSE("/api/work", params, onDelta);
}

export function reviseDeliverable(
  params: {
    employeeId: EmployeeId;
    agencyName: string;
    niche?: string;
    alignment?: CampaignAlignment | null;
    currentContent: string;
    feedback: string;
  },
  onDelta: (text: string) => void
): Promise<SSEResult> {
  return consumeSSE("/api/revise", params, onDelta);
}

export function chatWithEmployee(
  params: {
    employeeId: EmployeeId;
    mode: WorkMode;
    agencyName: string;
    services: string;
    niches: string[];
    brief: string;
    useWebSearch?: boolean;
    alignment?: CampaignAlignment | null;
    myDeliverable?: string;
    teamSummary?: string;
    messages: Array<{ from: "user" | "bot"; text: string }>;
    userMessage: string;
  },
  onDelta: (text: string) => void
): Promise<SSEResult> {
  return consumeSSE("/api/chat", params, onDelta);
}

export async function runTeamHuddle(params: {
  participantIds: EmployeeId[];
  mode: WorkMode;
  agencyName: string;
  services: string;
  niches: string[];
  brief: string;
  alignment?: CampaignAlignment | null;
  topic?: string;
}): Promise<Omit<HuddleRecord, "id" | "participants" | "timestamp">> {
  const res = await fetch("/api/huddle", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo iniciar la reunión.");
  }
  return data;
}

export async function runMeetingTurn(params: {
  action: MeetingActionType;
  participantIds: EmployeeId[];
  mode: WorkMode;
  agencyName: string;
  services: string;
  niches: string[];
  brief: string;
  alignment?: CampaignAlignment | null;
  deliverablesSummary: Array<{ key: string; label: string; status: string; excerpt: string }>;
  messages: Array<Pick<MeetingMessage, "sender" | "text">>;
  userMessage?: string;
  decisionContext?: string;
}): Promise<{
  title?: string;
  turns: MeetingTurn[];
  consensus: string;
  suggestedVerdicts?: MeetingVerdict[];
  newIdeas: string[];
}> {
  const res = await fetch("/api/meeting-turn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo continuar la reunión.");
  }
  return data;
}

export async function generateEmployeeInitiative(params: {
  employeeId?: EmployeeId;
  agencyName: string;
  services: string;
  niches: string[];
  brief: string;
  alignment?: CampaignAlignment | null;
  deliverablesSummary?: string;
}): Promise<Omit<InitiativeItem, "id" | "timestamp" | "status">> {
  const res = await fetch("/api/initiative", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo generar una iniciativa autónoma.");
  }
  return data;
}

export async function synthesizeVoice(params: {
  employeeId: EmployeeId;
  text: string;
}): Promise<{ audioBase64: string; mimeType: string; voice: string }> {
  const res = await fetch("/api/speak", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo reproducir la voz.");
  }
  return data;
}

export async function generateVideoStoryboard(params: {
  script: string;
  agencyName: string;
  niche?: string;
  alignment?: CampaignAlignment | null;
}): Promise<VideoStoryboard> {
  const res = await fetch("/api/video-storyboard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(data.error || "No se pudo producir el reel demo.");
  }
  return data;
}
