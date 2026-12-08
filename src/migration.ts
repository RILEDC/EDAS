import type { EDASDatabase, Project, Task, BOMItem, FMEAItem, DocumentRecord } from "./types";
import { createProject } from "./data/defaults";

const asArray = <T,>(v: unknown): T[] => Array.isArray(v) ? v as T[] : [];
const str = (v: unknown, fallback = "") => v == null ? fallback : String(v);
const num = (v: unknown, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;

export function migrateBackup(raw: unknown): EDASDatabase {
  if (!raw || typeof raw !== "object") throw new Error("The selected file is not a valid EDAS JSON backup.");
  const input = raw as Record<string, unknown>;
  if (Array.isArray(input.projects)) {
    return {schemaVersion: 1, projects: input.projects as Project[]};
  }
  // EDAS V3 exported one project as a flat object, with project and revision metadata.
  const p = createProject(str(input.project, "Imported EDAS V3 project"));
  p.revision = str(input.rev, "A");
  p.schedule = asArray<Record<string, unknown>>(input.tasks).map((t): Task => ({
    id: str(t.id, crypto.randomUUID()), name: str(t.name), owner: str(t.owner),
    start: str(t.start), end: str(t.end), baseline: str(t.baseline),
    actual: str(t.actual), dependency: str(t.dependency), progress: num(t.progress)
  }));
  p.documents = asArray<Record<string, unknown>>(input.docs).map((d): DocumentRecord => ({
    id: crypto.randomUUID(), phase: str(d.phase), name: str(d.name),
    revision: str(d.revision), owner: str(d.owner), reference: str(d.reference), status: str(d.status)
  }));
  p.bom = asArray<Record<string, unknown>>(input.bom).map((b): BOMItem => ({
    id: crypto.randomUUID(), ref: str(b.ref), mpn: str(b.mpn), maker: str(b.maker),
    qty: num(b.qty), price: num(b.price), aec: str(b.aec),
    lifecycle: str(b.lifecycle), alternate: str(b.alternate)
  }));
  p.checks = (input.checks && typeof input.checks === "object" ? input.checks : {}) as Project["checks"];
  p.fmea = asArray<Record<string, unknown>>(input.fmea).map((f): FMEAItem => ({
    id: str(f.id, crypto.randomUUID()), category: str(f.category), item: str(f.item),
    function: str(f.function), mode: str(f.mode), effect: str(f.effect), cause: str(f.cause),
    prevention: str(f.prevention), detectionControl: str(f.detectionControl), standard: str(f.standard),
    severity: str(f.severity), occurrence: str(f.occurrence), detection: str(f.detection),
    AP: str(f.AP, "Pending"), action: str(f.action), owner: str(f.owner), taskID: str(f.taskID),
    target: str(f.target), revisedS: str(f.revisedS), revisedO: str(f.revisedO),
    revisedD: str(f.revisedD), revisedAP: str(f.revisedAP, "Pending"),
    status: str(f.status, "Open"), evidence: str(f.evidence)
  }));
  if (input.cost && typeof input.cost === "object") p.cost = {...p.cost, ...(input.cost as Partial<Project["cost"]>)};
  p.gerber = asArray<Record<string, unknown>>(input.gerber).map(g => ({
    id: crypto.randomUUID(), name: str(g.name), units: str(g.units), format: str(g.format),
    apertures: num(g.apertures), end: Boolean(g.end), note: str(g.note)
  }));
  if (input.releaseTeams && typeof input.releaseTeams === "object") p.releaseTeams = input.releaseTeams as Project["releaseTeams"];
  if (input.releaseChecks && typeof input.releaseChecks === "object") p.releaseChecks = input.releaseChecks as Project["releaseChecks"];
  p.updatedAt = new Date().toISOString();
  return {schemaVersion: 1, projects: [p]};
}
