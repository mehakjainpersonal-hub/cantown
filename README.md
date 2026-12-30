# Cantown

Everyday Cantonese for newcomers to Hong Kong, learnt by playing through real moments: landing at the airport, ordering at a cha chaan teng, catching a minibus. Bo Lo, a pineapple-bun mascot, guides learners and answers questions as an AI chat buddy.

Live site: https://headless-liozxfuivij-mehakinhongkong-140f.wix-site-host.com

Built by Mehak Jain Anand (MSc Technology, Design and Leadership for Learning, The University of Hong Kong), first as the individual project for TDLL 6329 Multimodal Design in Education. Designed and product-managed by Mehak, with Claude (Anthropic) as AI pair-programmer.

## What's in this repo

| Folder | What it is |
| --- | --- |
| `site/` | The website exactly as it runs live: HTML, JavaScript, app manifest, offline helper (service worker) and icons |
| `worker/` | Cloudflare Worker that passes Bo Lo's chat questions to Google Gemini and keeps the Gemini key off the website |
| `supabase/` | SQL that creates the learner-progress tables, their security rules and the delete-account function |
| `unreleased/notifications/` | Daily 8pm reminders through OneSignal web push: built and tested, not live yet |

## How it fits together

- **Website:** a single-page app in plain HTML, CSS and JavaScript, hosted as static files on Wix (headless).
- **Accounts and progress:** Supabase (PostgreSQL) with email-link sign-in. Row-level security means each learner can only read and change their own rows.
- **Ask Bo Lo:** browser → Cloudflare Worker → Google Gemini, with a checked phrasebook as a fallback.
- **Write to us:** Web3Forms forwards messages to email.
- **App:** a progressive web app that can be installed to the home screen and works offline.

## Setting it up

All secret and key values have been removed. Before running your own copy:

1. In `site/js/acct.js`, replace `YOUR_SUPABASE_PUBLISHABLE_KEY` with your Supabase publishable key, and the project URL with your own.
2. In `site/js/chat.js`, replace `YOUR_WEB3FORMS_ACCESS_KEY` with your Web3Forms access key, and `BOLO_API` with your Worker's address.
3. Run `supabase/cantown_schema.sql`, then `supabase/cantown_delete_account.sql`, in the Supabase SQL Editor.
4. Deploy `worker/bolo-worker.js` to Cloudflare Workers and add your Gemini key as a secret named `GEMINI_KEY`. Never put it in the website code.
5. Serve the `site/` folder over HTTPS (required for sign-in, offline use and the app install).

There is no build step and no npm packages.
