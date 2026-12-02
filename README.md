# A Different Kind of Beginning ♡

A small interactive digital letter from Enya. Plain HTML, CSS and vanilla JavaScript. No build step, no dependencies.

## Test locally
1. Unzip the folder.
2. Double-click `index.html` (opens in your browser). That's it.
3. Optional local server: `npx serve .` or `python3 -m http.server 8000`, then open http://localhost:8000
4. Test on your phone: run the server, then open `http://YOUR-COMPUTER-IP:8000` while on the same Wi-Fi.

## Deploy: GitHub + Vercel
1. Create a new empty repository on github.com (e.g. `a-different-kind-of-beginning`).
2. In the project folder:
   ```
   git init
   git add .
   git commit -m "First commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/a-different-kind-of-beginning.git
   git push -u origin main
   ```
3. Go to vercel.com, sign in with GitHub, click **Add New → Project**, and import the repo.
4. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.
5. Share the `.vercel.app` link. In Project Settings → Domains you can change the name to something cute.

(No Git? Drag the folder into vercel.com/new, or run `npx vercel` in the folder.)

## Editing the messages
All text lives in `index.html`. Colors are variables at the top of `styles.css`.

## Notes
- Background sound is a soft tone generated in the browser, off by default, never autoplays.
- Fonts load from Google Fonts; fallbacks (Georgia / system-ui) are used offline.
