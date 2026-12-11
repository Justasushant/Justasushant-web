# Desktop activity

The Windows tray app sends only an approved foreground app name (Codex, Claude, Antigravity, VS Code) and availability. It never reads window titles, prompts, files, screenshots, browser history or typed keys. Windows last-input time is used without recording input. Discord and music are not involved. No activity history is stored.

It checks every five seconds, sending changes and a heartbeat every 30 seconds to `https://sushant.coneiz.com/api/activity`. Five idle minutes means AFK; a locked PC means Away; Pause sharing means Offline. Redis expires the single record after 90 seconds without an update. Website polling runs every 15 seconds while visible, with a ten-second shared API cache. State changes normally appear within about 30 seconds; disconnect expiry can take about 115 seconds including polling/cache delays.

## Installation and controls

`desktop/activity-tracker/Build.ps1` builds the .NET Framework 4.8 app with the installed .NET SDK and restores the pinned Microsoft notification toolkit. `Install.ps1` reads the write key from the ignored `.activity-key.local`, copies the binary to `%LOCALAPPDATA%/SushantActivity`, protects the installed key with Windows DPAPI for your account, and enables Start with Windows in the current account's Run registry key. The tray menu provides Pause sharing / appear offline, startup toggle, Open portfolio and Quit. `Uninstall.ps1` removes the app and its startup entry. After uninstall, presence expires automatically.

The app shares the process only while it is foreground. An app merely running in the background does not count as Working. Unknown apps display Online. No browser activity is inspected. Startup connection failures retry and show a disconnected tray status.

## API and storage

Vercel requires secret `ACTIVITY_WRITE_KEY` and the connected Upstash `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`). Credentials never enter frontend code. GET is public; POST requires a timing-safe Bearer key check. The server validates states and approved app names, discards extra fields, timestamps updates itself and expires the record with a 90-second Redis TTL. API failures display Status unavailable rather than fabricated activity.

Upstash free plan, Mumbai region, auto-upgrade disabled. No paid resource was selected. Account quotas still apply. The Redis key is `portfolio:activity:v1`.

## Checks

`node scripts/check-activity.mjs` checks authorization, app allowlist, privacy, expiry and Redis TTL. Run the compiled executable with `--self-test` for native state-rule checks. Also run the production build, SEO checks and responsive browser verification.

Codex package detection: the Microsoft Store Codex desktop UI uses ChatGPT.exe in the OpenAI.Codex package. Only that exact package prefix maps to Codex; the ordinary ChatGPT app is not mislabeled. Paths are inspected locally for identification and never uploaded. Status now appears inside the hero.
