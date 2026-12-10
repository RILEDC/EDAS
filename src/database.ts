import { openDB } from "idb";
import type { EDICDatabase } from "./types";
import { createProject } from "./data/defaults";

const DB_NAME = "edic-local";
const STORE = "workspace";
async function db() {
  return openDB(DB_NAME, 1, {
    upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE); }
  });
}
export async function loadWorkspace(): Promise<EDICDatabase> {
  const database = await db();
  const saved = await database.get(STORE, "root") as EDICDatabase | undefined;
  if (saved?.projects?.length) return saved;
  const initial: EDICDatabase = {schemaVersion: 1, projects: [createProject()]};
  await database.put(STORE, initial, "root");
  return initial;
}
export async function saveWorkspace(data: EDICDatabase) {
  const database = await db();
  await database.put(STORE, {...data, schemaVersion: 1}, "root");
}
export async function replaceWorkspace(data: EDICDatabase) {
  if (!data || !Array.isArray(data.projects)) throw new Error("Invalid EDIC backup: projects array is missing.");
  await saveWorkspace({...data, schemaVersion: 1});
}
