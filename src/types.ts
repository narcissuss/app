export type EmployeeId =
  | "ideas"
  | "mkt"
  | "vid"
  | "proy"
  | "web"
  | "wa"
  | "con"
  | "ctr"
  | "strat"
  | "sys"
  | "jefa";

export type WorkMode = "client" | "internal";

export type ZoneId = "desk" | "coffee" | "meeting" | "lounge" | "window";

export type ActivityState =
  | "idle"
  | "walking"
  | "working"
  | "done"
  | "coffee"
  | "chatting"
  | "thinking"
  | "error";

export interface Position {
  x: number;
  y: number;
}

export interface EmployeeAppearance {
  skin: string;
  hair: string;
  hairStyle: "bob" | "short" | "ponytail" | "curly" | "long" | "bun" | "wave" | "parted" | "exec";
  outfit: string;
  outfitDark: string;
  accent: string;
  glasses?: boolean;
  headphones?: boolean;
  lipstick?: boolean;
  prop: "sketchbook" | "chart" | "camera" | "board" | "dual" | "phone" | "ledger" | "books" | "compass" | "server" | "exec";
}

export interface EmployeeConfig {
  id: EmployeeId;
  name: string;
  role: string;
  shortRole: string;
  teamGroup: "client" | "internal" | "exec";
  color: string;
  voice: "Kore" | "Zephyr" | "Puck" | "Charon" | "Fenrir";
  voiceStyle: string;
  bio: string;
  trait: string;
  deskPos: Position;
  boss?: boolean;
  html?: boolean;
  appearance: EmployeeAppearance;
  idlePhrases: string[];
  breakPhrases: string[];
  donePhrases: string[];
  greeting: string;
  quickPrompts: string[];
}

export interface RuntimeEmployee {
  id: EmployeeId;
  zone: ZoneId;
  pos: Position;
  facingLeft: boolean;
  activity: ActivityState;
  statusText: string;
  bubble: string | null;
  monitorText: string;
  energy: number;
}

export interface AlignmentPackage {
  name: string;
  price: string;
  includes: string;
  idealFor: string;
}

export interface AlignmentNicheProfile {
  niche: string;
  brandName: string;
  tagline: string;
  locationVibe: string;
  flagshipOffer: string;
  primaryHex: string;
  secondaryHex: string;
  accentHex: string;
  cta: string;
  keyServices: string[];
}

export interface CampaignAlignment {
  mode: WorkMode;
  headline: string;
  unifiedPromise: string;
  brandVoice: string;
  packages: AlignmentPackage[];
  nicheProfiles: AlignmentNicheProfile[];
  internalPriorities: string[];
  updatedAt: string;
}

export interface GroundingSource {
  url: string;
  title?: string;
}

export interface ProjectProposal {
  id: string;
  key: string;
  employeeId: EmployeeId;
  mode: WorkMode;
  niche?: string;
  title: string;
  summary: string;
  staceyReview: string;
  staceyVerdict: "recommended" | "review" | "discard";
  decision: "pending" | "approved" | "discarded";
  createdAt: string;
}

export interface StaceyReviewPacket {
  intro: string;
  sources: GroundingSource[];
  researchNote: string;
  updatedAt: string;
}

export interface Deliverable {
  key: string;
  employeeId: EmployeeId;
  employeeName: string;
  role: string;
  color: string;
  mode: WorkMode;
  niche?: string;
  alignedBrand?: string;
  content: string;
  html?: boolean;
  done: boolean;
  approved: boolean;
  sources?: GroundingSource[];
  error?: string;
  updatedAt: string;
}

export interface VideoScene {
  label: string;
  headline: string;
  voiceover: string;
  visualNote: string;
  durationSec: number;
  bgFrom: string;
  bgTo: string;
  accent: string;
}

export interface VideoStoryboard {
  title: string;
  musicMood: string;
  cta: string;
  scenes: VideoScene[];
  niche?: string;
}

export interface ChatMessage {
  id: string;
  from: "user" | "bot";
  text: string;
  timestamp: string;
  streaming?: boolean;
  sources?: GroundingSource[];
}

export interface HuddleRecord {
  id: string;
  title: string;
  participants: EmployeeId[];
  turns: Array<{ employeeId: EmployeeId; message: string }>;
  takeaway: string;
  timestamp: string;
}

export interface InitiativeItem {
  id: string;
  employeeId: EmployeeId;
  title: string;
  category: string;
  proposal: string;
  impact: string;
  actionPrompt: string;
  timestamp: string;
  status: "new" | "applied" | "dismissed";
}

export interface ActivityLogItem {
  id: string;
  employeeId?: EmployeeId;
  title: string;
  detail: string;
  timestamp: string;
  kind: "work" | "social" | "done" | "huddle" | "initiative" | "system";
}

export interface AgencyBrief {
  agencyName: string;
  services: string;
  nichesText: string;
  brief: string;
}

export type MeetingActionType = "user" | "debate" | "review" | "decision" | "conclude";

export interface MeetingTurn {
  employeeId: EmployeeId;
  message: string;
  replyTo?: string;
}

export interface MeetingMessage {
  id: string;
  sender: "user" | EmployeeId | "system";
  text: string;
  timestamp: string;
  replyTo?: string;
}

export interface MeetingVerdict {
  key: string;
  status: "approved" | "rejected" | "pending";
  note: string;
}

export interface MeetingSession {
  id: string;
  title: string;
  participants: EmployeeId[];
  messages: MeetingMessage[];
  verdicts: MeetingVerdict[];
  consensus: string;
  nextIdeas: string[];
  updatedAt: string;
}

