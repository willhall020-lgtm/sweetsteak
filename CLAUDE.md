# Sweetsteak

Sports game for friends at sweetsteak.co.uk. It ran the 2026 World Cup and is now being extended to golf for the Masters, 8-11 April 2027.

Read these before starting work:
- `docs/handover.md`: current state, build order, known gaps
- `docs/masters-2027-features.md`: features and scoring

## Stack
- `index.html`: the whole front end (HTML, CSS and JS in one file, no build step)
- `api/*.js`: Vercel serverless functions, Neon Postgres, PostHog
- `ios/`: Swift shell that loads www.sweetsteak.co.uk in a web view, so web changes also change the iOS app

## Rules
- Work on `masters-2027`. Don't push to `main` unless Will asks.
- World Cup 2026 is over. Its games and leaderboards don't need to keep working, and its code can be removed.
- Don't delete database rows without asking Will.
- Build the web version first, then iOS. Keep golf rules and scoring in the API so both can use them.
- Mobile is the main way people use it. Check every screen at phone width.
- Masters version: no entry fees, pots, cash prizes or payment links.
- This repo is public. Never commit keys or personal data.
