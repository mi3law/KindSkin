# KindSkin 💗

**Understand your skin, be kind to your mind.**

KindSkin is a skin & mind tracker for teens with acne, made for CAPS at Universal American School (Kuwait). A one-minute daily check-in links breakouts with stress, sleep, food and feelings, then turns them into kind forecasts, patterns and a monthly report. It works in English and Arabic.

## 🌐 Try it live

**👉 https://kindskin-1055437778374.me-central1.run.app**

Works on phones and laptops. On a phone, use **Add to Home Screen** to install it like an app.

## What's inside

- **Daily check-in**: 3 quick steps (skin, mind & sleep, day) in full screen
- **Forecasts & coaching**: a mood forecast and gentle, pre-written coaching messages
- **Patterns & monthly report**: charts that show what affects your skin
- **Learn with Kumi**: a short lesson every day
- **Mood Check**: a weekly 2-minute check on how your skin makes you feel (based on the CDLQI)
- **Monthly recap**: when a month ends, Kumi shows how it went in a slideshow you can save as a picture
- **Premium**: first month free, then just 0.950 KD a month (payments are a placeholder in this student version)
- **Sky**: a tap-to-talk chat buddy with built-in safety checks
- **Accounts**: username-only sign up, so check-ins follow you to any device

## How it's built

| Part | What it does |
|---|---|
| `index.html`, `app.html`, `js/` | The website (plain HTML, CSS and JavaScript) |
| `chatbot/server.js` | The server on **Google Cloud Run**: sends out the website and runs accounts, saved data and counters |
| `chatbot/store.js` | Saves data in **Firestore**, Google's database (region: Doha, `me-central1`) |
| `deploy-google-cloud.ps1` | Puts the newest version online with one command |
| `.github/workflows/deploy.yml` | Puts the newest version online automatically on every push to `main` |

Full guide: [`docs/INTEGRATION.md`](docs/INTEGRATION.md).

## Run it on your computer

```powershell
node chatbot/server.js
```

Then open http://localhost:8080. Data is kept in memory while testing.

## Update the live site

**Automatic:** push to the `main` branch on GitHub and the site updates by itself in about 5 minutes. Watch it in the repo's **Actions** tab ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). One-time setup: `setup-auto-deploy.ps1`.

**By hand** (still works):

```powershell
powershell -ExecutionPolicy Bypass -File deploy-google-cloud.ps1 -Project kindskin-uas-2026
```

---

KindSkin is a student project, not medical advice. If acne or how you feel about it is weighing on you, talk to a parent, school counselor or doctor.
