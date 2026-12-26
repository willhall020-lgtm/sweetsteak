# Handover: Masters 2027

Written 23 Dec 2026, updated 26 Dec 2026. Branch: `masters-2027`, created from `dev`.

## Done

### Step 0: file restore and security

- `GET` requests no longer return a creator's Apple ID. `POST /api/account?g=CODE` answers only whether an Apple ID created that game.
- Deleting an account needs a fresh identity token signed by Apple. Older iOS builds don't send one, so they ask people to update.
- `api/notify-test.js` needs `NOTIFY_SECRET` and a game code (`?g=CODE`), and only messages that game's devices.

### Step 1: events, and World Cup code removed

- `lib/events.js` holds every event's dates, wording, rules and tips. `GET /api/events` returns them.
- `POST /api/group` needs a current `event_id`. `GET /api/group?g=CODE` looks up a game, and adding `&pin=` checks the admin PIN.
- An event is "past" from the day after it ends: no new games, but its games still open. `closed: true` is set by hand and stops them opening. World Cup 2026 is closed.
- Old World Cup links and codes show "This game has finished". The API doesn't return their player names or draws.
- The draw, fixtures, football scoring, prizes, match alerts, `api/draw.js` and `api/matches.js` are gone. Commit `61b9651` still has them.
- Old rows are untouched. Unused columns such as `plan` and `entry_price` stay because those rows need them. Rows without an event count as `wc2026`.
- The leaderboard's table and card styles are still in `index.html` for step 4.
- The iOS "which player are you?" and notification prompt screens are gone, and the notification switch is hidden, because they only covered football. Rebuild them in step 7.
- Onest is used throughout.

Tested locally with a fake database and push service, at 390px on the web and in the iOS layout. Not tested: a real iPhone, real Apple sign-in or push, a Vercel preview, or the live database.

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

- Keep golf scoring, prices, pick checks and lock times on the server. The old World Cup scoring ran in the browser, so don't copy that approach.
- The web page should only show what the API returns.
- Enforce the pick deadline and budget on the server.
- Don't delete database rows without asking Will.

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

- There are no golf alerts yet, such as tee times, the cut and taking the lead. `notifications.md` has the original World Cup spec, and the default settings in `api/notifications.js` still use its alert types.
- No golf feed has been chosen. It needs live hole-by-hole scores, the field, the cut and withdrawals. Check cost and licence terms.
- The app copies a 6-character code. `/?g=CODE` already joins a game, so the invite link needs a share button and a link preview.
- Vercel previews may use the live database. Check `DATABASE_URL` before testing writes.

## Environment variables

- Core: `DATABASE_URL`, `POSTHOG_API_KEY`, `POSTHOG_HOST`
- Notifications: `APNS_BUNDLE_ID`, `APNS_KEY_ID`, `APNS_PRIVATE_KEY`, `APNS_PRODUCTION`, `APNS_TEAM_ID`, `NOTIFY_SECRET`
- `FOOTBALL_API_KEY`: delete it from Vercel once this branch is on `main`. The live site uses it until then.

## Parked

Paid entry, gambling licence, payment links and sponsored prizes.
