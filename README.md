# Swordbell

Workouts that become an RPG (formerly Iron Journey). Strength and HIIT training app for Android and iPhone: a periodized plan for your gym, workout logging with
double progression (the voice calls each next set with its reps and weight; when an exercise stalls for
3 workouts the app resets it 10% lighter to climb back, or suggests a variation if it stalls again), a Cardio Studio with
guided intervals that tell you what to set on the machine in every part (speed and incline, level and
cadence, rower pace) and adapt to you, plus the coach's three cardio picks for the day (from what you
trained today and your cardio week), which you can do while watching a series (voice, beeps and
vibration keep coming with Netflix or YouTube in full screen), a physical assessment with periodic
re-tests timed for your level and goal (before × now against what was expected), an AI coach in
**Swordbell Pro** (a subscription; or with your own Anthropic key), and a hero's-journey layer with XP,
levels, relics, bosses and an Arsenal of weapons, shields, armour and powers that only training earns.

## Install on the phone (once)

Open **Releases** on the phone, tap **Swordbell.apk** in the latest release and open the
download. Android asks once to allow installs from Chrome. After that the app updates itself:
new versions arrive when you open it.

## How it is built

- `web/src/` — the app (plain HTML, CSS and JavaScript). `node tools/build.mjs` joins it into
  `web/www/index.html`.
- `native/` — the Android shell (Capacitor 8). The Android project is generated in CI; our parts are
  `native/android-src/` (the `IronTimer` plugin and its foreground service: timeline, text-to-speech,
  beeps, vibration, a notification with pause/skip/finish, opening streaming apps, backups and
  updates) and `native/configure-android.mjs`, which adds them to the generated project.
- `.github/workflows/android.yml` — on every push to `main`: build, run the app on an Android
  emulator (`native/ci/`), and if the checks pass publish a release with `Swordbell.apk`
  (also as `IronJourney.apk`, the name older versions download), `Swordbell-play.aab` for Google Play,
  `web.zip` (the automatic update) and `version.json`. Logs and screenshots go to the
  `ci-results` branch.
- Signing: every build derives the app's signing key from the `IJ_KEY_PASS` repository secret
  (`native/ci/signing-key.py`), so no key is stored anywhere. Keep that secret as it is: it is what
  lets a new APK install over the old one.

Workouts are stored only on the phone (Settings → Backup saves a copy). The AI key, if one is
added, also stays on the phone.

## Swordbell Pro

- `server/` — the Swordbell server on Cloudflare Workers. Pro subscribers (checked with RevenueCat) and the
  family use the AI coach through it with the owner's Anthropic key, metered per phone with a monthly limit
  in dollars (`server/wrangler.toml`). It keeps no questions or answers. Tests: `node server/test.mjs`.
- `.github/workflows/servidor.yml` — deploys the server from the repository secrets `CLOUDFLARE_API_TOKEN`,
  `CLOUDFLARE_ACCOUNT_ID`, `SWORDBELL_ANTHROPIC_KEY` (and later `REVENUECAT_SECRET_KEY`), then writes its
  address to `config/app.json` and starts an app build.
- `config/app.json` — public settings built into the app: the server's address and RevenueCat's public SDK keys.
- The family's phones get Pro for free: their codes (Settings → Swordbell Pro → This phone's code) go hashed in
  `server/familia.js`, or as they are in the `FAMILIA` secret (`dono:CODE` marks the owner).
- Purchases use RevenueCat (`@revenuecat/purchases-capacitor`), only in the Play Store and App Store builds.
- Tests in Chrome: `node tools/build.mjs && python3 test/run-pro.py . out` (and `test/run-local.py`).

## Updates: the owner's phone first

Every build on `main` becomes a pre-release and goes only to phones with **Settings → Owner options → Get new
versions first** on (the owner options appear for the owner, or after tapping the version line seven times).
Everyone else gets a build when it is released with **Actions → Release to everyone** (`liberar.yml`).
Branches named `claude/...` are built and tested on the emulators but never released.

The name, icon and brand pictures (Gmail photo, mark, wordmark) are in `store/brand/`; the Google Play
page texts and images are in `store/google-play/`.
