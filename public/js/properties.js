// =========================================================
// Listings page: asks the server for listings that match the filters.
// The filters live in the address bar (?city=Lagos&beds=3), so a
// search from the home page arrives already filtered, and a
// filtered page can be bookmarked or shared.
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("filters");
  const results = document.getElementById("results");
  const count = document.getElementById("count");
  const empty = document.getElementById("empty");
  const title = document.getElementById("page-title");

  // 1. Copy the address-bar filters into the form
  const params = new URLSearchParams(location.search);
  for (const [key, value] of params) {
    if (form.elements[key]) form.elements[key].value = value;
  }

  // 2. Ask the SERVER for the properties that match the form.
  //    The filtering now happens on the server (see search() in server.js).
  let latest = 0; // if filters change quickly, only show the newest answer
  async function render() {
    const f = Object.fromEntries(new FormData(form));
    const ticket = ++latest;
    results.setAttribute("aria-busy", "true");

    let list;
    try {
      list = await getProperties(f); // -> GET /api/properties?city=…&beds=…
    } catch {
      showLoadError(results);
      return;
    } finally {
      results.removeAttribute("aria-busy");
    }
    if (ticket !== latest) return; // a newer search already finished

    results.replaceChildren(...list.map(createCard));
    count.textContent = `${list.length} propert${list.length === 1 ? "y" : "ies"} found`;
    empty.hidden = list.length > 0;

    // Heading that describes the search, e.g. "Homes to rent in Lagos"
    const what = f.status === "rent" ? "Homes to rent" : f.status === "sale" ? "Homes for sale" : "All properties";
    title.textContent = f.city ? `${what} in ${f.city}` : what;
    document.title = `${title.textContent} · Nestwell Realty`;

    // Highlight Buy / Rent in the menu
    document.querySelectorAll("[data-status]").forEach((a) => {
      if (a.dataset.status === f.status) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });

    // Keep the address bar in step (only the filters that are set)
    const query = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  }

  form.addEventListener("change", render);
  document.getElementById("reset").addEventListener("click", () => {
    form.reset();
    render();
  });
  render();
});
