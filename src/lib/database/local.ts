import fs from "node:fs";
import path from "node:path";
import type { SalonDatabase } from "../types";
import { removeLegacyDemoAccounts } from "../security";
import { getDatabaseContext } from "./context";
import { createInitialDatabase, DEFAULT_GALLERY } from "./seed";
import { parseDatabaseSnapshot } from "./snapshot";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "salon_data.json");

function initDatabase(): SalonDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DATA_FILE)) {
    // Never overwrite an unreadable store with a fresh database: it may
    // contain recoverable customer and appointment data.
    const db: SalonDatabase = parseDatabaseSnapshot(fs.readFileSync(DATA_FILE, "utf-8"));

    let needsSave = removeLegacyDemoAccounts(db);
    const existingIds = new Set(db.galleryPhotos.map((photo) => photo.id));
    for (const photo of DEFAULT_GALLERY) {
      if (!existingIds.has(photo.id)) {
        db.galleryPhotos.push(photo);
        needsSave = true;
      }
    }
    let homeCount = 0;
    for (const photo of db.galleryPhotos) {
      if (photo.showOnHome === undefined) {
        photo.showOnHome = homeCount < 10;
        homeCount++;
        needsSave = true;
      }
      if (!photo.aspectRatio) {
        photo.aspectRatio = "portrait";
        needsSave = true;
      }
    }
    if (needsSave) writeDatabase(db);
    return db;
  }
  const initialData = createInitialDatabase();
  writeDatabase(initialData);
  return initialData;
}

export function readDatabase(): SalonDatabase {
  const context = getDatabaseContext();
  if (context) return context.data;
  if (process.env.NODE_ENV === "production") {
    throw new Error("Hosted production storage is not configured. Set DATABASE_URL.");
  }
  return initDatabase();
}

export function writeDatabase(data: SalonDatabase): void {
  const context = getDatabaseContext();
  if (context) {
    context.data = data;
    context.dirty = true;
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("Hosted production storage is not configured. Set DATABASE_URL.");
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = `${DATA_FILE}.tmp.${Date.now()}.${Math.random().toString(36).slice(2)}`;
  try {
    fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tmpFile, DATA_FILE);
  } catch (error) {
    // Keep the live file intact. The completed temp file remains available
    // for recovery if the filesystem refuses the atomic replacement.
    throw new Error("Could not safely save local salon data; the existing file was preserved.", { cause: error });
  }
}
