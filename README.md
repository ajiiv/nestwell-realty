# Nestwell Realty (practice project)

A real estate website for a fictional Nigerian agency: search and filter listings, property pages with a photo gallery and map, and enquiry forms. Plain HTML, CSS and JavaScript, no build tools. Open `index.html` in a browser.

## Pages
- `index.html`: home: hero search, featured homes, browse by city
- `properties.html`: all listings with filters (buy/rent, city, type, bedrooms, max price, sort). Filters are kept in the address bar, e.g. `properties.html?city=Lagos&beds=3`
- `property.html?id=…`: one property: gallery, key facts, features, map, "Book a viewing" form, similar homes
- `contact.html`: contact form (`contact.html?topic=sell` pre-selects the topic)

## How it fits together
- `js/data.js`: **all the listings**. Add or edit a property here and every page updates.
- `js/common.js`: shared code: price formatting, property cards, mobile menu, enquiry forms
- `js/home.js`, `js/properties.js`, `js/property.js`, `js/contact.js`: one script per page
- `css/styles.css`: the whole look; colours are variables at the top
- `images/`: web-sized photos (`name.webp` large, `name-sm.webp` for cards). Generated with Higgsfield (Z Image). Originals are in `art-source/` (not in git).

## Good to know
- Forms don't send anywhere yet: there's no server. Enquiries are saved in the browser (localStorage key `nestwell:enquiries`) to show the flow. To make them real, connect a form service or a small server.
- Maps use OpenStreetMap's free embed (no account or key needed).
- Everything here (agency, agents, listings, prices) is made up.
