# Direct website messages

The bottom-right avatar opens a real conversation with Sushant. There is no AI model, generated reply, greeting message sent as Sushant, or third-party chat service. The welcome copy is an interface hint. Visitor messages are stored in the connected private Upstash Redis store and read by the Windows tray app.

## Visitor experience

Name is optional. Each browser creates a random conversation UUID and a 256-bit conversation key using Web Crypto. The key stays in that browser's local storage and is sent as a Bearer header only to the same-site chat API. It never appears in a URL. Returning in the same browser restores the conversation. A different browser cannot recover it automatically. Closing the widget does not delete messages; chats expire seven days after the most recent message. If storage is unavailable, the draft is kept and an error is shown rather than claiming delivery.

Messages are plain text, up to 2,000 characters. No attachments are accepted. Visitor updates are polled every four seconds while open, every fifteen seconds while closed, and suspended when the page is hidden. Replies can show an unread badge while the widget is closed.

## Windows inbox and notifications

Update with `desktop/activity-tracker/Install.ps1 -NoStart` after quitting the old process, then launch `%LOCALAPPDATA%/SushantActivity/SushantActivity.exe`. Open Sushant Inbox from Start, double-click the app, or choose Website inbox from the tray menu. The left column lists up to 100 recent conversations. Select one, type a reply, and click Send or press Ctrl+Enter. Closing the inbox hides it; the tracker and notifications continue in the tray.

The app checks for messages every five seconds. New unread messages trigger a Windows notification saying someone messaged you, without putting their message text on the lock screen. Click it to open the conversation. Notification cursors are persisted locally to avoid repeat alerts after a restart. Windows notification settings/Do Not Disturb can suppress the visible alert; messages still remain in the inbox. Messages received while the app is stopped appear when it starts again, provided they have not expired.

## Security and retention

Public `/api/chat` requires each visitor's unique conversation key. Only a SHA-256 digest of that key is stored in Redis, and it is omitted from responses. `/api/chat-admin` requires the existing desktop write key, protected locally with Windows DPAPI. No administrator key enters public frontend code. Reading an inbox/list or replying as Sushant is not available through visitor credentials.

Atomic Lua scripts validate thread ownership, deduplicate message IDs and append messages. Retrying a request after a timeout does not duplicate delivery. Read receipts use sequence numbers so a new incoming message is not incorrectly marked read by an older acknowledgement. Messages render as literal text in React and the native inbox. Each thread is limited to 100 messages; expired/full chats fall back to starting again or email. New chats and sends have per-IP limits; rate-limit IP identifiers are salted hashes, not raw IPs. No IP or location is shown in the inbox.

Only active chats are retained for seven days; reading does not extend the thread's retention. The existing Upstash free-plan quotas apply. Disabling the desktop activity sharing pauses presence, not inbox polling; use Quit to stop the desktop app entirely.

## Checks

`node scripts/check-chat.mjs` runs against a unique isolated Redis test namespace and removes its records, covering atomic scripts, visitor isolation, owner-only replies, delivery deduplication, retention, read races, rate limits and the real Windows client's HTTP/JSON transport. `node scripts/check-chat-browser.mjs` checks the React widget and owner replies on localhost in another isolated namespace, alongside responsive rendering, plain-text handling, font gating, cursor/scroll styling and the fixed-height Spotify dock. Neither test writes a fake conversation into the production inbox.

The redesigned app uses Microsoft.Toolkit.Uwp.Notifications 7.1.3 for registered Windows toasts instead of relying solely on tray balloons. Test notification sends a diagnostic toast and reports the Windows API setting; an in-app banner and tray fallback remain available. A Windows self-test returned Sent: Enabled on 11 December 2026. Startup uses --background; a second manual launch signals the existing process to open its inbox. Building now uses the .NET SDK targeting .NET Framework 4.8. Runtime dependencies are copied by Install.ps1. The API has a version cursor so unchanged polls do not re-download all conversations. The native UI is owner-drawn with search, conversation cards, compact message bubbles and a doodle app icon.
