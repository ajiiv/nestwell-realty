// =========================================================
// THE LISTINGS. Every page reads from this one list, so to add,
// change or remove a property you only edit this file.
//
// status: "sale" (price = total) or "rent" (price = per year)
// lat/lng: where the map pin goes
// All properties, prices and the agency are made up (practice project).
// =========================================================

const INTERIORS = ["images/interior-living.webp", "images/interior-kitchen.webp", "images/interior-bedroom.webp", "images/interior-bathroom.webp"];

const PROPERTIES = [
  {
    id: "lekki-family-home",
    title: "Modern Family Home with Balconies",
    type: "House",
    status: "sale",
    price: 285000000,
    city: "Lagos",
    area: "Lekki Phase 1",
    beds: 4, baths: 5, size: 420, parking: 3,
    lat: 6.4478, lng: 3.4723,
    featured: true,
    features: ["Fitted kitchen", "Two balconies", "Boys' quarters", "24/7 security", "Backup generator", "Interlocked compound"],
    description: "A bright two-storey home on a quiet close in Lekki Phase 1. Floor-to-ceiling windows, warm wood finishes and an open-plan ground floor make it ideal for a growing family, with every bedroom en suite and a spacious paved compound.",
  },
  {
    id: "ikoyi-penthouse",
    title: "Lagoon-View Penthouse",
    type: "Penthouse",
    status: "rent",
    price: 45000000,
    city: "Lagos",
    area: "Ikoyi",
    beds: 3, baths: 4, size: 310, parking: 2,
    lat: 6.452, lng: 3.435,
    featured: true,
    features: ["Private terrace", "Lagoon views", "Gym & pool", "Elevator", "Serviced", "Concierge"],
    description: "Top-floor living in one of Ikoyi's newest towers. A wraparound terrace looks over the lagoon and city skyline, and residents share a pool, gym and 24-hour concierge. Fully serviced, with service charge included.",
  },
  {
    id: "vi-apartment",
    title: "Serviced 2-Bedroom Apartment",
    type: "Apartment",
    status: "rent",
    price: 18000000,
    city: "Lagos",
    area: "Victoria Island",
    beds: 2, baths: 2, size: 140, parking: 1,
    lat: 6.4281, lng: 3.4219,
    features: ["Serviced", "Balcony", "Gated", "Fibre internet", "Water treatment"],
    description: "A smart, low-maintenance apartment minutes from the Victoria Island business district. Gated building with secure parking, steady power and fibre internet, ready to move into.",
  },
  {
    id: "maitama-mansion",
    title: "Six-Bedroom Villa with Pool",
    type: "House",
    status: "sale",
    price: 950000000,
    city: "Abuja",
    area: "Maitama",
    beds: 6, baths: 7, size: 950, parking: 6,
    lat: 9.0882, lng: 7.4934,
    featured: true,
    features: ["Swimming pool", "Cinema room", "Staff quarters", "Landscaped garden", "Smart home", "Solar power"],
    description: "A statement home in Maitama with views towards the hills. Grand reception rooms open onto a pool terrace and landscaped lawn, with a cinema room, staff quarters and solar backup throughout.",
  },
  {
    id: "gwarinpa-terrace",
    title: "New 4-Bedroom Terrace Duplex",
    type: "Terrace",
    status: "sale",
    price: 120000000,
    city: "Abuja",
    area: "Gwarinpa",
    beds: 4, baths: 4, size: 260, parking: 2,
    lat: 9.1099, lng: 7.4042,
    features: ["Newly built", "Gated estate", "Fitted kitchen", "Boys' quarters", "Paved roads"],
    description: "Brand-new terrace duplex in a secure Gwarinpa estate. Four en-suite bedrooms, a modern fitted kitchen and a private front yard, with good roads and quick access to the city centre.",
  },
  {
    id: "kaduna-bungalow",
    title: "Three-Bedroom Bungalow with Garden",
    type: "Bungalow",
    status: "sale",
    price: 45000000,
    city: "Kaduna",
    area: "Barnawa",
    beds: 3, baths: 3, size: 180, parking: 2,
    lat: 10.4806, lng: 7.434,
    features: ["Garden", "Fenced compound", "Borehole", "Quiet street", "Prepaid meter"],
    description: "A tidy, well-kept bungalow on a quiet Barnawa street. Three bedrooms, a shaded garden with a mango tree, borehole water and a fully fenced compound: a calm family home at a fair price.",
  },
  {
    id: "kaduna-flat",
    title: "Two-Bedroom Flat in Malali GRA",
    type: "Apartment",
    status: "rent",
    price: 1800000,
    city: "Kaduna",
    area: "Malali GRA",
    beds: 2, baths: 2, size: 95, parking: 1,
    lat: 10.548, lng: 7.452,
    features: ["Shaded parking", "Borehole", "Security", "Tiled throughout"],
    description: "A clean, airy flat in a small, well-managed block in Malali GRA. Two bedrooms, tiled throughout, with shaded parking and a caretaker on site.",
  },
  {
    id: "ph-semi-detached",
    title: "Semi-Detached Duplex in GRA Phase 2",
    type: "Duplex",
    status: "sale",
    price: 150000000,
    city: "Port Harcourt",
    area: "GRA Phase 2",
    beds: 4, baths: 5, size: 300, parking: 3,
    lat: 4.8156, lng: 7.005,
    features: ["Family lounge", "Fitted kitchen", "Boys' quarters", "Gated", "Green surroundings"],
    description: "A modern semi-detached duplex in leafy GRA Phase 2. A family lounge upstairs, a fitted kitchen and four en-suite bedrooms, in a secure, green neighbourhood close to schools.",
  },
  {
    id: "yaba-studio",
    title: "Furnished Studio near Unilag",
    type: "Studio",
    status: "rent",
    price: 2500000,
    city: "Lagos",
    area: "Yaba",
    beds: 1, baths: 1, size: 40, parking: 0,
    lat: 6.5095, lng: 3.3711,
    features: ["Furnished", "Kitchenette", "Work desk", "Fibre internet", "Close to transport"],
    description: "A compact, fully furnished studio a short walk from Yaba's tech hub and the university. A smart choice for a young professional or student who wants to live close to everything.",
  },
];

// Each property's photos: its own picture first, then shared interior shots
for (const p of PROPERTIES) {
  p.image = `images/${p.id}.webp`;
  p.thumb = `images/${p.id}-sm.webp`;
  p.gallery = [p.image, ...INTERIORS];
}
