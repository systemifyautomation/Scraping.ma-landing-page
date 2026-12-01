# Scraping.ma internal access

This is a Cloudflare Worker with static assets. It displays an internal-only access request form and forwards valid requests to n8n without exposing the webhook URL or its shared secret to visitors.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.dev.vars.example` to `.dev.vars`.
3. Replace both placeholder values in `.dev.vars` with your n8n webhook URL and a long random secret.
4. Configure the n8n Webhook node to require the same value from the `X-Cliniqpro-Webhook-Secret` request header.
5. Run `npm run dev`.

`.dev.vars` is ignored by Git. Never put real credentials in `wrangler.jsonc`, the front-end JavaScript, or a committed file.

## Deploy to Cloudflare

1. Authenticate: `npx wrangler login`.
2. Add the production secrets (the commands prompt for their values):

   ```sh
   npx wrangler secret put N8N_WEBHOOK_URL
   npx wrangler secret put N8N_WEBHOOK_SECRET
   ```

3. Deploy: `npm run cf:deploy`.
4. In Cloudflare, open the deployed Worker, then go to **Settings → Domains & Routes → Add → Custom Domain** and enter the domain or subdomain you want to use.

The domain must be in an active Cloudflare zone. Cloudflare then creates the DNS record and certificate for this Worker. For a private internal app, protect the custom domain with Cloudflare Access as an additional sign-in layer.
