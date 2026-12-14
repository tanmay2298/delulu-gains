# Delulu Gains

**Your workouts. Your pace. Your data.**

Build a plan, log your sets, and pick up where you left off. Delulu Gains keeps your training simple, with no subscription or required account.

It's a **Progressive Web App (PWA) for iOS and Android**: add it to your home screen from Safari on iPhone or Chrome on Android. Open it once online, then use your saved plans offline—even when the gym's reception lets you down.

[**Host your own copy →**](#deploy-your-own-copy) · [Video](#watch-the-35-second-overview) · [Screenshots](#a-look-inside) · [Security](SECURITY.md) · [Health disclaimer](DISCLAIMER.md) · [MIT license](LICENSE)

## Why I built it

I got tired of paying $100+ a year for workout app subscriptions. I wanted a simple way to build my own plans, remember what I lifted last time, and track my progress—without another recurring bill.

So I built Delulu Gains: a workout tracker that keeps my history on my phone, works offline, and lets me back up my data. I made it open source so you can use it, change it, or host your own copy on Cloudflare Pages. No subscription required.

- **Make it yours:** choose a template or build a plan with your own exercises, supersets and drop sets.
- **Focus on the next set:** see your previous results, log a set, and let the rest timer run.
- **Keep your progress:** resume unfinished workouts and review your history and records.
- **Stay in control:** export your data and self-host your own copy. No shared workout database.

## Feature demo: try a workout

### Watch the 35-second overview

<a href="https://github.com/tanmay2298/delulu-gains/raw/refs/heads/main/docs/media/delulu-gains-demo.mp4">
  <img src="docs/media/demo-features.gif" width="360" alt="Animated Delulu Gains preview: from paying for subscriptions to building a personal workout tracker" />
</a>

**[▶ Watch the full video with music (MP4)](https://github.com/tanmay2298/delulu-gains/raw/refs/heads/main/docs/media/delulu-gains-demo.mp4)** — 281 exercises, muscle targets, preset and custom plans, set logging, rest timers and progress tracking.

The preview above loops silently. The full video includes music.

The video uses illustrative app screens with sample data, AI-generated gym visuals and an original instrumental. It contains no personal workout history. [Media details](docs/media/README.md).

### A look inside

<p>
  <img src="docs/screenshots/today.png" width="250" alt="Today screen showing the next full-body workout and workout rotation" />
  <img src="docs/screenshots/plans.png" width="250" alt="Plans screen with an editable active plan and workout templates" />
  <img src="docs/screenshots/workout.png" width="250" alt="Active workout with expandable exercise cards and load and repetition controls" />
</p>

**Today · Plans · Workout logging** — screenshots of the app at a mobile viewport, using a fresh demo session. No personal workout history is shown.

To try these features, [run locally](#run-locally) or [deploy your own copy](#deploy-your-own-copy). No sign-up is required. Anything you log is saved in your own browser. Export data you want to keep before clearing site data or changing deployments.

| Step | What to try | What you will see |
| --- | --- | --- |
| 1. Choose a plan | Open **Plans**, explore a preset, or select **Build a plan**. | Editable workout slots with exercises, sets, targets and rest. |
| 2. Customize | Add an exercise, tap a numeric value, or choose **Create superset**. | Scrollable value pickers; paired exercises grouped in one tile. |
| 3. Start logging | Open **Today → Start workout**. | Expandable exercise cards with previous results, records, load and reps/time. |
| 4. Save a set | Choose sample values and tap the checkmark. | Your set is saved locally; eligible sets start a rest timer. |
| 5. Pause and resume | Use **Save & resume later**, then reopen Today. | The same workout remains in progress. Closing the app does not finish it. |
| 6. Finish | Tap **Finish workout**, or **Finish early** if incomplete. | Logged work is saved to History and the workout rotation advances. |
| 7. Review and back up | Open **History**, then **Settings & backup → Export full backup**. | Session history, exercise records/charts, and a portable JSON export. |

For a small demonstration of bench press, assisted pull-ups, a timed hold, warm-ups, supersets and drop sets, use **Plans → Create a practice plan for supersets & drop sets**. It adds a plan, not fabricated history. Creating an active plan can end the previous plan's in-progress session: completed sets become early-finished history; an empty session is discarded.

## Features

- **Today:** next workout, rotation slots and one resumable active session. Rotations follow workout order rather than weekdays.
- **Plans:** editable presets, custom plans, workout/exercise reordering, supersets, drop sets and structured JSON imports.
- **Library:** search/filter exercises, read instructions, view original SVG muscle diagrams and create custom exercises.
- **Logging:** weight/reps or duration, warm-ups, exercise swaps, previous-session references, optional progression suggestions and rest timers.
- **History:** completed sessions, dated historical entries, charts and records that recalculate after edits/deletion.
- **Portability:** file backups and transactional restore; optional Google Drive app-data backups with separate OAuth setup.
- **Offline PWA:** install on iPhone/Android and log saved plans offline after the initial online load.

No exercise animation media, central account database, estimated 1RM, calorie tracking, Health/Watch integration or multi-device sync is included. Rest alarms are foreground conveniences, not guaranteed locked-phone alarms.

## Using it on your phone

1. Open your own HTTPS deployment online once.
2. On iPhone, use Safari's **Share → Add to Home Screen**; on Android, use Chrome's **Install app / Add to Home screen**.
3. Choose a plan and log sets explicitly with the checkmark. Prefilled numbers are suggestions until saved.
4. Keep regular file exports. Browser storage can be cleared or evicted; offline-first does not mean loss-proof.
5. When an update is available during a workout, use **Resume workout → Finish workout** first. **Finish early** saves completed work and advances the rotation. Then tap **Update app**. You can continue training and update later instead.

## Run locally

Built with React, TypeScript, Vite and Dexie/IndexedDB. No application backend or exercise API is required.

Use Node 24 (see `.nvmrc`).

```sh
npm ci
npm run dev
```

For a production build and automated checks:

```sh
npm test
npm run preview
```

The development server does not register the service worker. Open the production preview online before testing offline launch. Vite's local preview is not a production hosting service.

## Deploy your own copy

1. Fork this repository into your own GitHub account.
2. In Cloudflare, create a **Pages** project connected to your fork. This app is configured for Pages static hosting, not a Worker or Pages Function.
3. Set the build command to `npm run build`, output directory to `dist`, and Node version to 24 (`NODE_VERSION=24` if required).
4. Deploy, then open your new HTTPS address. No environment variables are required for local logging and file backups.
5. On iPhone, use Safari's Share → Add to Home Screen. On Android, use Chrome's Install app / Add to Home screen.

If using Direct Upload, upload only the freshly built `dist/` directory. For CLI deployment, authenticate to your own Cloudflare account and explicitly pass your own project name:

```sh
npx wrangler login
npx wrangler pages deploy dist --project-name YOUR_PROJECT_NAME --branch main
```

The `name` in `wrangler.toml` is a placeholder project name, not credentials or an account binding. Change it for your project. Never commit Cloudflare API tokens, `.wrangler/`, `.env.local`, backup files or your browser profile. No deployment workflow or shared credentials are included.

Cloudflare documentation: [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) and [build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/).

## Troubleshooting

Settings includes **Export diagnostics** and **Clear diagnostics**. Up to 100 local error records are retained for seven days, with build timestamps, error types, numeric code locations, and coarse browser/platform details in exports. Error messages, full stacks, URLs, workout contents and credentials are excluded. Nothing is uploaded automatically; review the JSON before sharing it with a bug report. Diagnostics are separate from workout backups and fall back to memory if browser storage is unavailable. A rendering-error recovery screen also provides export and reload controls. Reloading does not clear saved data, but an unsaved action may need repeating.

## How privacy works

Workout data lives in IndexedDB in the current browser installation. Hosting the same static app does not create a shared user database. Separate origins and separate browser profiles have separate storage. People sharing the same browser profile and origin share its local app data: there is no app login or app-level encryption.

A hosting operator can change the JavaScript delivered to visitors. Use a deployment you trust; self-host if you want control over future code. Cloudflare still receives ordinary HTTP request metadata. The app has no analytics integration by default.

Backups are plain JSON containing your workout history. Store them privately; never upload one to GitHub or put it inside `public/`. Changing domains or using a different browser does not migrate data: export on the old installation and restore on the new one. Clearing browser data or uninstalling can remove local records.

Updates wait for an explicit tap and no active workout. Old animation caches are removed when the new worker activates. Old shells are pruned when there are no other open controlled tabs, retaining one previous shell. An old open tab can still run its old code until updated/reloaded.

## Optional Google Drive setup

Leave `VITE_GOOGLE_CLIENT_ID` unset to use local logging and file backups only. Each self-hoster who wants Drive must configure their own Google Cloud project and OAuth consent setup; do not reuse the original author's credentials or OAuth client.

1. Enable the Google Drive API in your Google Cloud project.
2. Configure Google Auth Platform branding, audience and consent for `https://www.googleapis.com/auth/drive.appdata`.
3. Create an OAuth **Web application** client. Add your exact HTTPS deployment origin to Authorized JavaScript origins. Do not broadly authorize preview deployments or untrusted sites.
4. Set `VITE_GOOGLE_CLIENT_ID` in Cloudflare build variables (or local `.env.local`) and rebuild. This client ID is public. Never put an OAuth client secret or API token in a `VITE_` variable: Vite embeds these in the browser bundle.
5. Complete the production consent/verification requirements appropriate to your audience. Connect in Settings and explicitly take over backups on the intended phone.

OAuth access tokens stay in memory and are not exported. Drive integration is scoped to the app-data folder. Reauthorization may be needed; there is no permanent background backup or multi-device sync. Changing Google Cloud applications may make previous app-data snapshots inaccessible to the new app; use a file export to migrate.

Live OAuth flows must be tested against your own configured Google project. Security headers allow the documented Google Identity Services endpoints; avoid weakening them to wildcard origins when troubleshooting.

References: [Google browser token model](https://developers.google.com/identity/oauth2/web/guides/use-token-model), [OAuth setup and CSP](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid), [Drive app-data](https://developers.google.com/workspace/drive/api/guides/appdata).

## Security and verification

See [SECURITY.md](SECURITY.md) and [the security review](docs/security-review.txt) for scope, findings and remaining limitations. `npm test` builds the actual production artifact and runs unit/integration tests, including import limits, malformed restores, injection escaping, cache lifecycle and media exclusion. It is not a formal penetration-test certification.

To check a personal export without copying it into the repository:

```sh
VERIFY_BACKUP_PATH=/absolute/path/to/your-private-export.json npm test
```

Before publishing a fork, inspect staged files and enable GitHub secret scanning where available. If you already committed secrets or private assets, ignoring or deleting them in the latest commit does not remove history or old deployment URLs.

## License and content

Project code and project-authored materials are provided under the [MIT license](LICENSE), to the extent rights exist. Dependencies retain their own licenses; see [third-party notices](public/THIRD_PARTY_NOTICES.txt). AI-assisted exercise seed material is documented in `docs/seed-specification.md`; it does not imply endorsement by ACE, ACSM, or another organization.

Previously generated exercise animation images, prototypes, catalogs, prompts and generation tooling are excluded from this repository. No third-party exercise photographs or videos are bundled. Fitness instructions are general information, not individualized coaching or a claim of professional clinical validation.

## Health, safety and liability

Delulu Gains is a general-purpose logging tool, **not medical advice, a medical device, diagnosis, treatment, rehabilitation, or personalized training guidance**. Presets, exercise cues, muscle diagrams, records and progression suggestions may be incomplete or inaccurate and are not professionally validated for your circumstances. Do not treat a suggested increase as an instruction to lift more.

Choose activities and loads appropriate to your ability and equipment. Consult a qualified health professional if you have a medical condition, injury, symptoms or uncertainty about exercising safely; seek qualified coaching for unfamiliar movements. Stop exercising if you develop pain or feel unwell; seek urgent help for symptoms such as chest pain, fainting or severe shortness of breath. See [NIDDK's physical-activity safety guidance](https://www.niddk.nih.gov/health-information/weight-management/staying-active-at-any-size).

Exercise involves risk, including injury. You are responsible for your decisions and safe equipment use. The software is provided **“AS IS,” without warranty**, under the [MIT license](LICENSE). **To the maximum extent permitted by applicable law**, the authors and contributors disclaim liability arising from use of the software, including injury, loss of data or other damages. Nothing here excludes rights or liabilities that cannot lawfully be excluded. This notice does not guarantee protection from legal claims.

Read the [full disclaimer](DISCLAIMER.md) and [security boundaries](SECURITY.md) before relying on the app. No affiliation or endorsement by Cloudflare, Google, ACE, ACSM or any fitness organization is implied.

## Contributing

Bug reports and improvements are welcome. Include steps to reproduce, browser/OS and whether the issue occurs in an installed PWA. Use synthetic examples: **never attach a personal backup, medical information, access token or private environment file**. Report security vulnerabilities privately using [the security policy](SECURITY.md).

Run `npm test` before submitting changes. Keep the app usable without Google credentials or a backend, preserve existing backup formats, and include tests for changes to persistence, imports, progression or service-worker behavior. Do not add copyrighted exercise media without documented redistribution rights.
