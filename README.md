# Nestwell Realty (practice project)

A real estate website for a fictional Nigerian agency, with a Node + Express backend: search and filter listings, property pages with a gallery and map, and enquiry forms that really save. An admin page shows the enquiries.

**Live:** https://nestwell-realty.vercel.app · Admin: https://nestwell-realty.vercel.app/admin

Deployed on Vercel from GitHub: every `git push` to `main` redeploys automatically. Online, enquiries are stored in Upstash Redis (connected in Vercel → Storage); on your PC they go to `data/enquiries.json`.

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
  properties.json    the listings (edit here; restart the server)
  enquiries.json     enquiries received (created on the first one; not in git)
server.js            the backend
```

## API
| Request | Returns |
|---|---|
| `GET /api/properties` | all listings; filters: `status` (sale/rent), `city`, `type`, `beds` (minimum), `max` (price), `featured=1`, `sort` (price-asc, price-desc, beds-desc) |
| `GET /api/properties/:id` | `{ property, similar }`, or 404 |
| `POST /api/enquiries` | JSON `{ name, email, phone?, message, topic?, propertyId? }` → 201 saved, 400 with field errors, 429 if too many |
| `GET /admin` | enquiries table (password) |

The server checks every enquiry field itself (never trusting the browser), limits each visitor to 5 enquiries per 10 minutes, escapes visitor text on the admin page, and saves enquiries one at a time so none get lost.

Everything here (agency, agents, listings, prices) is made up.
