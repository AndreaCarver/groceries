# Groceries
Recipes and a shopping list sorted by aisle. The site is `docs/` (GitHub Pages, no build step); Firebase handles login, data and recipe importing.

- Preview with local data: `node serve.mjs`
- Test: `npm test`
- Deploy the backend: `firebase deploy`

Not in this repo: `firestore.rules` (see the example file), `functions/.env` (`ALLOWED_EMAILS=a@x.com,b@x.com`), `functions/seed.json`.
