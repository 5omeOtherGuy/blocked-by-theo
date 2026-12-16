# Deploying a fork

Start with the [local setup](../README.md#run-locally). The checked-in Wrangler config uses a placeholder D1 ID and has no public routes. The deploy script reads the ignored `wrangler.production.jsonc` file.

## Local sign-in

For a real sign-in, create a confidential OAuth 2.0 web app in the X developer console with read access. Register `http://127.0.0.1:8787/auth/callback` exactly. Use a separate app for development so the production callback and credentials stay separate.

Copy `.dev.vars.example` to `.dev.vars`, fill in the OAuth 2.0 client ID and client secret, then restart `npm run dev`. An optional `CARD_KEY` enables personalized cards. Generate a fresh value with `openssl rand -hex 32`. Keep these values out of Git.

The Worker requests `tweet.read` and `users.read` and uses PKCE. Sign-ins can consume credits and add the signed-in account to the local database. The [preview links](../README.md#run-locally) work without credentials.

## Cloudflare setup

Use a domain managed by your Cloudflare account. Run these commands once for a new deployment, substituting your database name.

```sh
npx wrangler login
cp -n wrangler.jsonc wrangler.production.jsonc
npx wrangler d1 create my-wall
```

Edit `wrangler.production.jsonc` before publishing.

- Choose a unique Worker `name`. Set `database_name` and `database_id` in the existing `DB` binding to the values Wrangler returned. Keep the binding name `DB`.
- Set `vars.SITE_ORIGIN` to your HTTPS origin, for example `https://wall.example.com`. Omit paths and query strings. The Worker uses this origin for login, redirects and social previews.
- Add a top-level `routes` array for that host. To also redirect www, add the second route shown below. Replace both example hosts with your own.
- Review the limits below. Leave the optional private diagnostic settings unset. The diagnostic route is disabled by default.

```json
{
  "routes": [
    { "pattern": "wall.example.com", "custom_domain": true },
    { "pattern": "www.wall.example.com", "custom_domain": true }
  ]
}
```

For a rebranded fork, review the author and source links in `src/page.mjs`, the launch post in `public/share.js` and the domain printed by the [artwork scripts](../CONTRIBUTING.md#updating-the-artwork). Use images you have permission to distribute.

## Publish and enable sign-in

Run `npm run check` first. Then run `npm run deploy` to apply pending **remote** migrations and publish the Worker. On a new Worker the homepage and sample cards will be available with sign-in disabled.

Register your production web app in X with the callback at your exact origin plus `/auth/callback`, for example `https://wall.example.com/auth/callback`. Use the same read-only scopes as local development. Set the secrets at Wrangler’s prompts, using a new random 32-byte key for personalized cards.

```sh
npx wrangler secret put CARD_KEY --config wrangler.production.jsonc
npx wrangler secret put X_CLIENT_ID --config wrangler.production.jsonc
npx wrangler secret put X_CLIENT_SECRET --config wrangler.production.jsonc
```

Check the homepage, `/api/list` and `/c/blocked/you/sample.png` on your domain. A new wall should return an empty `entries` array. Only test live sign-in with an account whose owner understands the automatic listing behavior.

## Usage and cost controls

The default edge limits apply per Cloudflare location and are approximate.

| Operation | Limit per minute |
| --- | --- |
| Start sign-in | 5 per IP and 120 across the location |
| OAuth callback | 5 per IP, counted separately from starts |
| API requests, homepage wall reads and logout | 60 per IP combined |
| Change wall membership | 6 per account |

D1 enforces two additional limits across locations. The defaults are `LOGIN_PER_MINUTE=20` and `LOGIN_PER_DAY=250` in fixed UTC windows. Each successful code exchange reserves one slot before reading the user profile. A failed read still consumes the slot.

Each slot allows one identity lookup. A cache miss also reads the target profile and up to five timeline posts. If X rejects the original profile field with HTTP 400, the Worker retries once with an expansion that can return one post. X may charge per resource. These limits cannot guarantee a dollar amount.

To pause paid reads, set `LOGIN_PER_DAY` to `"0"` in **wrangler.production.jsonc** and redeploy. Existing sessions and the wall remain available. Restore a positive value and redeploy to resume.

The public wall snapshot is cached at the edge for ten seconds. Responses with session data use `no-store`. Share cards can be cached for a day. The hourly trigger clears expired sessions, old checks and older budget counters.
