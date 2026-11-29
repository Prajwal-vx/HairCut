import fs from "node:fs";
import path from "node:path";
import type { SalonDatabase } from "../types";
import { removeLegacyDemoAccounts } from "../security";
import { getDatabaseContext } from "./context";
import { createInitialDatabase, DEFAULT_GALLERY } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "salon_data.json");

function initDatabase(): SalonDatabase {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DATA_FILE)) {
    try {
      const db: SalonDatabase = JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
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
    } catch {
      // Recreate the local store from defaults when the JSON file is unreadable.
    }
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
  } catch {
    // Windows may prevent rename while another process has the target file open.
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
    try {
      if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
    } catch {
      // Ignore cleanup failures for the temporary file.
    }
  }
}
