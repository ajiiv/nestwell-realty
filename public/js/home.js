// Home page: featured listings and a tile per city, both from the server

document.addEventListener("DOMContentLoaded", async () => {
  const featured = document.getElementById("featured");
  const cities = document.getElementById("cities");

  let all;
  try {
    // Ask the server for every property (one request; we split it up below)
    all = await getProperties();
  } catch {
    showLoadError(featured);
    return;
  }

  all.filter((p) => p.featured).forEach((p) => featured.append(createCard(p)));

  // One tile per city, with a count and a photo from that city
  const byCity = Map.groupBy(all, (p) => p.city); // { Lagos: [...], Abuja: [...] }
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
