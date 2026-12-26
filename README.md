# ElectionSaathi

An independent guide to election services in India, in Hindi and English. It is not run by, or connected to, the Election Commission of India or any government.

**Status:** form finder with document checklists, announcements posted by administrators, and a question search that points only to approved guides. Everyone can use the site without an account. Checklist ticks are saved only in the person's own browser. Only administrators sign in. Form guidance stays hidden until an administrator approves it on the **Review guidance** page. The official forms it cites are in `server/official-documents`. The filled samples in `server/samples` are made by `scripts/make-samples.py` and are approved separately. See [docs/PLAN.md](docs/PLAN.md).

## Run it

You need Node.js 22.13 or later. You do not need to install MongoDB.

```
npm install
npm run setup
```

Then use two terminals, both in this folder:

```
npm run db      # terminal 1: starts MongoDB. The first run downloads it.
npm run dev     # terminal 2: starts the server and the website
```

Open http://localhost:5173. To approve guidance, create an administrator with `npm run create-admin -- you@example.com`, then sign in at http://localhost:5173/sign-in. Press Ctrl+C in each terminal to stop.

If you already have MongoDB or MongoDB Atlas, skip `npm run db` and set `MONGODB_URI` in `server/.env`.

| Command | What it does |
|---|---|
| `npm run phone` | Opens the app to phones on the same Wi-Fi, while `npm run dev` is running |
| `npm start` | Runs the server. With `NODE_ENV=production` it also delivers the built website |
| `npm test` | Runs the server and client tests |
| `npm run build` | Builds the website into `client/dist` |
| `npm run create-admin -- you@example.com` | Creates an administrator, or gives an existing one a new password. For a hosted site, run it on your computer with `MONGODB_URI` set to the hosted database |

Tests start their own temporary MongoDB. To use another one, set `TEST_MONGODB_URI`. Its data will be erased.

## API

Changes need the header `X-Requested-With: ElectionSaathi`. Errors look like `{ "error": { "code", "message", "fields" } }`.

| Request | Who | Purpose |
|---|---|---|
| `GET /api/health` | Anyone | Server and database status |
| `GET /api/states` | Anyone | States and union territories |
| `GET /api/guides` | Anyone | Approved form guides |
| `GET /api/guides/documents/:file`, `/samples/:id` | Anyone | Stored official forms, and approved filled samples |
| `GET /api/announcements?state=RJ` | Anyone | News for all India and the chosen state |
| `POST /api/assistant` | Anyone | Find approved guides with words similar to a question |
| `POST /api/auth/login`, `/logout`, `GET /api/auth/me` | Administrator | Sign in and out, current account |
| `POST /api/email/forgot`, `/reset` | Administrator | Password reset by email |
| `PUT /api/users/me/password` | Administrator | Change password and end other sessions |
| `POST /api/announcements`, `DELETE /api/announcements/:id` | Administrator | Post or remove news |
| `GET /api/admin/guides`, `PUT`, `DELETE /api/admin/guides/:id/approval` | Administrator | Check and approve guides and samples |
| `GET /api/admin/overview` | Administrator | Number of accounts |

## Ask a question

A simple word search over the approved guides, in English, Hindi and Hindi in Latin letters. It needs no key and sends nothing to other services. The words are listed in `server/src/modules/assistant/search.js`; changing them does not cancel any approval.

## Email

Optional. It only sends password reset links to administrators, and `create-admin` can set a new password without it. Set `SMTP_USER` and `SMTP_PASS` in `server/.env` and restart. For Gmail, use an app password. Set `APP_URL` to the public address when you host the site.

## Deploy on Render

The GitHub Actions workflow runs the server and client tests and builds the website on pull requests and pushes to `main`. A push to `main` triggers a Render deploy only after those checks pass.

1. Create a MongoDB database (for example, on MongoDB Atlas) and connect this repository to Render using the root `render.yaml` Blueprint. Set `MONGODB_URI` to the database connection string when prompted. Render generates `JWT_SECRET`.
2. In the Render service settings, create a deploy hook.
3. In the GitHub repository settings, add an Actions repository secret named `RENDER_DEPLOY_HOOK_URL` with that hook URL.

Automatic deploys are disabled in the Render Blueprint so deployments go through the passing GitHub checks. Set `APP_URL` to the service's public URL in Render after it is created. A push to `main` fails its deploy job with an explicit error until the repository secret is configured.

## Security notes

- Passwords are hashed with bcrypt. The session is a signed token in an HTTP-only, SameSite cookie, and HTTPS-only when `NODE_ENV=production`.
- The account is checked on every request, so deletion, password changes and role changes apply at once. Signing out clears the cookie on that device; changing the password ends sessions everywhere else.
- The API refuses unknown fields. EPIC and Aadhaar numbers are never requested, and personal items never reach the server.
- Rate limits are kept in memory, so they reset on restart and are per server. Move them to a shared store before running more than one server.
- Password reset links work once and expire. Only a hash of each link is stored.
