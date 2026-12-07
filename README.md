# Sam Tri

Sam's 8 week triathlon training app (14 Dec 2026 to 7 Feb 2027).
A home-screen web app: tick off each exercise, earn badges, keep a streak.
Every tick can be logged to a private Google Sheet.

## Files

- `index.html`, `app.js`: the app
- `figures.js`: exercises, reps by phase, stick figures, travel versions, test day
- `config.js`: the Google Apps Script web app URL (empty until the sheet is set up)
- `apps-script/Code.gs`: paste into the Sheet's Apps Script editor
- `plan.html`, `Sam-Triathlon-Plan.pdf`: printable black and white A4 plan
- `sw.js`, `manifest.webmanifest`, `icons/`: home screen install and offline use

## Change the start date

Edit `START` at the top of `app.js` (month is 0 to 11, so December is 11).

## Google Sheet setup (one-off, personal Google account)

1. Create a blank Google Sheet called **Sam Tri Log** in a personal Google account.
2. Extensions > Apps Script. Select all the starter code and delete it. Paste `apps-script/Code.gs` and save.
3. In the editor, open Project Settings or Overview and check the OAuth scope reads `spreadsheets.currentonly`.
4. Pick `setup` in the function list and Run. Allow access. It builds the Log and Summary tabs.
5. Deploy > New deployment > type **Web app**. Execute as **Me**. Who has access **Anyone**. Deploy and allow access.
6. Copy the web app URL (ends in `/exec`) into `config.js`.

## Install on iPhone

Open the site in Safari > Share > Add to Home Screen.
