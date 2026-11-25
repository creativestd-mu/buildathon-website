# Buildathon — Road to YC Community

Event registration website with a scroll-driven Three.js intro, animated registration form, protected admin dashboard, and Excel export.

Live site: https://buildathon.cohesivity.app/  
Admin: https://buildathon.cohesivity.app/admin

## Run locally

Requires Node.js 22 or newer and npm.

```sh
npm ci
npm run build
npm start
```

Open http://localhost:4187. The public UI runs without credentials. Registration storage and admin sign-in need the configuration below.

## Configure a development backend

1. Copy `.env.example` to `.env`.
2. Set `COH_TENANT_ID` and `COH_APPLICATION_KEY` for a development Cohesivity tenant.
3. Generate `AUTH_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and save it in `.env`.
4. Apply `database/schema.sql` to that tenant's Postgres database.
5. Configure Google authentication for that tenant with the callback `${PUBLIC_ORIGIN}/auth/done`.
6. Run `npm run dev` to load `.env` and start the server.

Use `PUBLIC_ORIGIN=http://localhost:4187` locally. In production set it to the canonical HTTPS site origin. `PORT` defaults to 4187. The server enforces the configured origin on POST requests.

Credentials are server-side only. `.env`, `.cohesivity`, database exports, and student records are excluded from this repository. Use a development database for local experiments.

## Project map

| File | Purpose |
| --- | --- |
| `server.mjs` | HTTP server, validation, Postgres access, Google auth, signed admin sessions |
| `export.mjs` | Admin Excel export |
| `public/index.html` | Event content and registration fields |
| `public/app.js`, `public/style.css` | Registration interactions and Y animation |
| `public/intro.js`, `public/intro.css` | Scroll-driven 3D scene and billboards |
| `public/admin.*`, `public/login.html` | Admin interface |
| `public/assets/` | Fonts, artwork, Three.js modules, and 3D model |
| `database/schema.sql` | Registration table definition |
| `test.mjs` | Validation, authentication, failure logging, and Excel export tests |

## Development checks

```sh
npm test
npm run build
```

Tests use synthetic data and do not need backend credentials. CI runs these commands on pushes and pull requests. After editing JavaScript, CSS, or SVG files, run `npm run build`: the server prefers generated `.gz` siblings when browsers support gzip. Generated files are not committed.

## Hosting

GitHub stores the source and runs checks. The live app remains hosted on Cohesivity. GitHub Pages cannot run this Node backend.

For a Node hosting deployment, install with `npm ci`, build with `npm run build`, and start with `npm start`. Include `server.mjs`, `export.mjs`, package files, and the built `public/` folder. Configure the four server variables from `.env.example` through the host's secret settings, plus `PORT` if required. This repository does not automatically redeploy production on push.

## Admin and registration behavior

Approved admin accounts are listed in `server.mjs`: `sudeep.purwar@mastersunion.org` and `dhananjay.jain@mastersunion.org`. Google sign-in, provider verification, and a signed one-hour HttpOnly session are required. The dashboard and export API enforce authorization on the server.

Registration emails are unique. Repeating an email does not overwrite the original submission. GitHub is optional and accepts blank or NA.

Failed parsed submissions are recorded in private hosting logs as `registration_failed` events containing bounded name/email, timestamp, HTTP status, and a categorized reason. They do not include phone, pitch, or teammates. Browser-side validation failures and requests that never reach the app are not logged. Host retention applies.

## Assets

See `ASSET-SOURCES.md` for third-party artwork and library provenance. This repository does not grant rights to redistribute third-party artwork or fonts. No open-source license is assigned to the application in this handoff.
