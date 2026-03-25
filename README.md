# EstateRank MVP

Updated flow:

1. Home screen opens with two tabs: `Agent` and `Buyer`
2. Agent creates account
3. Agent enters buyer email + phone and sends survey invite
4. Buyer creates account and completes survey
5. AI matching filters listings by:
   - exact desired city
   - neighborhood/street text match
   - budget + home requirements
6. Results show 5-10 ranked properties with direct listing links

## Run

No dependency install is required.

```bash
cd /Users/kevin/Documents/Playground/EstateRank
npm start
```

Open: `http://localhost:3000`

## Invite behavior

- Automated email sending is supported through Resend API.
- If email provider is not configured or fails, app falls back to invite preview links.

## AI home matching

- Survey results call a live backend matcher (`POST /api/ai-matches`) backed by RentCast listings API.
- Matching applies strict filters across survey answers (state, city, area, intent, type, budget, beds/baths, sqft, year).
- Results return direct listing URLs from provider data.
- If live provider is unavailable, the app falls back to local curated inventory.

Set this in `.env` for live matching:

```env
RENTCAST_API_KEY=rc_xxxxxxxxxxxxxxxxx
```

## Enable automated email

1. Create `/Users/kevin/Documents/Playground/EstateRank/.env`
2. Add:
   - `RESEND_API_KEY=...`
   - `FROM_EMAIL=...`
3. Restart the app with `npm start`

Example `.env`:

```env
PORT=3000
HOST=127.0.0.1
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx
FROM_EMAIL=onboarding@resend.dev
```

## Files

- `index.html` UI shell with Agent/Buyer tabs
- `styles.css` colorful/professional responsive styling
- `app.js` front-end workflow + survey + ranking + listing links
- `server.js` zero-dependency local server + invite preview API
