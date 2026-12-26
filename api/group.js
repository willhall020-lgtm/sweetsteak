import { neon } from '@neondatabase/serverless';
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { createPostHogClient } from '../lib/posthog.js';
import { getEvent, isPast } from '../lib/events.js';

const scryptAsync = promisify(scrypt);

async function hashPin(pin) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(String(pin), salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

async function verifyPin(pin, stored) {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return stored === String(pin); // legacy plain-text PIN
  const hashBuf = Buffer.from(hash, 'hex');
  const inputHash = await scryptAsync(String(pin), salt, 64);
  return timingSafeEqual(hashBuf, inputHash);
}

function generateCode() {
  // omit confusable chars: 0/O, 1/l/I
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}

// Several columns (names, plan, idx, completed, entry_price, player_count) are only used by
// old World Cup rows. They stay because those rows are kept. Rows from before events
// existed count as World Cup games, which is why event_id has that default.
async function getDb() {
  const sql = neon(process.env.DATABASE_URL);
  await sql`
    CREATE TABLE IF NOT EXISTS sweepstake_groups (
      group_code      TEXT PRIMARY KEY,
      group_name      TEXT NOT NULL DEFAULT 'Sweepstake',
      entry_price     TEXT NOT NULL DEFAULT '£5',
      player_count    INT  NOT NULL DEFAULT 14,
      admin_pin       TEXT NOT NULL,
      admin_apple_id  TEXT,
      completed       BOOLEAN NOT NULL DEFAULT FALSE,
      names           JSONB NOT NULL DEFAULT '[]'::jsonb,
      plan            JSONB NOT NULL DEFAULT '[]'::jsonb,
      idx             INT  NOT NULL DEFAULT 0,
      event_id        TEXT NOT NULL DEFAULT 'wc2026',
      updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE sweepstake_groups ADD COLUMN IF NOT EXISTS player_count INT NOT NULL DEFAULT 14`;
  await sql`ALTER TABLE sweepstake_groups ADD COLUMN IF NOT EXISTS admin_apple_id TEXT`;
  await sql`ALTER TABLE sweepstake_groups ADD COLUMN IF NOT EXISTS event_id TEXT NOT NULL DEFAULT 'wc2026'`;
  return sql;
}

export default async function handler(req, res) {
  const posthog = createPostHogClient();

  try {
    if (req.method === 'GET') {
      // ?g=CODE looks up a game. Adding &pin= checks the admin PIN instead.
      const { g: code, pin } = req.query;
      if (!code) return res.status(400).json({ error: 'Missing code' });
      const sql = await getDb();
      const [game] = await sql`
        SELECT group_name, event_id, admin_pin FROM sweepstake_groups WHERE group_code = ${code}
      `;
      if (!game) return res.status(404).json({ error: 'Game not found' });
      const closed = !!getEvent(game.event_id)?.closed;

      if (pin === undefined) {
        posthog.capture({
          distinctId: code,
          event: 'game viewed',
          properties: { group_code: code, event_id: game.event_id, closed },
        });
        return res.json({ group_name: game.group_name, event_id: game.event_id, closed });
      }

      if (closed) return res.status(410).json({ error: 'This game has finished' });
      if (!await verifyPin(pin, game.admin_pin)) return res.status(403).json({ error: 'Incorrect PIN' });
      posthog.capture({ distinctId: code, event: 'group verified', properties: { group_code: code } });
      return res.json({ ok: true });
    }

    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    const { group_name, admin_pin, apple_id, event_id } = req.body || {};
    const event = getEvent(event_id);
    if (!event) return res.status(400).json({ error: 'Unknown event' });
    if (event.closed || isPast(event)) return res.status(400).json({ error: `${event.name} has finished` });
    if (!admin_pin || String(admin_pin).length < 4) {
      return res.status(400).json({ error: 'PIN must be at least 4 characters' });
    }

    const sql = await getDb();

    let code;
    for (let i = 0; i < 10; i++) {
      const candidate = generateCode();
      const existing = await sql`SELECT 1 FROM sweepstake_groups WHERE group_code = ${candidate}`;
      if (!existing.length) { code = candidate; break; }
    }
    if (!code) return res.status(500).json({ error: 'Could not generate unique code, try again' });

    const hashedPin = await hashPin(admin_pin);
    const adminAppleId = apple_id ? String(apple_id) : null;
    const name = group_name || 'Sweetsteak';

    await sql`
      INSERT INTO sweepstake_groups (group_code, group_name, entry_price, admin_pin, admin_apple_id, event_id)
      VALUES (${code}, ${name}, '', ${hashedPin}, ${adminAppleId}, ${event.id})
    `;

    posthog.capture({
      distinctId: code,
      event: 'group created',
      properties: { group_code: code, group_name: name, event_id: event.id },
    });

    return res.json({ code });
  } catch (err) {
    posthog.captureException(err);
    throw err;
  } finally {
    await posthog.shutdown();
  }
}
