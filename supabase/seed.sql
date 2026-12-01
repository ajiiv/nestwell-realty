-- Generated from data/properties.json by: npm run seed:sql  (don't edit by hand)
insert into public.properties (id, title, type, status, price, city, area, beds, baths, size, parking, lat, lng, featured, features, description) values
  ('lekki-family-home', 'Modern Family Home with Balconies', 'House', 'sale', 285000000, 'Lagos', 'Lekki Phase 1', 4, 5, 420, 3, 6.4478, 3.4723, true, array['Fitted kitchen', 'Two balconies', 'Boys'' quarters', '24/7 security', 'Backup generator', 'Interlocked compound']::text[], 'A bright two-storey home on a quiet close in Lekki Phase 1. Floor-to-ceiling windows, warm wood finishes and an open-plan ground floor make it ideal for a growing family, with every bedroom en suite and a spacious paved compound.'),
  ('ikoyi-penthouse', 'Lagoon-View Penthouse', 'Penthouse', 'rent', 45000000, 'Lagos', 'Ikoyi', 3, 4, 310, 2, 6.452, 3.435, true, array['Private terrace', 'Lagoon views', 'Gym & pool', 'Elevator', 'Serviced', 'Concierge']::text[], 'Top-floor living in one of Ikoyi''s newest towers. A wraparound terrace looks over the lagoon and city skyline, and residents share a pool, gym and 24-hour concierge. Fully serviced, with service charge included.'),
  ('vi-apartment', 'Serviced 2-Bedroom Apartment', 'Apartment', 'rent', 18000000, 'Lagos', 'Victoria Island', 2, 2, 140, 1, 6.4281, 3.4219, false, array['Serviced', 'Balcony', 'Gated', 'Fibre internet', 'Water treatment']::text[], 'A smart, low-maintenance apartment minutes from the Victoria Island business district. Gated building with secure parking, steady power and fibre internet, ready to move into.'),
  ('maitama-mansion', 'Six-Bedroom Villa with Pool', 'House', 'sale', 950000000, 'Abuja', 'Maitama', 6, 7, 950, 6, 9.0882, 7.4934, true, array['Swimming pool', 'Cinema room', 'Staff quarters', 'Landscaped garden', 'Smart home', 'Solar power']::text[], 'A statement home in Maitama with views towards the hills. Grand reception rooms open onto a pool terrace and landscaped lawn, with a cinema room, staff quarters and solar backup throughout.'),
  ('gwarinpa-terrace', 'New 4-Bedroom Terrace Duplex', 'Terrace', 'sale', 120000000, 'Abuja', 'Gwarinpa', 4, 4, 260, 2, 9.1099, 7.4042, false, array['Newly built', 'Gated estate', 'Fitted kitchen', 'Boys'' quarters', 'Paved roads']::text[], 'Brand-new terrace duplex in a secure Gwarinpa estate. Four en-suite bedrooms, a modern fitted kitchen and a private front yard, with good roads and quick access to the city centre.'),
  ('kaduna-bungalow', 'Three-Bedroom Bungalow with Garden', 'Bungalow', 'sale', 45000000, 'Kaduna', 'Barnawa', 3, 3, 180, 2, 10.4806, 7.434, false, array['Garden', 'Fenced compound', 'Borehole', 'Quiet street', 'Prepaid meter']::text[], 'A tidy, well-kept bungalow on a quiet Barnawa street. Three bedrooms, a shaded garden with a mango tree, borehole water and a fully fenced compound: a calm family home at a fair price.'),
  ('kaduna-flat', 'Two-Bedroom Flat in Malali GRA', 'Apartment', 'rent', 1800000, 'Kaduna', 'Malali GRA', 2, 2, 95, 1, 10.548, 7.452, false, array['Shaded parking', 'Borehole', 'Security', 'Tiled throughout']::text[], 'A clean, airy flat in a small, well-managed block in Malali GRA. Two bedrooms, tiled throughout, with shaded parking and a caretaker on site.'),
  ('ph-semi-detached', 'Semi-Detached Duplex in GRA Phase 2', 'Duplex', 'sale', 150000000, 'Port Harcourt', 'GRA Phase 2', 4, 5, 300, 3, 4.8156, 7.005, false, array['Family lounge', 'Fitted kitchen', 'Boys'' quarters', 'Gated', 'Green surroundings']::text[], 'A modern semi-detached duplex in leafy GRA Phase 2. A family lounge upstairs, a fitted kitchen and four en-suite bedrooms, in a secure, green neighbourhood close to schools.'),
  ('yaba-studio', 'Furnished Studio near Unilag', 'Studio', 'rent', 2500000, 'Lagos', 'Yaba', 1, 1, 40, 0, 6.5095, 3.3711, false, array['Furnished', 'Kitchenette', 'Work desk', 'Fibre internet', 'Close to transport']::text[], 'A compact, fully furnished studio a short walk from Yaba''s tech hub and the university. A smart choice for a young professional or student who wants to live close to everything.')
on conflict (id) do update set
  title = excluded.title,
  type = excluded.type,
  status = excluded.status,
  price = excluded.price,
  city = excluded.city,
  area = excluded.area,
  beds = excluded.beds,
  baths = excluded.baths,
  size = excluded.size,
  parking = excluded.parking,
  lat = excluded.lat,
  lng = excluded.lng,
  featured = excluded.featured,
  features = excluded.features,
  description = excluded.description;
