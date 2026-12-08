export type ProjectStatus = "Planning" | "Active" | "On Hold" | "Completed";
export type CheckStatus = "Open" | "Pass" | "Fail" | "N/A";

export interface Project {
  id: string;
  name: string;
  revision: string;
  description: string;
  category: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  schedule: Task[];
  documents: DocumentRecord[];
  bom: BOMItem[];
  checks: Record<string, CheckRecord>;
  fmea: FMEAItem[];
  cost: CostModel;
  gerber: GerberRecord[];
  releaseTeams: Record<string, ReleaseRecord>;
  releaseChecks: Record<string, ReleaseRecord>;
}

export interface Task {
  id: string; name: string; owner: string; start: string; end: string;
  baseline: string; actual: string; dependency: string; progress: number;
}
export interface DocumentRecord {
  id: string; phase: string; name: string; revision: string;
  owner: string; reference: string; status: string;
}
export interface BOMItem {
  id: string; ref: string; mpn: string; maker: string; qty: number;
  price: number; aec: string; lifecycle: string; alternate: string;
}
export interface CheckRecord { status: CheckStatus; note: string; }
export interface FMEAItem {
  id: string; category: string; item: string; function: string; mode: string;
  effect: string; cause: string; prevention: string; detectionControl: string;
  standard: string; severity: string; occurrence: string; detection: string;
  AP: string; action: string; owner: string; taskID: string; target: string;
  revisedS: string; revisedO: string; revisedD: string; revisedAP: string;
  status: string; evidence: string;
}
export interface CostModel {
  pcb: number; assembly: number; test: number; pack: number;
  overhead: number; volume: number; yield: number; nre: number;
}
export interface GerberRecord {
  id: string; name: string; units: string; format: string;
  apertures: number; end: boolean; note: string;
}
export interface ReleaseRecord {
  owner: string; status: string; note: string; date: string;
}
export interface EDASDatabase { schemaVersion: number; projects: Project[]; }
