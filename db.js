// =========================================================
// THE DATABASE
//
// Online and on your PC: Supabase (a hosted Postgres database).
//   Needs two settings, in .env on your PC and in Vercel's
//   Environment Variables online:
//     SUPABASE_URL               Project Settings → API → Project URL
//     SUPABASE_SERVICE_ROLE_KEY  Project Settings → API Keys → secret key
//   The secret key skips the database's security rules, so it must
//   only ever live on the server, never in public/.
//
// Without those settings on your PC, it falls back to the JSON files
// in data/ so you can still work offline.
//
// Both options offer the same functions, so server.js doesn't care
// which one is in use.
// =========================================================

import { createClient } from "@supabase/supabase-js";
import { readFile, writeFile } from "node:fs/promises";
import localProperties from "./data/properties.json" with { type: "json" };

// NESTWELL_* names come first: on Vercel, the Supabase integration
// manages (and locks) SUPABASE_*, which may point at another database.
const env = process.env;
const url = env.NESTWELL_SUPABASE_URL || env.SUPABASE_URL;
const key = env.NESTWELL_SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY;

// Columns are snake_case in Postgres, camelCase in JavaScript
const toEnquiry = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
  message: row.message,
  topic: row.topic,
  propertyId: row.property_id,
  propertyTitle: row.property_title,
  receivedAt: row.received_at,
});

// Throw the database's error instead of quietly returning nothing
const check = ({ data, error }) => {
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
};

// "Column doesn't exist" errors from Postgres / Supabase's API
const isMissingColumn = (error) => error && (error.code === "42703" || error.code === "PGRST204");

// Spam-limit fallback kept in memory, used only if the enquiries table has
// no ip_hash column yet (resets when the server restarts).
function memoryCounter() {
  const recent = new Map();
  return {
    add(ipHash) {
      recent.set(ipHash, [...(recent.get(ipHash) || []), Date.now()]);
    },
    count(ipHash, sinceMs) {
      const times = (recent.get(ipHash) || []).filter((t) => Date.now() - t < sinceMs);
      recent.set(ipHash, times);
      return times.length;
    },
  };
}

// ---------- Option 1: Supabase ----------
function supabaseDb() {
  const sb = createClient(url, key, { auth: { persistSession: false } });
  // Works with or without the ip_hash column (see supabase/schema.sql)
  let hasIpColumn = true;
  const memory = memoryCounter();
  const SORTS = {
    "price-asc": ["price", true],
    "price-desc": ["price", false],
    "beds-desc": ["beds", false],
  };
  return {
    name: "Supabase",

    async searchProperties({ status, city, type, beds, max, featured, sort } = {}) {
      let q = sb.from("properties").select("*");
      if (status) q = q.eq("status", status);
      if (city) q = q.eq("city", city);
      if (type) q = q.eq("type", type);
      if (beds) q = q.gte("beds", Number(beds) || 0);
      if (max) q = q.lte("price", Number(max) || 0);
      if (featured) q = q.eq("featured", true);
      const [column, ascending] = SORTS[sort] || ["created_at", true];
      return check(await q.order(column, { ascending }).order("id"));
    },

    async getProperty(id) {
      return check(await sb.from("properties").select("*").eq("id", id).maybeSingle());
    },

    // Candidates for "similar": same city or same sale/rent status
    async relatedTo(p) {
      return check(
        await sb.from("properties").select("*").neq("id", p.id).or(`city.eq."${p.city}",status.eq.${p.status}`),
      );
    },

    async addEnquiry(e) {
      // id and time are made here, so the table doesn't need defaults
      const row = {
        id: crypto.randomUUID(),
        name: e.name,
        email: e.email,
        phone: e.phone || "", // empty text = no phone (the column is NOT NULL)
        message: e.message,
        topic: e.topic,
        property_id: e.propertyId,
        property_title: e.propertyTitle || null,
        received_at: new Date().toISOString(),
      };
      let result = await sb.from("enquiries").insert(hasIpColumn ? { ...row, ip_hash: e.ipHash } : row);
      if (hasIpColumn && isMissingColumn(result.error)) {
        hasIpColumn = false; // older table: save without it, count in memory instead
        result = await sb.from("enquiries").insert(row);
      }
      check(result);
      if (!hasIpColumn) memory.add(e.ipHash);
      return row.id;
    },

    async listEnquiries() {
      return check(await sb.from("enquiries").select("*").order("received_at", { ascending: false })).map(toEnquiry);
    },

    // How many enquiries this visitor sent recently (stored in the
    // database, so the limit survives Vercel's server restarts)
    async countRecentEnquiries(ipHash, sinceMs) {
      if (!hasIpColumn) return memory.count(ipHash, sinceMs);
      const { count, error } = await sb
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("ip_hash", ipHash)
        .gte("received_at", new Date(Date.now() - sinceMs).toISOString());
      if (isMissingColumn(error)) {
        hasIpColumn = false;
        return memory.count(ipHash, sinceMs);
      }
      if (error) throw new Error(`Supabase: ${error.message}`);
      return count ?? 0;
    },
  };
}

// ---------- Option 2: JSON files (your PC, offline) ----------
function fileDb() {
  const FILE = "data/enquiries.json";
  const read = async () => {
    try {
      return JSON.parse(await readFile(FILE, "utf8"));
    } catch {
      return []; // no file yet = no enquiries yet
    }
  };
  const SORTS = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    "beds-desc": (a, b) => b.beds - a.beds,
  };
  let queue = Promise.resolve(); // saves happen one at a time so none get lost
  return {
    name: "local files (data/*.json)",
    async searchProperties({ status, city, type, beds, max, featured, sort } = {}) {
      const results = localProperties.filter(
        (p) =>
          (!status || p.status === status) &&
          (!city || p.city === city) &&
          (!type || p.type === type) &&
          (!beds || p.beds >= Number(beds)) &&
          (!max || p.price <= Number(max)) &&
          (!featured || p.featured === true),
      );
      return SORTS[sort] ? results.toSorted(SORTS[sort]) : results;
    },
    async getProperty(id) {
      return localProperties.find((p) => p.id === id) ?? null;
    },
    async relatedTo(p) {
      return localProperties.filter((x) => x.id !== p.id && (x.city === p.city || x.status === p.status));
    },
    async addEnquiry(e) {
      const id = crypto.randomUUID();
      const { ipHash, ...saved } = e;
      queue = queue.then(async () => {
        const all = await read();
        all.push({ ...saved, id, ipHash, receivedAt: new Date().toISOString() });
        await writeFile(FILE, JSON.stringify(all, null, 2));
      });
      await queue;
      return id;
    },
    async listEnquiries() {
      return (await read()).toReversed(); // newest first
    },
    async countRecentEnquiries(ipHash, sinceMs) {
      const since = Date.now() - sinceMs;
      return (await read()).filter((e) => e.ipHash === ipHash && Date.parse(e.receivedAt) >= since).length;
    },
  };
}

// On Vercel without Supabase settings, say so clearly instead of failing silently
function missingDatabase() {
  const fail = async () => {
    throw new Error("Supabase not connected: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel, then redeploy.");
  };
  const db = { name: "none (Supabase not connected)" };
  for (const fn of ["searchProperties", "getProperty", "relatedTo", "addEnquiry", "listEnquiries", "countRecentEnquiries"]) db[fn] = fail;
  return db;
}

export const db = url && key ? supabaseDb() : process.env.VERCEL ? missingDatabase() : fileDb();
