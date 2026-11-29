// =========================================================
// NESTWELL BACKEND
//
//   npm run dev   -> http://localhost:4000  (restarts when you save a file)
//
// What it does:
//   1. Serves the website (everything in public/)
//   2. API for listings:   GET  /api/properties?city=Lagos&beds=3
//                          GET  /api/properties/:id
//   3. Saves enquiries:    POST /api/enquiries   -> data/enquiries.json
//   4. Admin page:         GET  /admin           (password protected)
// =========================================================

import express from "express";
import { readFile, writeFile } from "node:fs/promises";
import { existsSync, appendFileSync } from "node:fs";
import { randomBytes, timingSafeEqual } from "node:crypto";

const PORT = Number(process.env.PORT) || 4000;
const ENQUIRIES_FILE = "data/enquiries.json";

// ---- Admin password: from .env, or make one the first time and save it there ----
let ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (!ADMIN_PASSWORD) {
  ADMIN_PASSWORD = randomBytes(9).toString("base64url");
  appendFileSync(".env", `${existsSync(".env") ? "\n" : ""}ADMIN_PASSWORD=${ADMIN_PASSWORD}\n`);
  console.log("Created an admin password and saved it in .env");
}

// ---- Load the listings once at startup ----
// `await` waits for the file to be read. Reading files takes time, so Node
// does it in the background (asynchronously) instead of freezing.
const properties = JSON.parse(await readFile("data/properties.json", "utf8"));
const INTERIORS = ["living", "kitchen", "bedroom", "bathroom"].map((r) => `images/interior-${r}.webp`);

// The JSON stores only facts; picture paths are added here so the
// website doesn't have to know how images are named.
const withImages = (p) => ({
  ...p, // "spread": copy every field of p
  image: `images/${p.id}.webp`,
  thumb: `images/${p.id}-sm.webp`,
  gallery: [`images/${p.id}.webp`, ...INTERIORS],
});

// ---- Search: the same idea as module-2/5-search.js ----
const SORTS = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  "beds-desc": (a, b) => b.beds - a.beds,
};

function search({ status, city, type, beds, max, featured, sort } = {}) {
  const results = properties.filter(
    (p) =>
      (!status || p.status === status) &&
      (!city || p.city === city) &&
      (!type || p.type === type) &&
      (!beds || p.beds >= Number(beds)) &&
      (!max || p.price <= Number(max)) &&
      (!featured || p.featured === true),
  );
  return SORTS[sort] ? results.toSorted(SORTS[sort]) : results;
}

// =========================================================
const app = express();
app.use(express.json({ limit: "20kb" })); // read JSON sent by the browser (form data)
app.use(express.static("public"));        // serve the website files

// Every request gets logged in the terminal, so you can watch the site work
app.use((req, res, next) => {
  res.on("finish", () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
  next();
});

// ---- GET /api/properties : list, with optional filters in the query string ----
// req.query is the part after "?" as an object: ?city=Lagos -> { city: "Lagos" }
app.get("/api/properties", (req, res) => {
  const results = search(req.query).map(withImages);
  res.json({ count: results.length, properties: results });
});

// ---- GET /api/properties/:id : one property + 3 similar ones ----
// ":id" is a ROUTE PARAMETER: /api/properties/kaduna-bungalow -> req.params.id = "kaduna-bungalow"
app.get("/api/properties/:id", (req, res) => {
  const p = properties.find((x) => x.id === req.params.id);
  if (!p) return res.status(404).json({ error: "Property not found" }); // 404 = not found

  const similar = properties
    .filter((x) => x.id !== p.id && (x.city === p.city || x.status === p.status))
    .toSorted((a, b) => (b.status === p.status) - (a.status === p.status) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 3);

  res.json({ property: withImages(p), similar: similar.map(withImages) });
});

// =========================================================
// ENQUIRIES
// =========================================================

// Never trust what the browser sends: check every field on the server too.
// (The browser's checks can be skipped by anyone who sends a request directly.)
const TOPICS = ["buy", "rent", "sell", "other", "viewing"];
function validateEnquiry(body) {
  const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const e = {
    name: clean(body?.name, 100),
    email: clean(body?.email, 200),
    phone: clean(body?.phone, 30),
    message: clean(body?.message, 2000),
    topic: TOPICS.includes(body?.topic) ? body.topic : body?.property ? "viewing" : "other",
    propertyId: properties.some((p) => p.id === body?.propertyId) ? body.propertyId : null,
  };
  const errors = {};
  if (!e.name) errors.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email)) errors.email = "Please enter a valid email address.";
  if (e.phone && !/^[+\d][\d\s()-]{5,}$/.test(e.phone)) errors.phone = "That phone number doesn't look right.";
  if (!e.message) errors.message = "Please write a message.";
  return { enquiry: e, errors };
}

async function readEnquiries() {
  try {
    return JSON.parse(await readFile(ENQUIRIES_FILE, "utf8"));
  } catch {
    return []; // no file yet = no enquiries yet
  }
}

// Two enquiries arriving at the same moment could both read the file,
// add one each, and the second save would wipe out the first.
// This "queue" makes saves happen one after another.
let saving = Promise.resolve();
function saveEnquiry(enquiry) {
  saving = saving.then(async () => {
    const all = await readEnquiries();
    all.push(enquiry);
    await writeFile(ENQUIRIES_FILE, JSON.stringify(all, null, 2));
  });
  return saving;
}

// Simple spam protection: at most 5 enquiries per 10 minutes from one address
const recent = new Map();
function tooMany(ip) {
  const now = Date.now();
  const times = (recent.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  times.push(now);
  recent.set(ip, times);
  return times.length > 5;
}

// ---- POST /api/enquiries : save a form ----
app.post("/api/enquiries", async (req, res) => {
  if (tooMany(req.ip)) return res.status(429).json({ error: "Too many messages. Please try again in a few minutes." });

  const { enquiry, errors } = validateEnquiry(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: "Please fix the highlighted fields.", errors });

  enquiry.id = randomBytes(6).toString("hex");
  enquiry.receivedAt = new Date().toISOString();
  if (enquiry.propertyId) enquiry.propertyTitle = properties.find((p) => p.id === enquiry.propertyId).title;

  try {
    await saveEnquiry(enquiry);
  } catch (err) {
    console.error("Could not save enquiry:", err);
    return res.status(500).json({ error: "Sorry, something went wrong. Please try again." });
  }
  console.log(`📩 New enquiry from ${enquiry.name}${enquiry.propertyTitle ? ` about "${enquiry.propertyTitle}"` : ""}`);
  res.status(201).json({ ok: true, id: enquiry.id }); // 201 = created
});

// =========================================================
// ADMIN PAGE: see every enquiry (browser asks for a password)
// =========================================================
function requireAdmin(req, res, next) {
  // "Basic auth": the browser sends "Basic base64(user:password)"
  const [, encoded = ""] = (req.headers.authorization || "").split(" ");
  const password = Buffer.from(encoded, "base64").toString().split(":").slice(1).join(":");
  const a = Buffer.from(password);
  const b = Buffer.from(ADMIN_PASSWORD);
  // timingSafeEqual compares without leaking hints through timing
  if (a.length === b.length && timingSafeEqual(a, b)) return next();
  res.set("WWW-Authenticate", 'Basic realm="Nestwell admin"').status(401).send("Password required");
}

// Text from visitors must be "escaped" before going into HTML, or someone
// could type <script> into a form and run code on the admin page.
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

app.get("/admin", requireAdmin, async (req, res) => {
  const all = (await readEnquiries()).toReversed(); // newest first
  const rows = all
    .map(
      (e) => `<tr>
        <td>${esc(new Date(e.receivedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }))}</td>
        <td><strong>${esc(e.name)}</strong><br><a href="mailto:${esc(e.email)}">${esc(e.email)}</a>${e.phone ? `<br>${esc(e.phone)}` : ""}</td>
        <td>${e.propertyId ? `<a href="/property.html?id=${esc(e.propertyId)}">${esc(e.propertyTitle)}</a>` : esc(e.topic)}</td>
        <td>${esc(e.message)}</td>
      </tr>`,
    )
    .join("");
  res.send(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Enquiries · Nestwell admin</title><link rel="stylesheet" href="/css/styles.css">
<style>table{width:100%;border-collapse:collapse;font-size:.92rem}th,td{text-align:left;vertical-align:top;padding:.8rem;border-bottom:1px solid var(--line)}th{background:var(--sand)}td:last-child{white-space:pre-wrap;max-width:420px}</style>
</head><body><main class="section"><div class="container">
<p class="eyebrow">Admin</p><h1 class="page-title">Enquiries (${all.length})</h1>
${all.length ? `<div style="overflow-x:auto"><table><thead><tr><th>Received</th><th>From</th><th>About</th><th>Message</th></tr></thead><tbody>${rows}</tbody></table></div>` : "<p class='muted'>No enquiries yet. Send one from the website to see it here.</p>"}
<p style="margin-top:2rem"><a href="/">← Back to the website</a></p></div></main></body></html>`);
});

// Anything else under /api is a 404 in JSON (not an HTML page)
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

app.listen(PORT, () => {
  console.log(`\nNestwell is live at http://localhost:${PORT}`);
  console.log(`Admin page:        http://localhost:${PORT}/admin  (any username; password is ADMIN_PASSWORD in .env)\n`);
});
