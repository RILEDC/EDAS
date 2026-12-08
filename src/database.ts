import { openDB } from "idb";
import type { EDASDatabase } from "./types";
import { createProject } from "./data/defaults";

const DB_NAME = "edas-local";
const STORE = "workspace";
async function db() {
  return openDB(DB_NAME, 1, {
    upgrade(database) { if (!database.objectStoreNames.contains(STORE)) database.createObjectStore(STORE); }
  });
}
export async function loadWorkspace(): Promise<EDASDatabase> {
  const database = await db();
  const saved = await database.get(STORE, "root") as EDASDatabase | undefined;
  if (saved?.projects?.length) return saved;
  const initial: EDASDatabase = {schemaVersion: 1, projects: [createProject()]};
  await database.put(STORE, initial, "root");
  return initial;
}
export async function saveWorkspace(data: EDASDatabase) {
  const database = await db();
  await database.put(STORE, {...data, schemaVersion: 1}, "root");
}
export async function replaceWorkspace(data: EDASDatabase) {
  if (!data || !Array.isArray(data.projects)) throw new Error("Invalid EDAS backup: projects array is missing.");
  await saveWorkspace({...data, schemaVersion: 1});
}
