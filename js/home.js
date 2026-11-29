// Home page: show the featured listings and a tile for each city

document.addEventListener("DOMContentLoaded", () => {
  const featured = document.getElementById("featured");
  PROPERTIES.filter((p) => p.featured).forEach((p) => featured.append(createCard(p)));

  // One tile per city, with a count and a photo from that city
  const cities = document.getElementById("cities");
  const byCity = new Map();
  for (const p of PROPERTIES) {
    if (!byCity.has(p.city)) byCity.set(p.city, []);
    byCity.get(p.city).push(p);
  }
  for (const [city, list] of byCity) {
    const a = document.createElement("a");
    a.className = "city";
    a.href = `properties.html?city=${encodeURIComponent(city)}`;
    a.style.backgroundImage = `url("${list[0].thumb}")`;
    const name = document.createElement("strong");
    name.textContent = city;
    const count = document.createElement("span");
    count.textContent = `${list.length} propert${list.length === 1 ? "y" : "ies"}`;
    a.append(name, count);
    cities.append(a);
  }
});
