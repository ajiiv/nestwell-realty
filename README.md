# Nestwell Realty (practice project)

A real estate website for a fictional Nigerian agency, with a Node + Express backend: search and filter listings, property pages with a gallery and map, and enquiry forms that really save. An admin page shows the enquiries.

**Live:** https://nestwell-realty.vercel.app · Admin: https://nestwell-realty.vercel.app/admin

Deployed on Vercel from GitHub: every `git push` to `main` redeploys automatically. Listings and enquiries are stored in **Supabase** (a hosted Postgres database). On your PC without Supabase settings, it falls back to `data/properties.json` and `data/enquiries.json`.

## Set up Supabase (once)
1. In the Supabase dashboard, open your project and go to **SQL Editor**, then **New query**. Paste [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. This creates the `properties` and `enquiries` tables with security rules. (Tables made before this file existed: run [`supabase/fix-existing-tables.sql`](supabase/fix-existing-tables.sql) instead.)
2. Do the same with [`supabase/seed.sql`](supabase/seed.sql) to load the listings.
3. Go to **Project Settings → API** and copy the Project URL and the **secret** (service_role) key.
4. On your PC: copy `.env.example` to `.env` and fill in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
5. Online: in Vercel, open **Settings → Environment Variables** and add them as `NESTWELL_SUPABASE_URL` and `NESTWELL_SUPABASE_SERVICE_ROLE_KEY` (these names win over the `SUPABASE_*` ones that Vercel's Supabase integration manages, which point at a different database), then redeploy.

The secret key gets past the database's security rules, so it lives only on the server. The website in `public/` never talks to Supabase directly; it goes through the API below.

To change listings, either edit them in Supabase's **Table Editor**, or edit `data/properties.json`, run `npm run seed:sql`, and run the new `seed.sql` (existing listings are updated by `id`). New listings need photos in `public/images/` named `<id>.webp` and `<id>-sm.webp`.

## Run it
```
npm install
npm run dev
```
Then open http://localhost:4000. (`npm run dev` restarts the server whenever you save `server.js`.)

- Admin page: http://localhost:4000/admin. Any username; the password is `ADMIN_PASSWORD` in `.env` (created automatically the first time).
- The pages need the server now: opening the HTML files directly won't load listings.

## How it fits together
```
public/              the website (the only folder visitors can see)
  *.html             pages
  js/api.js          talks to the backend with fetch()
  js/common.js       price format, property cards, menu, enquiry forms
  js/home.js, properties.js, property.js, contact.js   one per page
  css/styles.css     the whole look
  images/            web-sized photos (Higgsfield, Z Image)
data/
  properties.json    the listings (source for seed.sql, and the offline fallback)
  enquiries.json     offline enquiries (only without Supabase; not in git)
supabase/
  schema.sql         the database tables and security rules
  seed.sql           the listings as SQL (made by npm run seed:sql)
server.js            the backend (routes, checks, admin page)
db.js                every database query (Supabase, or the JSON files offline)
```

## API
| Request | Returns |
|---|---|
| `GET /api/properties` | all listings; filters: `status` (sale/rent), `city`, `type`, `beds` (minimum), `max` (price), `featured=1`, `sort` (price-asc, price-desc, beds-desc) |
| `GET /api/properties/:id` | `{ property, similar }`, or 404 |
| `POST /api/enquiries` | JSON `{ name, email, phone?, message, topic?, propertyId? }` → 201 saved, 400 with field errors, 429 if too many |
| `GET /admin` | enquiries table (password) |

The server checks every enquiry field itself (never trusting the browser), limits each visitor to 5 enquiries per 10 minutes (counted in the database, using a hashed IP address), and escapes visitor text on the admin page. Row Level Security is on for both tables: anyone may read listings, and only the server can read or write enquiries.

Everything here (agency, agents, listings, prices) is made up.
