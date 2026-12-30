# Bearly Bakes website

The Bearly Bakes shop and owner dashboard, hosted free on Vercel at **https://bearlybakes.vercel.app/**. Every push to `main` deploys automatically. All paths are relative, so the site also works in a sub-folder.

Visit counts: Vercel Web Analytics (project Analytics tab). It never counts the owner side.

## How it fits together

- **This repository** holds only code, pictures and fonts. No customers, orders, money or addresses live here.
- **The Bearly Bakes Google Sheet** is the single source of truth. Everything the owner side shows is read from it, and every change made on the site is written straight back to it.
- **The Apps Script** (`apps-script/Website.gs`) sits on that sheet and is the only door to it. It runs as the sheet's owner, checks the owner password, writes customer orders to a **Website Orders** tab, and works out the 2 km free-delivery check without putting the pick-up location in public code.
- **`config.js`** holds the Apps Script link. Change that one line and every page uses it.

Edit any file here (on github.com or by pushing) and the live site updates within a minute or two.

## One-time setup

1. **Apps Script:** open the Bearly Bakes sheet, then Extensions > Apps Script. Add a script file named `Website` with the code from `apps-script/Website.gs` (keep the existing `Code.gs`, which records payments when you edit the sheet). Under Services (+), add **Google Sheets API**.
2. **Script properties** (Project Settings > Script properties):
   - `OWNER_KEY`: the owner password for the admin side.
   - `HOME`: the pick-up point as `lat,lng`.
   - `PICKUP_ADDR`: the pick-up address used in confirmation messages (optional).
3. **Deploy:** Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**. Allow the permissions Google asks for, then copy the web app link (it ends in `/exec`).
4. **Link it:** paste that link into `config.js` and commit.
5. **Publish:** the repo is imported into Vercel (project `bearlybakes`, preset Other, no build). Pushing to `main` redeploys.
6. **Own domain later (optional):** add it in the Vercel project's Domains tab and follow the DNS records it shows.

## Day to day

- **Owner side:** tap the small lock, type the owner password. It stays signed in on that device until the password changes.
- **Customer orders:** still arrive on WhatsApp or Instagram as before, and every one sent is also logged in the sheet's **Website Orders** tab with a tick box for when it's in the tracker.
- **Changing the password:** change `OWNER_KEY` in Script properties. Every device is signed out.
- **Code changes:** after editing `Website.gs`, use Deploy > Manage deployments > edit > New version, so the same link keeps working.

## Publishing a change

After editing, run `python3 tools/stamp.py .` or bump `version.json` and the `?v=` numbers in `index.html`, so open browsers load the new files on a normal refresh instead of a 10-minute cached copy.

## What only works in the Claude copy

- The AI suggestion box on the dashboard.

## Dark themes (read before changing any colour)
Rule: on a dark theme every card, base, panel and sheet is **deep** with **light** text. Only small buttons and chips may be light with dark text.
- The list of dark themes lives in one place: `script#bbDarkFlag` (`window.BB_DARK`). It puts the class `dk` on `<html>` whenever a dark theme is on.
- Every dark-theme rule lives in `style#bbDark` and starts with `html.dk:not(#dk1#dk2#dk3)` (the `:not(...)` only raises priority so older light-theme rules can't win).
- Card colours are the `--dk-*` tokens at the top of `style#bbDark`; `script#bbSurfJs` paints cards with them.
- Light themes are never touched by these rules.

Before every deploy that changes looks, run the check. It opens every owner tab and shop page in every dark theme against sample data and fails on any light card or hard-to-read text:
```
cd tools/darkcheck && npm i && node check.mjs --shots
```
`--shots` saves a picture of each page in `tools/darkcheck/shots/`. `node server.mjs` alone serves the site locally (owner password `test`).
