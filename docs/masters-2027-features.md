# Masters 2027: feature ideas

Tournament: 8-11 April 2027. Last updated 23 Dec 2026. Nothing is built yet.

## Features

- **Draft:** budget picks. Everyone gets the same budget and picks 6 golfers priced from the betting odds. Several people can pick the same golfer.
- **Live leaderboard** with friends, like the World Cup version, with a points explanation.
- **Invite link:** an easily shareable link to invite friends to a league.
- **Onboarding:** the full journey, as in the app.
- **Events:** choose an event (e.g. the Masters). World Cup 2026 is listed under past events as finished, without its old leaderboards.
- **Notifications,** as built for iOS before.
- **Onest font** throughout.
- **Paid entry through Sweetsteak:** parked. It is likely to need a gambling licence, so the Masters version has no money in it.

## Scoring

Agreed approach: points equal score to par (-3 = 3 points), plus bonuses. The best 4 of 6 scores count each round. A missed cut costs a fixed penalty per weekend round.

Proposed values, not yet confirmed:

| Event | Points |
|---|---|
| Each stroke under par | +1 |
| Each stroke over par | -1 |
| Eagle or better, on top of the score | +2 |
| Top 10 for the day, including ties | +1 |
| Making the cut, for each of your 6 golfers | +2 |
| Each weekend round after a missed cut | -3 |

Prices run from 5 to 15 in steps of 0.5, with a budget of 50.

### How it was tested

Golfer scoring was checked on hole-by-hole results from the 2022 to 2026 Masters. Team results were simulated for 2024 to 2026: 4,000 random teams a year, in leagues of 20.

- Without the cut bonus and penalty, 74 of 273 golfers who made the cut scored below the best golfer who missed it. With them, 11 did.
- The typical team scored 25 points, and 87% finished above zero. Counting all 6 golfers, only 38% did.
- 74% of teams had at least 4 golfers left for the weekend.
- The leader changed on Sunday in 37% of leagues.

Limits: the teams were random, not picked by people. Full-field odds were only available for 2024, so unlisted golfers in 2025 and 2026 were given the lowest price.

## Still to settle

- Confirm the scoring values above
- Tie-break rule
- Replacing a golfer who withdraws before teeing off
- Live golf data feed

## Repo gaps

- The notifications, account and privacy files are restored but untested. See step 0 in `docs/handover.md`.
- The database has no event field. Teams, scoring and rules are hardcoded in `index.html`.
- The app shares a 6-character code, not a link.
