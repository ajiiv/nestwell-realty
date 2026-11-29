// =========================================================
// WHERE ENQUIRIES ARE SAVED
//
// Online (Vercel): an Upstash Redis database. Vercel's servers can't keep
//   files, so a database is needed. Connecting Upstash in Vercel's
//   "Storage" tab adds its address and key as environment variables.
// On your PC: no database needed. Falls back to data/enquiries.json.
//
// Both options offer the same two functions, so server.js doesn't care
// which one is in use:  addEnquiry(enquiry)  and  listEnquiries()
// =========================================================

import { Redis } from "@upstash/redis";
import { readFile, writeFile } from "node:fs/promises";

const hasRedis = Boolean(
  (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN),
);

// ---------- Option 1: Redis database ----------
// A Redis "list" works like an array stored online.
// LPUSH adds to the front, so the newest enquiry is always first.
function redisStorage() {
  const redis = Redis.fromEnv(); // reads KV_REST_API_* or UPSTASH_REDIS_REST_*
  const KEY = "nestwell:enquiries";
  return {
    name: "Upstash Redis",
    async addEnquiry(enquiry) {
      await redis.lpush(KEY, JSON.stringify(enquiry));
    },
    async listEnquiries() {
      const items = await redis.lrange(KEY, 0, -1); // 0 to -1 = everything
      // the client may hand back text or already-parsed objects
      return items.map((x) => (typeof x === "string" ? JSON.parse(x) : x));
    },
  };
}

// ---------- Option 2: a JSON file (your PC) ----------
function fileStorage() {
  const FILE = "data/enquiries.json";
  const read = async () => {
    try {
      return JSON.parse(await readFile(FILE, "utf8"));
    } catch {
      return []; // no file yet = no enquiries yet
    }
  };
  // Saves happen one after another so two at once can't overwrite each other
  let queue = Promise.resolve();
  return {
    name: "local file (data/enquiries.json)",
    addEnquiry(enquiry) {
      queue = queue.then(async () => {
        const all = await read();
        all.push(enquiry);
        await writeFile(FILE, JSON.stringify(all, null, 2));
      });
      return queue;
    },
    async listEnquiries() {
      return (await read()).toReversed(); // newest first, like Redis
    },
  };
}

// On Vercel without a database, saving can't work: say so clearly
function missingDatabase() {
  const fail = async () => {
    throw new Error("No database connected. In Vercel: Storage → connect Upstash Redis, then redeploy.");
  };
  return { name: "none (database not connected)", addEnquiry: fail, listEnquiries: fail };
}

export const storage = hasRedis ? redisStorage() : process.env.VERCEL ? missingDatabase() : fileStorage();
