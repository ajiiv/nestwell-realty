// =========================================================
// TALKING TO THE BACKEND
// The listings now live on the server. These functions ask for them
// with fetch() and wait for the answer with await.
//
// fetch(url)        -> sends a request, gives back a "response"
// await res.json()  -> reads the response body as JavaScript data
// =========================================================

async function apiGet(url) {
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Server error ${res.status}`);
  return res.json();
}

// getProperties({ city: "Lagos", beds: 3 }) -> GET /api/properties?city=Lagos&beds=3
async function getProperties(filters = {}) {
  const set = Object.entries(filters).filter(([, v]) => v !== "" && v != null);
  const query = new URLSearchParams(set).toString();
  const data = await apiGet(`/api/properties${query ? `?${query}` : ""}`);
  return data.properties;
}

// getProperty("kaduna-bungalow") -> { property, similar }, or null if it doesn't exist
function getProperty(id) {
  return apiGet(`/api/properties/${encodeURIComponent(id)}`);
}

// sendEnquiry({...}) -> POST /api/enquiries with the form as JSON
async function sendEnquiry(enquiry) {
  const res = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enquiry),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Sorry, something went wrong. Please try again.");
    err.fields = data.errors || {}; // which fields the server rejected
    throw err;
  }
  return data;
}

// Shown in place of the listings if the server can't be reached
function showLoadError(container) {
  const p = document.createElement("p");
  p.className = "load-error";
  p.textContent = "Couldn't load properties. Is the server running? (npm run dev)";
  container.replaceChildren(p);
}
