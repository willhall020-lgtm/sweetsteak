import { timingSafeEqual } from 'node:crypto';

// Guards every endpoint that can send push notifications.
// Fails closed: if NOTIFY_SECRET isn't set, nobody can call them.
// Returns true if the request may continue; otherwise it has already been answered.
export function requireNotifySecret(req, res) {
  const secret = process.env.NOTIFY_SECRET;
  if (!secret) {
    res.status(503).json({ error: 'NOTIFY_SECRET not set' });
    return false;
  }
  const given = Buffer.from(String(req.headers['x-notify-secret'] ?? ''));
  const expected = Buffer.from(secret);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    res.status(401).json({ error: 'Unauthorized' });
    return false;
  }
  return true;
}
