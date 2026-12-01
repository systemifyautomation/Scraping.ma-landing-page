const form = document.querySelector("#access-request-form");
const status = document.querySelector("#form-status");
const submitButton = form?.querySelector('button[type="submit"]');

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const whatsapp = data.get("whatsapp").trim().replace(/[\s().-]/g, "");

  if (data.get("company")) return;
  if (!/^\+[1-9]\d{7,14}$/.test(whatsapp)) {
    status.className = "form-status is-error";
    status.textContent = "Enter a valid international WhatsApp number starting with +.";
    form.elements.whatsapp.focus();
    return;
  }

  submitButton.disabled = true;
  status.className = "form-status";
  status.textContent = "Sending your request…";

  try {
    const response = await fetch("/api/access-request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        firstName: data.get("firstName").trim(),
        lastName: data.get("lastName").trim(),
        email: data.get("email").trim(),
        whatsapp,
      }),
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) throw new Error(result.error || "Unable to send your request.");

    form.reset();
    status.className = "form-status is-success";
    status.textContent = "Your request has been sent. We will be in touch soon.";
  } catch (error) {
    status.className = "form-status is-error";
    status.textContent = error.message || "Unable to send your request. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});
