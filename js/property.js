// =========================================================
// Property page: reads ?id=… from the address, finds that
// property in PROPERTIES, and fills the page in.
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  const id = new URLSearchParams(location.search).get("id");
  const p = PROPERTIES.find((x) => x.id === id);

  if (!p) {
    document.getElementById("property").hidden = true;
    document.getElementById("not-found").hidden = false;
    return;
  }

  const $ = (elId) => document.getElementById(elId);
  document.title = `${p.title}, ${p.area} · Nestwell Realty`;

  // ---- Heading ----
  $("badge").textContent = p.status === "rent" ? "For rent" : "For sale";
  $("badge").classList.add(`badge-${p.status}`);
  $("title").textContent = p.title;
  $("place").textContent = `${p.type} · ${p.area}, ${p.city}`;
  $("price").textContent = formatPrice(p);

  // ---- Photo gallery: click a thumbnail to show it big ----
  const main = $("main-photo");
  const labels = ["Outside", "Living room", "Kitchen", "Bedroom", "Bathroom"];
  function show(i) {
    main.src = p.gallery[i];
    main.alt = `${p.title}: ${labels[i] || "photo " + (i + 1)}`;
    thumbs.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", String(i === j)));
  }
  const thumbs = $("thumbs");
  p.gallery.forEach((src, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", `Show photo: ${labels[i] || i + 1}`);
    const img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    b.append(img);
    b.addEventListener("click", () => show(i));
    thumbs.append(b);
  });
  show(0);

  // ---- Key facts and features ----
  const facts = [
    ["Bedrooms", p.beds],
    ["Bathrooms", p.baths],
    ["Floor area", `${p.size} m²`],
    ["Parking", p.parking ? `${p.parking} car${p.parking > 1 ? "s" : ""}` : "Street"],
  ];
  for (const [label, value] of facts) {
    const li = document.createElement("li");
    const v = document.createElement("strong");
    v.textContent = value;
    const l = document.createElement("span");
    l.textContent = label;
    li.append(v, l);
    $("key-facts").append(li);
  }
  $("description").textContent = p.description;
  for (const f of p.features) {
    const li = document.createElement("li");
    li.textContent = f;
    $("features").append(li);
  }

  // ---- Map: OpenStreetMap needs no account or key ----
  const d = 0.012; // how far to zoom out around the pin
  const bbox = [p.lng - d, p.lat - d * 0.6, p.lng + d, p.lat + d * 0.6].join(",");
  $("map").src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.lat},${p.lng}`;

  // ---- Enquiry form, pre-filled with this property ----
  const form = $("enquiry");
  function prefill() {
    $("enquiry-property").value = `${p.title} (${p.area}, ${p.city}) [${p.id}]`;
    $("enquiry-message").value = `Hi, I'm interested in the ${p.title.toLowerCase()} in ${p.area}. When could I view it?`;
  }
  prefill();
  form.addEventListener("reset", () => setTimeout(prefill)); // after sending, get ready for another
  initEnquiryForm(form);

  // ---- Similar: same city or same buy/rent, closest in price ----
  const similar = PROPERTIES.filter((x) => x.id !== p.id && (x.city === p.city || x.status === p.status))
    .sort((a, b) => (b.status === p.status) - (a.status === p.status) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 3);
  $("similar").append(...similar.map(createCard));
});
