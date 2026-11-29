// Contact page: pick the topic from the link (contact.html?topic=sell), then handle the form
document.addEventListener("DOMContentLoaded", () => {
  const topic = new URLSearchParams(location.search).get("topic");
  const select = document.getElementById("topic");
  if (topic && [...select.options].some((o) => o.value === topic)) select.value = topic;
  initEnquiryForm(document.getElementById("contact-form"));
});
