// Turns data/properties.json into supabase/seed.sql
//   npm run seed:sql   then paste seed.sql into Supabase's SQL Editor and Run.
// Running the SQL again updates listings that already exist (same id).

import { writeFileSync } from "node:fs";
import properties from "../data/properties.json" with { type: "json" };

// Text in SQL goes inside '...', and a ' inside it is written twice
const text = (v) => (v == null ? "null" : `'${String(v).replaceAll("'", "''")}'`);
const num = (v) => (v == null || !Number.isFinite(Number(v)) ? "null" : String(Number(v)));
const list = (arr = []) => `array[${arr.map(text).join(", ")}]::text[]`;

const COLUMNS = ["id", "title", "type", "status", "price", "city", "area", "beds", "baths", "size", "parking", "lat", "lng", "featured", "features", "description"];

const rows = properties.map((p) =>
  `  (${[
    text(p.id), text(p.title), text(p.type), text(p.status), num(p.price), text(p.city), text(p.area),
    num(p.beds ?? 0), num(p.baths ?? 0), num(p.size), num(p.parking ?? 0), num(p.lat), num(p.lng),
    p.featured ? "true" : "false", list(p.features), text(p.description),
  ].join(", ")})`,
);

const sql = `-- Generated from data/properties.json by: npm run seed:sql  (don't edit by hand)
insert into public.properties (${COLUMNS.join(", ")}) values
${rows.join(",\n")}
on conflict (id) do update set
${COLUMNS.filter((c) => c !== "id").map((c) => `  ${c} = excluded.${c}`).join(",\n")};
`;

writeFileSync(new URL("./seed.sql", import.meta.url), sql);
console.log(`Wrote supabase/seed.sql with ${properties.length} listings`);
