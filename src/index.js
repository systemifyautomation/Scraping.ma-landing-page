const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=UTF-8" },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname !== "/api/access-request") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

    try {
      const requestOrigin = request.headers.get("Origin");
      if (requestOrigin && requestOrigin !== url.origin) return json({ error: "Invalid request origin." }, 403);

      const body = await request.json();
      const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
      const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
      const email = typeof body.email === "string" ? body.email.trim() : "";
      const whatsapp = typeof body.whatsapp === "string" ? body.whatsapp.trim().replace(/[\s().-]/g, "") : "";

      if (!firstName || !lastName || !email || !whatsapp) return json({ error: "Please complete every field." }, 400);
      if (firstName.length > 100 || lastName.length > 100 || email.length > 254 || whatsapp.length > 40) return json({ error: "One or more fields are too long." }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Enter a valid email address." }, 400);
      if (!/^\+[1-9]\d{7,14}$/.test(whatsapp)) return json({ error: "Enter a valid international WhatsApp number starting with +." }, 400);

      const webhookResponse = await fetch(env.N8N_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-N8N-Webhook-Secret": env.N8N_WEBHOOK_SECRET,
        },
        body: JSON.stringify({ firstName, lastName, email, whatsapp, submittedAt: new Date().toISOString() }),
      });

      if (!webhookResponse.ok) {
        console.error("n8n webhook rejected access request", webhookResponse.status);
        return json({ error: "Unable to send your request. Please try again later." }, 502);
      }

      return json({ ok: true }, 201);
    } catch (error) {
      console.error("access request failed", error);
      return json({ error: "Unable to send your request. Please try again later." }, 500);
    }
  },
};
