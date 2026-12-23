# Handover: Masters 2027

Written 23 Dec 2026. Branch: `masters-2027`, created from `dev`. No Masters code has been written yet.

## Step 0: finish the file restore

Commit `ca40ce5` (26 June 2026) was meant to change the leaderboard but also deleted the notifications, account and privacy code, plus the iOS icon and entitlements. Everything was restored on 23 Dec in `62e67b3` and `3d0b12b`, and matches the last good version, `c71d7db`. `index.html` was left alone because it has had later fixes.

Nothing restored has been run yet. Fix these before merging to `main`:

1. **Lock the test endpoints.** `api/notify-test.js` and `api/notify-test-match.js` have no access check, so anyone with the URL can send push notifications to users. Require `NOTIFY_SECRET` or remove them.
2. **Hold the match alert workflow.** `.github/workflows/notify-matches.yml` runs every 3 minutes from 10:00 to 23:59 UTC once it is on `main`. It is for the World Cup, so remove the schedule until golf alerts exist. It also doesn't send `x-notify-secret`, so it will fail if `NOTIFY_SECRET` is set. `api/notify-matches.js` is open to anyone if it isn't set.
3. **Stop exposing Apple IDs.** `GET /api/draw` returns `admin_apple_id` to anyone with a game code. `index.html` uses it to give creators back their admin role, so move that check to the server.
4. **Secure account deletion.** `api/account.js` trusts whatever Apple ID it is sent. Combined with item 3, anyone could unlink a game's creator.

Then test notifications, account deletion and `/privacy`.

## Step 1: events

Build events, a past events section and the Onest font.

1. **Database:** add `event_id TEXT NOT NULL DEFAULT 'wc2026'` to `sweepstake_groups`. The table is created in both `api/draw.js` and `api/group.js`, so change both. Existing games then count as World Cup games.
2. **API:** `POST /api/group` accepts and validates `event_id`. `GET /api/draw` returns it.
3. **Event config:** one place for each event's id, name, sport, dates, status and wording. Header, landing page, strap and rules read from it.
4. **Landing page:** choose an event first, then create or join. The Masters is the current event. World Cup 2026 goes under past events and its finished games still open.
5. **Font:** replace Anton, Inter and IBM Plex Mono with Onest. Use weights 700-800 for headlines and `font-variant-numeric: tabular-nums` for scores. There are inline styles in the JS as well as the CSS.

Done when: an existing World Cup game opens and scores exactly as before, a new Masters game stores `event_id`, and both work at 390px wide.

## Build order

Web first, then iOS. Will decided this on 23 Dec 2026.

**Web**

2. Golf data feed and scoring
3. Picks: 6 golfers on a budget
4. Leaderboard, with points explanation
5. Onboarding, plus the invite link

Aim to finish by the end of February and trial it on a regular PGA Tour event in March.

**iOS, after the web version works**

6. The full game on iOS
7. Notifications

Not decided: a native app, or the current shell around the website.

### Build the web version so iOS can reuse it

- Keep golf scoring, prices, pick checks and lock times on the server. World Cup scoring runs in the browser, so don't copy that approach.
- The web page should only show what the API returns.
- Enforce the pick deadline and budget on the server.
- Don't change the existing World Cup API responses, apart from the step 0 fixes.

## Decided

- Budget picks. Several people can pick the same golfer. No random draw for golf.
- Points equal score to par plus bonuses. Best 4 of 6 count each round. Fixed penalty per weekend round after a missed cut.

## Proposed, not confirmed by Will

- Point values: eagle or better +2, top 10 for the day +1, making the cut +2, missed-cut weekend round -3
- Prices of 5 to 15 per golfer and a budget of 50. Call them credits, not pounds.
- Picks open on the Monday and lock at Thursday's first tee time
- A free overall leaderboard across all leagues

## Scoring test cases

From the 2025 Masters, using the proposed values. Daily points include eagle and top 10 bonuses.

| Golfer | Rounds | R1 | R2 | R3 | R4 | Cut | Total |
|---|---|---|---|---|---|---|---|
| Rory McIlroy | 72-66-66-73 | 0 | 9 | 11 | -1 | +2 | 21 |
| Charl Schwartzel | 74-72-72-72 | -2 | 0 | 0 | 0 | +2 | 0 |
| Russell Henley | 79-68, missed cut | -7 | 5 | -3 | -3 | 0 | -8 |
| Nick Dunlap | 90-71, missed cut | -18 | 1 | -3 | -3 | 0 | -23 |

Play-off holes don't count. The cut bonus applies to all 6 golfers, not just the best 4. Decide how to score a mid-round withdrawal.

Past hole-by-hole data: `holes_<year>.rds` in the `holes` release of github.com/array-carpenter/golfastr.

## Known gaps

- Notifications are written for World Cup matches. Golf needs its own alerts, such as tee times, the cut and taking the lead. `notifications.md` has the original spec.
- `lib/scores.js` gives the World Cup winner 5 points, but `index.html` gives 3. The file is only used for alerts.
- `api/matches.js` only fetches World Cup football. No golf feed has been chosen. It needs live hole-by-hole scores, the field, the cut and withdrawals. Check cost and licence terms.
- The app copies a 6-character code. `/?g=CODE` already joins a game, so the invite link needs a share button and a link preview.
- World Cup screens show an entry price, pot and cash prizes. They must be hidden in the iOS app, including in past events, before it is resubmitted.
- Vercel previews may use the live database. Check `DATABASE_URL` before testing writes.

## Environment variables

- Core: `DATABASE_URL`, `FOOTBALL_API_KEY`, `POSTHOG_API_KEY`, `POSTHOG_HOST`
- Notifications: `APNS_BUNDLE_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY`, `APNS_PRODUCTION`, `APNS_TEAM_ID`, `NOTIFY_SECRET`

## Parked

Paid entry, gambling licence, payment links and sponsored prizes.
