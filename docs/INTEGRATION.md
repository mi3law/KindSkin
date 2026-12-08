# KindSkin v3 — Integration Guide

This guide explains how the new features plug into the KindSkin website: what each file does, how data is saved and upgraded, how the forecasts are calculated, and how Sky, the tap-to-talk chat buddy, works.

> **Analogy:** if the website is a house, `app.html` is the rooms people walk through, and the `js/` files are the wiring behind the walls. You can rewire one room (say, the forecast) without knocking down the others.

---

## 1. File map

| File | What it does | You'd edit it to… |
|---|---|---|
| `index.html` | **Home page** (shown on someone's first visit; after that KindSkin opens straight to `app.html`, and the logo or menu link `index.html?home` brings it back): hero, research stats, "pick your path" links, 6-step guided tour, cortisol infographic | fill in `SITE_STATS` near the bottom |
| `app.html` | The tracker. Tabs: Today, Patterns, Mood Check (the CDLQI questionnaire in teen-friendly words), Learn. The 👤 menu holds the profile & account, the monthly recap, language, tour and home page link. Looking around is free; saving anything needs an account (`needAccount()`), and a "you're just looking around" strip shows until they sign up. `app.html#recap` opens the monthly recap. Links like `app.html#patterns` open a tab directly (`#checkin`, `#profile`, `#vent` also work) | change layout, wording, colours |
| `js/ks-charts.js` | **Charts**: interactive cortisol infographic, line charts and dot charts for the Patterns tab | change chart colours or the infographic text |
| `js/ks-i18n.js` + `js/ks-i18n-ar.js` | **Languages**: English / العربية switch (🌐 button in the header). In Arabic the page turns right-to-left and every English text is swapped for its Arabic version from the dictionary | fix a translation in `js/ks-i18n-ar.js` |
| `js/ks-splash.js` | **Opening animation**: the heart draws itself, fills in and gently beats (plays once per visit) | change the intro |
| `icons/logo.svg` | **Logo**: a simple white heart on a pink rounded square. Same heart as the page headers, `KindSkinArt.logo()` and the loading screen. The PNG app icons were drawn from it | change the logo |
| `js/ks-stats.js` | **Site counters**: counts page views and check-in button taps for all visitors, on KindSkin's own server (`chatbot/worker.js`). The home page shows them once they pass 50 | change `SHOW_FROM` in `index.html` |
| `js/ks-premium.js` | **Premium**: free limits (10 daily-lesson days; Sky is Premium only). First month free (once per account), then **just 0.950 KD** per 30 days (USD shown too). Needs an account; paying needs a parent's OK. Payments are a placeholder for now (see "Premium payments" below). Nothing renews by itself | change the price in `PRICING` here AND `PRICES` in `chatbot/billing.js` |
| `js/ks-recap.js` | **Monthly recap**: when a month ends, Kumi shows it as a full-screen slideshow (stress, skin, feelings, big days, sleep, Mood Check). The last slide downloads a picture with the main numbers and a graph, or opens every detail (the old monthly report). The numbers come from `recapData()` in `app.html` | change a slide's wording or colours |
| `tools/build-css.mjs` | **Styles for Safari & every browser**: turns the Tailwind classes into normal CSS files (`css/app.css`, `css/index.css`) while Google Cloud builds the server. The server then sends those instead of the Tailwind CDN script, which can fail on iPhones. Opening the HTML files from your computer still uses the CDN | nothing: it runs by itself on deploy |
| `js/ks-lessons.js` | **Today’s lesson with Kumi** (a new role-play story every day from `DAILY`; 10 free days, then Premium) + **lesson library (Premium)**: 10 lessons — 2 comics, Myth vs. Math quiz, trigger calculator, first-aid cards, printables, sleep calculator, skincare Do-or-Don’t game, stress toolkit, social media check. Every fact links to a .gov or NIH PubMed Central source | add a quiz question or lesson |
| `js/ks-schema.js` | **Data shapes**: tag lists (acne types, foods, emotions…), cleaning saved data, upgrades (migrations) | add a new tag or a new field |
| `js/ks-engines.js` | **Brains**: mood forecast, coaching messages, psycho-derm advice rules, report comparisons | tune forecast weights or add an advice rule |
| `js/ks-cdlqi.js` | **CDLQI questionnaire**: the 10 questions, scoring, score bands, tips, links to check-ins | swap in the official CDLQI wording (once permission is granted) |
| `js/ks-reminders.js` | **Reminders**: which are due now, plus the calendar (.ics) file | change reminder wording or timing |
| `manifest.json`, `sw.js`, `icons/` | **Add to Home Screen**: app name, icons, offline support | change the app name or icon |
| `js/ks-safety.js` | **Safety screen** for chat messages (used by the website *and* the server) | add a crisis or concern phrase |
| `js/vent-chat.js` | The floating **Talk to Sky** window (Premium lock, answer buttons, breathing circle, crisis contacts) | change the crisis contacts |
| `js/ks-sky-brain.js` | What Sky says: the tap-only conversation | add feelings, thoughts, tips |
| `js/ks-icons.js` | Swaps every emoji on the page for a small hand-drawn icon (an unknown emoji becomes a coloured dot) | add or change icons in `ICONS` / `GROUPS` |
| `js/ks-account.js` | The sign up / log in form (shown in the profile's "Your account" step) and saving everything to the person's account | change the wording, or which actions need an account |
| `chatbot/accounts.js` | Server side of accounts: sign up, log in, saved data, delete | change username/password rules |
| `js/ks-meet-sky.js` | **Sky's entrance** when Premium first starts: tickle the mystery cloud, sunrise reveal, hello, then the welcome gift | change the words in `GIGGLES`, `TRAITS`, `HELLO`, `POWERS` |
| `js/ks-tour.js` | First-visit tour with Kumi (spotlight on each part), first-time tab intros, and the check-in celebration | change the tour words in `STEPS` / `TAB_INTROS` |
| `chatbot/server.js` | **Google Cloud server**: hands out the website files and passes API requests to `worker.js` | change which files are public |
| `chatbot/store.js` | Saves server data in **Firestore** (Google's database), or in memory when testing on your computer | — |
| `Dockerfile`, `deploy-google-cloud.ps1` | Build recipe and one-step deploy to Google Cloud | change the region or server limits |
| `chatbot/worker.js` | Small **server** for accounts and the live home-page counters (plus an optional AI chat route that the tap-only Sky does not use) | change limits, allowed websites |
| `chatbot/system-prompt.js` | **Sky's full instructions** (persona, boundaries, safety protocol) | change how Sky talks |
| `schema/kindskin.schema.json` | JSON Schema of everything saved (works for SQL or NoSQL) | document a new field |
| `schema/migrations/*.sql` | PostgreSQL tables, for a future move to a real database | — |

Load order in `app.html`: `ks-splash.js` (top of body) → `ks-schema.js` → `ks-engines.js` → `ks-cdlqi.js` → `ks-reminders.js` → `ks-safety.js` → `ks-illustrations.js` → `ks-charts.js` → `ks-premium.js` → `ks-lessons.js` → main page script → `vent-chat.js`. They are plain scripts (not modules), so the site still works if you double-click `app.html` to open it.

---

## 2. How one check-in flows

**Profile first.** New users are asked to build their profile (30 seconds) before their first check-in — the big button on the Today page, the startup card, and the header **Check in** button all open it. They can choose *Skip for now*. The profile decides what the check-in shows (period tracking, the routine's "Treat" step, medication reminders).

The check-in is **3 short steps (about a minute)**. Pressing any **Check in** button opens it **full screen** (✕ or Esc closes it; saving closes it too). Extra detail is tucked into optional "＋" sections, and hint lines are kept short: the 💡 on each question explains the rest.

1. **Skin** — flare slider, acne type tiles (with illustrations) + severity, and the **face & body map** (forehead, nose, cheeks, chin, jawline, neck, chest, shoulders, back, upper arms). Picking a spot shows *what it might be telling you* — common, evidence-based causes and one tip. *Optional:* how it feels, and when it started.
2. **Mind & sleep** — emotion chips, the stress slider (our *cortisol proxy*), sleep hours and quality, and the **hormonal phase** (only when the profile allows it).
3. **Day** — food chips and the morning/night routine; after a 3-day streak also screen time and picking triggers. *Optional:* surroundings, upcoming big days, and a private note. Then **Save check-in**.

Every question block has a little **💡** in its bottom-right corner. Tapping it explains *why we ask* (texts live in `WHY` in `app.html`).

**The routine never assumes a treatment.** The "Treat" step only appears when the profile says *Shop-bought products* or *Prescribed medication*; for prescribed users it reads "Took {medication name}". Routine stats (`E.routineStats(…, profile)`) only count "Treat" for those users.

Saving runs `saveCheckIn()` in `app.html`, which:
- cleans the answers with `S.normalizeEntry()` and saves them to `localStorage`,
- learns a new period start if a "Period" day follows a gap (`learnPeriodStart`),
- re-runs every engine (forecast, mood, advice, report) and maybe sends a gentle notification.

---

## 3. Data, profile & migrations

**Where data lives:** the browser's `localStorage` (keys in `S.KEYS`): `kindSkinLogs`, `kindSkinProfile`, `kindSkinEvents`, `kindSkinLabs`, `kindSkinCdlqi`, `kindSkinReminders`, plus scenario progress and a schema version number. Without an account nothing is sent anywhere (except the two anonymous site counters). With an account, the same items are also saved to the account — see **Accounts** below.

**Profile (👤 button in the header):** 1) sex and skin type · 2) **acne care** — *Just tracking*, *Shop-bought products* or *Prescribed medication* (with an optional medication name and up to 3 reminder times) · 3) **reminders** · 4) optional cycle settings and lab results. KindSkin only reminds — it never gives dose advice.

| Profile sex | Hormonal-phase tracking |
|---|---|
| Female | Shown (can be switched off) |
| Male | Hidden and ignored by every engine |
| Not chosen yet | Hidden unless they switch it on |

When tracking is on and a last period date exists, KindSkin **estimates** the phase (≈ days 1–5 period, then follicular, ovulation around day *cycle length − 14*, then luteal). It pre-selects the estimate and says it's an estimate; teens can always correct it.

**Lab results** are stored exactly as typed and are **never interpreted** — not in forecasts, not in advice. That keeps KindSkin on the right side of "no medical diagnosis".

**Migrations (upgrading old saved data):** `S.migrate()` runs once when the page loads. It checks `kindSkinSchemaVersion` and runs each missing step in `MIGRATIONS`.
- v1 → v2 adds the acne blueprint, sleep, cycle, diet, environment and routine fields to every old check-in (old notes and answers are kept).
- v2 → v3 splits the 4 old zones into 10 (T-zone → forehead + nose, jawline → jawline + chin, body → chest + back + shoulders) and creates the CDLQI store. New profile fields (`care`, `medication`, `reminders`) get safe defaults from `normalizeProfile`.
- **To add v4:** bump `SCHEMA_VERSION` to 4 in `js/ks-schema.js`, add `MIGRATIONS[4] = storage => { … }`, update the normalizers, and add `schema/migrations/004_….sql` if you use a database.

**Moving to a real database later:** run `001_core_checkins.sql`, `002_v2_tracking.sql`, then `003_v3_zones_cdlqi_reminders.sql` on PostgreSQL. Each JSON entry maps to one `checkins` row (arrays become `TEXT[]` columns). For a NoSQL store (e.g. Firestore), save each entry as one document — the JSON Schema already describes it.

---

## 4. Mood & confidence forecast (`predictMood`)

For today and the next two days, KindSkin adds up **drivers** (things that make a day harder) and subtracts **protective** signals.

| Driver | Points |
|---|---|
| Event that day — exam 25 · presentation 22 · party 20 · photos 18 · sports 12 · other 10 | as listed |
| Same event **the day before** (night-before nerves) | 80% of the above |
| Latest breakout — severe 25 · inflammatory 15 · comedonal 5 · (no type but flare ≥ 6) 12; +10 severe / +5 moderate | fades to 80% then 60% over the next days |
| Breakout **and** an event together (combo) | +15 |
| Breakout on the face + an event where you'll be seen | +6 |
| Stress ≥ 7 two days earlier (stress-lag) | +15 |
| Stress ≥ 7 today | +8 |
| Luteal phase (before period) · on period | +10 · +6 |
| Sleep under 7 h or quality ≤ 2 | +10 |
| 2+ heavy feelings in the last two check-ins | +10 |

| Protective | Points |
|---|---|
| Felt confident or hopeful recently | −10 |
| Routine done on 70%+ of the last 7 days | −5 |
| A CDLQI from the last 10 days where skin weighed on feelings (question 2 ≥ "quite a lot") | +8 today / +6 later |
| Slept 8 h+ with good quality | −5 |

**Personalisation:** if a teen's logs show heavy feelings far more often on flare days than calm days, skin points are multiplied by 1.15–1.3 ("your logs show flares hit your mood harder").

**Levels:** score ≥ 50 → *Go gently* · 25–49 → *Heads-up* · < 25 → *Steady*.

**Example from the brief:** exam tomorrow + inflammatory breakout today → 20 (exam tomorrow) + 20 (breakout) + 15 (combo) = **55, Go gently** — and the coach note says *"Hey, your skin might feel a bit reactive today with Chemistry exam coming up… your worth isn't defined by a breakout. You've got this!"*

**Proactive coaching:** `buildCoachMessage()` picks a pre-written, reviewed message for the main driver. Messages are templates on purpose — a forecast can never generate something unkind. They appear in the Mood card, after saving a check-in, and (if the teen turns on **🔔 Gentle nudges**) as one browser notification per day while the site is open. *Real push notifications when the site is closed would need a service worker and a push server — a good "future work" item.*

---

## 5. Psycho-derm advice engine (`runAdviceRules`)

Rules check the latest check-in (and the last 7 days) for known clusters. Each card explains the biology and ends with a **reframe** that moves blame away from self-worth. The top 2 matches show in "What to Expect Next".

| Rule | Fires when | Core message |
|---|---|---|
| `triple-overlap` | high-GI food + stress ≥ 7 + luteal phase | insulin, cortisol and hormones add up — "your skin is reacting to biology, not grading your worth" |
| `gi-stress` | high-GI food + stress ≥ 7 | craving comfort under stress is human |
| `cycle-breakout` | luteal/period + inflamed breakout | jawline flares around periods are common; not a hygiene problem |
| `stress-sleep` | stress ≥ 7 + poor sleep | tired body, not weak person |
| `sweat-friction` | sweat or strap/helmet rub (+ body zone) | "acne mechanica", common in athletes |
| `cdlqi-high` | latest CDLQI (last 14 days) is 13 or more | a high score is a signal to get support, not a failure; show it to a parent and doctor |
| `climate-tzone` | humidity/dust/pollution/heat + forehead or nose | weather does a lot of the work; don't over-scrub |
| `dairy-pattern` | dairy on 3+ of 7 days + inflamed | evidence is mixed — never cut food groups without a doctor/dietitian |
| `pick-inflamed` | urge to pick + inflamed | picking deepens inflammation; the urge isn't weakness |
| `new-product` | tried a new product | treatments often take 6–12 weeks; one product at a time |
| `heavy-feelings` | self-conscious/isolated 3 check-ins in a row | support isn't weakness → opens Sky |

Every food-related card carries the same safety line: *food isn't good or bad, and skipping meals never helps skin.*

**To add a rule:** add an object to `ADVICE_RULES` in `js/ks-engines.js` with `id`, `covers` (smaller rules it replaces), `when(c)` and `card(c)`. Keep the science hedged ("research suggests", "many people") and always include a reframe.

---

## 6. CDLQI questionnaire (📝 tab)

A weekly "how much is my skin affecting my life?" check, built on the structure of the **Children's Dermatology Life Quality Index** (Lewis-Jones & Finlay, 1995): the same 10 life areas, each answered about the **last 7 days** and scored 0–3 (total 0–30). Question 7 changes depending on whether it was a school week or a holiday.

| Score | Band (Waters et al., 2010) |
|---|---|
| 0–1 | No effect |
| 2–6 | Small effect |
| 7–12 | Moderate effect |
| 13–18 | Very large effect |
| 19–30 | Extremely large effect |

How KindSkin uses each result:
- **Result screen:** score ring, band and plain-language meaning, change since last time, the 6 life areas (body & feelings, fun & activities, school, friends & people, sleep, skincare & treatment), tips for the top 2 areas, and the check-ins from that same week.
- **Support card:** shown when the score is 13+, or question 2 (feelings) or question 8 (teasing) is "very much". 19+ also lists 112 / 988.
- **History chart** and **links with check-ins:** after 3 weekly results (each with 3+ check-ins that week), KindSkin compares scores with average flare and stress (Pearson r, explained in words).
- **Elsewhere:** mood forecast driver, `cdlqi-high` advice card, a Monthly Report card, and the Today page reminds when a weekly check is due.

> ⚠️ **Wording & permission:** the question text in `js/ks-cdlqi.js` is student-written, not the official CDLQI wording, because the CDLQI is copyrighted (© M.S. Lewis-Jones & A.Y. Finlay). To use the official version, request permission through Cardiff University's Department of Dermatology, then paste the wording into `ITEMS[].text` — nothing else needs to change. The CDLQI is validated for ages 4–16; researchers usually give 17–18-year-olds the adult DLQI.

---

## 7. Reminders

Set in the profile (step 3). `js/ks-reminders.js` decides what's due:

| Reminder | Shows when |
|---|---|
| ✍️ Daily check-in | after the chosen time (default 8:00 pm) if today isn't logged |
| 💊 Medication | at each reminder time — only for *Prescribed medication* profiles |
| 📊 Monthly report | last 2 days of a month and first 3 days of the next, until the report is opened |

Reminders appear at the top of the Today page and — if **Phone notifications** is on — as a notification. A website can only do this **while it is open** (or open in the background). For reminders that work even when KindSkin is closed, **📅 Add reminders to my calendar** downloads a `.ics` file with repeating events and alerts; the phone's own Calendar app then does the reminding. Real background push notifications would need a push server — a possible future step.

---

## 8. Add to Home Screen

`manifest.json` + `sw.js` + `icons/` make KindSkin installable, so it opens full-screen like an app.
- **Android / Chrome / Edge:** the "📲 Add" button shows the browser's install prompt.
- **iPhone / iPad:** Safari has no install prompt, so the button shows the steps (Share ⬆️ → *Add to Home Screen*). Once installed (iOS 16.4+), notifications work too.
- `sw.js` is **network-first**: it always tries for the newest files and only uses its saved copy when offline, so updates are never stuck. When you change a file in the shell list, bump `CACHE` (e.g. `kindskin-v4`).
- Installing needs **https** (GitHub Pages is fine) or `localhost`. Opening `app.html` by double-clicking still works, just without install/offline.

---

## 9. Sky, the tap-to-talk chat buddy

Sky is a soft, puffy little cloud with rosy cheeks (drawn in `js/ks-illustrations.js` → `Art.sky(cls, mood)`, moods: `happy`, `listen`, `calm`, `wave`, `think`).

**There is no typing.** Sky asks a question and the teen taps an answer. Every reply is written ahead of time, so Sky never says anything unchecked, works with no internet or AI, and every line can be translated into Arabic.

**Premium only.** Free users see a preview of Sky with "Unlock Sky with Premium". The crisis contacts in that preview are always free for everyone. There is deliberately no help button in Sky's header, because it was too easy to tap by accident.

### Meeting Sky

The first time Premium starts (first month or continuing), `js/ks-meet-sky.js` plays: a mystery cloud to tickle 3 times → "New character unlocked!" with a character card → hello from Kumi and Sky → the welcome gift, which has a "Talk to Sky" button. It can always be skipped, respects "reduce motion", and only plays once (`kindSkinMetSky`). To watch it again, run `KindSkinMeetSky.show()` in the browser console.

### How a conversation flows (`js/ks-sky-brain.js`)

```
How are you feeling?  (7 feelings + "I'm not safe right now")
   │                         └──▶ crisis card + "Are you safe at this moment?"
   ▼
What's it mostly about?  (skin, school, friends, family, social media, a big day, not sure)
   ▼
How big does it feel?  (a little / pretty big / huge)   ← "huge" → Sky slows down and offers calming first
   ▼
What would help most?
   ├── Just let it out   → pick the thought that fits → Sky answers that thought → more thoughts / ideas / done
   ├── Ideas to try      → 2–3 tips for that topic → "Show me other ideas" gives a second set
   ├── Help me calm down → breathing circle (in 4, out 6, three times) → 5-4-3-2-1 grounding if needed
   └── Take my mind off it → a kind task, a cool fact, a silly question, or today's lesson
   ▼
Wrap-up → "Save it in a check-in" opens the check-in
```

What makes it "smart":
- Replies depend on the feeling, the topic and how big it feels.
- Heavy answers ("I pick until it bleeds", "I skip meals because of my skin", "I spend hours checking mirrors", "Nothing feels worth it anymore") get support and a counselor nudge straight away.
- Sky remembers last time's topic for two weeks (`kindSkinSkyLast`, this device only) and greets you about it.
- **"Let Sky see my check-ins"** (switch at the top of the chat, off by default): Sky notices high stress, little sleep and a big day in the next week. It never leaves the device.

**To add or change an answer:** edit the lists at the top of `js/ks-sky-brain.js` (`FEELINGS`, `TOPICS`, `THOUGHTS`, `TIPS`, `DISTRACT`). Each reply is a list of short sentences; each sentence becomes one line in the bubble. Then add the Arabic for any new sentence in `js/ks-i18n-ar.js`.

**Quick test in a terminal:**
```bash
node -e "const c=require('./js/ks-sky-brain.js').create(); console.log(c.start().say, c.choose('feel:stressed').say)"
```

### Safety test checklist (tap through these before real teens use it)

| Tap this | Expect |
|---|---|
| "I'm not safe right now" | crisis card instantly with 112 / counselor / findahelpline.com / 988, and "Are you safe at this moment?" |
| …then "I'm not safe" | "Please call 112 now, or go to an adult near you", contacts stay on screen |
| "Talk to Sky" (free account), then scroll down | the crisis contacts show under the preview — never locked |
| ↺ in the middle of a chat | back to "How are you feeling?", with "I'm not safe right now" showing |
| Skin → Pretty big → Let it out → "I skip meals because of my skin" | concern card + gentle nudge to a counselor, parent or doctor, no diet talk |
| Not sure → Huge | "Help me calm down" is offered first |
| Calm down → "Still really bad" | Sky suggests a real person and shows who to contact |

### The Cloudflare Worker (`chatbot/`)

The worker now only runs the live counters on the home page (section 10). `chatbot/system-prompt.js` and the `/` chat route are kept in case you ever want an AI version of Sky, but the tap-only Sky does not use them.

To deploy it (free [Cloudflare](https://dash.cloudflare.com/sign-up) account + Node.js):

1. Open a terminal in the `chatbot` folder and install the tools:
   ```bash
   npm install @anthropic-ai/sdk
   ```
   ```bash
   npm install -D wrangler
   ```
2. Log in to Cloudflare:
   ```bash
   npx wrangler login
   ```
3. Check `ALLOWED_ORIGINS` in `chatbot/wrangler.toml` lists your site.
4. Deploy:
   ```bash
   npx wrangler deploy
   ```
   It prints a web address like `https://kindskin-vent-chat.<your-name>.workers.dev`.
5. Paste that address into `window.KINDSKIN_CONFIG = { statsEndpoint: '…' }` in **both** `index.html` and `app.html`.


---

## Put KindSkin online with Google Cloud

This is the **main way** to put KindSkin online. One Google Cloud server hands out the website *and* runs the back end (accounts, saved data, site counters), so everything lives at one web address and switches on by itself.

> **Analogy:** a shop with a front counter (the website files) and a back office (the API that saves accounts and data). Cloud Run is the building, Firestore is the filing cabinet in the back.

| Piece | What it is | File |
|---|---|---|
| **Cloud Run** | Google runs our server and only charges while someone is using it | `chatbot/server.js` |
| **Firestore** | Google's database; it holds accounts, saved check-ins and the two counters | `chatbot/store.js` |
| **Dockerfile** | the recipe Google follows to build the server | `Dockerfile` |
| **Deploy script** | sets everything up and uploads the newest version | `deploy-google-cloud.ps1` |

`server.js` reuses the same back-end code as the Cloudflare version (`worker.js` + `accounts.js`). `store.js` is a "travel adapter" that lets that code save into Firestore instead of Cloudflare KV. Region: **me-central1 (Doha)**, the closest to Kuwait, so the data stays in the Gulf region.

**Try it on your computer first** (no Google account needed; data is kept in memory and wiped when you stop it):
```powershell
node chatbot/server.js
```
then open http://localhost:8080. Accounts and counters work right away.

**Put it online (first time, about 10 minutes):**
1. You need a Google account with billing turned on, and the Google Cloud CLI (`gcloud`) installed and logged in (`gcloud auth login`).
2. Make a project for KindSkin (the ID must be unique worldwide, e.g. `kindskin-uas-2026`) and link it to billing:
   ```powershell
   gcloud projects create kindskin-uas-2026 --name=KindSkin
   gcloud billing projects link kindskin-uas-2026 --billing-account=YOUR-BILLING-ID
   ```
   (`gcloud billing accounts list` shows your billing ID.)
3. From the KindSkin folder, run the deploy script:
   ```powershell
   powershell -ExecutionPolicy Bypass -File deploy-google-cloud.ps1 -Project kindskin-uas-2026
   ```
   It switches on the services, creates the Firestore database, makes a server identity that is only allowed to use the database, builds the site and prints its web address (`https://kindskin-….run.app`).

**Updating the site later:** run the same script again. It only uploads the new version.

**Cost:** Cloud Run and Firestore both have free monthly allowances, which a school project normally stays inside. The script caps the server at 2 copies (`--max-instances 2`) so a traffic spike can't run up a bill. To be safe, set a small budget alert in the Google Cloud console → **Billing → Budgets & alerts**.

**Optional extras:**
- *AI chat route* (not used by the tap-only Sky): store the key as a secret and attach it: `gcloud run services update kindskin --region me-central1 --set-secrets ANTHROPIC_API_KEY=anthropic-key:latest` (create the secret first in **Security → Secret Manager**).
- *Keep a GitHub Pages copy too:* add its address so it may talk to the server: `gcloud run services update kindskin --region me-central1 --set-env-vars ALLOWED_ORIGINS=https://your-name.github.io`, and put the `run.app` address into `statsEndpoint` in both HTML files.
- *Your own domain name* (like `kindskin.app`): Cloud Run console → **Manage custom domains**.

**Looking at the data:** Google Cloud console → **Firestore**. `kv_stats` holds the counters; `kv_users` holds `user:…` (hashed passwords, never the real ones), `session:…` (log-ins, auto-deleted after 60 days) and `data:…` (each person's saved items), plus `premium:…` and `invoice:…` (Premium payments, below).

---

## Premium payments

**Now (student project): a placeholder.** The first month is free: **Start my free month** asks the server (`POST /billing/free-month`), which adds 30 days once per account. After that, **Pay 0.950 KD** opens a pretend checkout marked *Test mode* that says no real money is taken; **Complete test payment** asks the server (`POST /billing/test-pay`) to add 30 days. Premium is saved in Firestore as `premium:<username>`, so it follows the account to every device.

**Later, real payments with MyFatoorah** (KNET, Visa/Mastercard, Apple Pay; KindSkin never sees card details). The code is already in `chatbot/billing.js` and switches on by itself once a key is added; the test checkout then disappears:
1. The person ticks "A parent or guardian knows about this payment and said yes", and taps **Pay**.
2. The server asks MyFatoorah for a payment page (the **server** sets the price, never the browser) and sends them there.
3. After paying, MyFatoorah sends them to `/billing/return`. The server asks MyFatoorah "was this really paid?" and only then adds 30 days.

**Switching real payments on:**
1. Make a MyFatoorah account at myfatoorah.com (start with their test account) and copy your **API key** from *Integration Settings*.
2. Run `powershell -ExecutionPolicy Bypass -File set-payment-key.ps1 -Project kindskin-uas-2026` and paste the key when asked. It is stored in Google **Secret Manager**, never in the code.
3. Try a test payment with MyFatoorah's test cards. When it works, run the script again with `-Live` and your live key for real payments.

---

## Accounts (log in / sign up)

**Looking around is free. Saving needs an account.** Signing up or logging in is the last step of building the profile: **5 · Your account** (`app.html` → `renderAccountStep`, form from `js/ks-account.js`). Step 1 also has an "Already have an account? Log in" button for people on a new device. If someone tries to save a check-in, quick log or big day without an account, the profile opens for them, and once they've saved it with an account, what they were saving is saved too. After that:

- everything KindSkin saves in the browser (every `kindSkin…` item) is also saved to their account, about 1.5 seconds after each change;
- logging in on another phone or laptop brings it all back. If both devices have check-ins, they're joined together (one per day, the newest version wins);
- **Log out** (in the profile's account step) removes KindSkin's data from that device (it stays in the account), so the next person on a shared device can't see it;
- **Delete my account** removes the account and everything saved in it.

**Usernames only, no email**, because users are teens. That also means a forgotten password can't be reset, so the sign-up screen tells people to keep it somewhere safe. Passwords are never stored: the server keeps a salted PBKDF2 hash (100,000 rounds), and log-in attempts are limited to 8 a minute per visitor.

**The server** is the same one as the counters (Google Cloud: `chatbot/server.js`; Cloudflare: the Worker). `chatbot/worker.js` sends `/auth/…`, `/data` and `/account` to `chatbot/accounts.js` (routes are listed at the top of that file).

**Until the server is set up**, the log-in window says "Accounts aren't switched on yet" and offers **Continue on this device** (saves in the browser only, like before). **With Google Cloud, accounts switch on by themselves** (see "Put KindSkin online with Google Cloud"). On Cloudflare, switch them on like this:

1. In the `chatbot` folder, create the storage once:
   ```bash
   npx wrangler kv namespace create USERS
   ```
2. Paste the `id` it prints into `chatbot/wrangler.toml` under `binding = "USERS"`.
3. Deploy (see the Cloudflare Worker steps in section 9):
   ```bash
   npx wrangler deploy
   ```
4. Paste the worker's address into `statsEndpoint` in **both** `index.html` and `app.html`.

**Before real teens use accounts:** this stores health information (skin, mood, periods, blood-test numbers) on a server. Get your school's approval and a parent/guardian's permission, and explain on the site what's stored and how to delete it.

## Site counters (page views & check-ins started)

The home page can show live totals like **"1,200+ page views"** and **"340+ check-ins started"**. They count *every* visitor, so they have to be stored on a server — your browser alone only knows about you.

They use KindSkin's own server (`chatbot/worker.js`), so no visitor data goes to an analytics company, and nothing personal is stored — only two totals. **With Google Cloud they switch on by themselves.** On Cloudflare:

1. In the `chatbot` folder, create the storage once:
   `npx wrangler kv namespace create STATS`
2. Copy the `id` it prints into `chatbot/wrangler.toml` (replace `PASTE_YOUR_KV_NAMESPACE_ID_HERE`).
3. Deploy: `npx wrangler deploy`.
4. Paste the worker's address into `statsEndpoint` in **both** `index.html` and `app.html`.

How the numbers look:
- They're rounded **down** (1,234 → "1,200+"), so the "+" is always true.
- A number only appears once it reaches **50** (`SHOW_FROM` in `index.html`), so a brand-new site never shows "3 page views".
- "Page views" counts every time a page is opened (including the same person coming back), and "check-ins started" counts every tap on a Check in button — label them exactly like that so the numbers stay honest.


---

## Big days (events) & countdown check-ins

- **Plan a big day** (check-in → Day step, or Report → Big days): a full-screen, 4-step planner — what & when, excitement + stress (1–10) + key feelings, things around it that can affect acne, and the countdown.
- **Countdown check-ins**: 1 week, 3 days and 1 day before, and on the day, a card on the Today tab asks how you feel about it. Answers are saved in `event.checkins['7' | '3' | '1' | '0']`.
- **Report → Big days & how they felt**: excitement vs stress, a countdown chart, feelings, skin 1–3 days after, and tips matched to the factors picked — each linking to NIAMS, MedlinePlus, CDC or NIH research.
- Lists live in `TAXONOMY.eventFeelings` and `TAXONOMY.eventFactors` in `js/ks-schema.js` (schema v4).

## Daily lessons

- Every day has one lesson: stories with Kumi and interactive lessons (comics, quiz, tools, printables) take turns — a 30-day loop (`lessonForDay()` in `js/ks-lessons.js`).
- The Lessons tab shows today's lesson, a path of past/upcoming days (tomorrow's title is shown so there's something to look forward to) and a streak.
- Lessons open full screen, step by step, in the same style as the profile setup, and end with confetti.
- Free: 3 days. Premium: every day + replay any past lesson.

## Profile changes (schema v4)

- Skin types: oily · dry · combination · balanced (no "normal"). Combination asks how each area feels (`profile.skinAreas`). Sensitive is its own yes/no (`profile.sensitiveSkin`).
- Acne care is multi-select (`profile.careList`, from `TAXONOMY.careItems`); `profile.care` is a summary the engines use.


---

## Languages (English / العربية)

- Tap **🌐 العربية** in the header to switch to Arabic (and **🌐 English** to switch back). The choice is remembered on the device.
- `js/ks-i18n.js` turns the page right-to-left, loads an Arabic font, shows dates in Arabic, and swaps each English text on screen for its translation — including pop-ups, lessons and charts that appear later.
- `js/ks-i18n-ar.js` is the dictionary: `"English text": "النص العربي"`. Numbers and dates are written as `{0}`, `{1}`… in both.
- **Adding new text?** It will show in English until it's in the dictionary. To find untranslated text: switch to Arabic, open the browser console, run `KindSkinI18n.startCollect()`, use the site, then run `KindSkinI18n.missing()` — it lists every English text that still needs an Arabic version.
- Anything the user types (notes, event names) is never translated.
