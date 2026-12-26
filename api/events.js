import { listEvents } from '../lib/events.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 's-maxage=300');
  return res.json({ events: listEvents() });
}
