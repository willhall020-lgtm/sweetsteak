// Every event the game knows about, and its wording. The web page and the iOS app both
// read this through GET /api/events, so add or change events here only.
//
// An event is "past" from the day after `end` (UTC): nobody can start a new game, but its
// games still open. `closed: true` is set by hand and also stops its games from opening.
const EVENTS = [
  {
    id: 'masters2027',
    name: 'The Masters 2027',
    title: 'The Masters',
    year: '2027',
    sport: 'golf',
    start: '2027-04-08',
    end: '2027-04-11',
    dates: '8–11 April 2027',
    tagline: 'Pick 6 golfers on a budget. Beat your friends.',
    strap: '8–11 April 2027',
    ticker: '⛳ 🏌️ ',
    footer: 'Tournament runs 8–11 April 2027 · Sweetsteak is not affiliated with the Masters Tournament.',
    rules: [
      { title: 'Pick 6 golfers', text: 'Everyone gets the same budget. Favourites cost more, and friends can pick the same golfer.' },
      { title: 'Score under par', text: 'Points follow each golfer’s score to par, plus bonuses.' },
      { title: 'Best 4 count', text: 'Your best 4 of 6 scores count each round.' },
      { title: 'Make the cut', text: 'A golfer who misses the cut costs you points in each weekend round.' },
    ],
    tips: [
      { title: 'Share your code', text: 'send the 6-character game code to your friends so they can join.' },
      { title: 'Picks open soon', text: 'everyone will choose 6 golfers before the first tee time.' },
      { title: 'Reclaim admin anywhere', text: 'on a different device, open More and enter your PIN under Admin access.' },
    ],
  },
  {
    id: 'wc2026',
    name: 'World Cup 2026',
    sport: 'football',
    start: '2026-06-11',
    end: '2026-07-19',
    dates: '11 June – 19 July 2026',
    closed: true,
  },
];

const DAY = 24 * 60 * 60 * 1000;

export function isPast(event, now = Date.now()) {
  return now >= Date.parse(event.end) + DAY;
}

export function getEvent(id) {
  return EVENTS.find(e => e.id === id) || null;
}

export function listEvents(now = Date.now()) {
  return EVENTS.map(e => ({ ...e, closed: !!e.closed, status: e.closed || isPast(e, now) ? 'past' : 'current' }));
}
