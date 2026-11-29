// =========================================================
// SHARED CODE used on every page.
// =========================================================

// ---- Prices: 285000000 -> "₦285,000,000" (and "/ year" for rentals) ----
function formatPrice(p) {
  const amount = "₦" + p.price.toLocaleString("en-NG");
  return p.status === "rent" ? `${amount} / year` : amount;
}

// ---- One property card (built with DOM methods, no innerHTML with data) ----
function createCard(p) {
  const card = document.createElement("article");
  card.className = "card";

  const link = document.createElement("a");
  link.className = "card-link";
  link.href = `property.html?id=${encodeURIComponent(p.id)}`;

  const media = document.createElement("div");
  media.className = "card-media";
  const img = document.createElement("img");
  img.src = p.thumb;
  img.alt = `${p.title} in ${p.area}, ${p.city}`;
  img.loading = "lazy";
  const badge = document.createElement("span");
  badge.className = `badge badge-${p.status}`;
  badge.textContent = p.status === "rent" ? "For rent" : "For sale";
  media.append(img, badge);

  const body = document.createElement("div");
  body.className = "card-body";
  const price = document.createElement("p");
  price.className = "card-price";
  price.textContent = formatPrice(p);
  const title = document.createElement("h3");
  title.className = "card-title";
  title.textContent = p.title;
  const place = document.createElement("p");
  place.className = "card-place";
  place.textContent = `${p.area}, ${p.city}`;

  const facts = document.createElement("ul");
  facts.className = "facts";
  facts.setAttribute("aria-label", "Key facts");
  for (const [icon, text] of [
    ["bed", `${p.beds} bed${p.beds > 1 ? "s" : ""}`],
    ["bath", `${p.baths} bath${p.baths > 1 ? "s" : ""}`],
    ["size", `${p.size} m²`],
  ]) {
    const li = document.createElement("li");
    li.dataset.icon = icon;
    li.textContent = text;
    facts.append(li);
  }

  body.append(price, title, place, facts);
  link.append(media, body);
  card.append(link);
  return card;
}

// ---- Mobile menu button ----
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
  }
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
});

// ---- Enquiry forms: now really sent to the server ----
function initEnquiryForm(form) {
  const status = form.querySelector(".form-status");
  const button = form.querySelector("button[type=submit]");
  const label = button.textContent; // "Send enquiry" / "Send message"

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // stop the browser reloading the page; we send it ourselves
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));

    // Quick check in the browser first (the server checks again)
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const enquiry = Object.fromEntries(new FormData(form));
    button.disabled = true;
    button.textContent = "Sending…";
    status.className = "form-status";
    status.textContent = "";

    try {
      await sendEnquiry(enquiry); // waits until the server says "saved"
      const firstName = String(enquiry.name || "").trim().split(" ")[0];
      form.reset();
      status.textContent = `Thanks${firstName ? ", " + firstName : ""}! An agent will get back to you within one working day.`;
      status.className = "form-status success";
    } catch (err) {
      // Mark the fields the server rejected, and show its message
      for (const name of Object.keys(err.fields || {})) form.elements[name]?.setAttribute("aria-invalid", "true");
      status.textContent = Object.values(err.fields || {})[0] || err.message;
      status.className = "form-status error";
    } finally {
      button.disabled = false;
      button.textContent = label;
      status.focus();
    }
  });
}
