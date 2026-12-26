import { neon } from '@neondatabase/serverless';
import { verifyAppleToken } from '../lib/apple-auth.js';

export default async function handler(req, res) {
  // POST ?g=CODE — did this Apple ID create this game? Answers yes or no only, so the
  // stored ID never leaves the server. This only restores the admin screens. It isn't
  // proof of identity, so anything that changes a game must still ask for the PIN.
  if (req.method === 'POST') {
    const code = req.query.g;
    const { apple_id } = req.body || {};
    if (!code || !apple_id) return res.status(400).json({ error: 'Missing code or apple_id' });

    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      SELECT 1 FROM sweepstake_groups
      WHERE group_code = ${String(code)} AND admin_apple_id = ${String(apple_id)}
    `;
    return res.json({ is_admin: rows.length > 0 });
  }

  // DELETE — unlink an Apple ID from every game it created. The ID comes from a token
  // signed by Apple, never from the request itself.
  if (req.method === 'DELETE') {
    const { identity_token } = req.body || {};
    if (!identity_token) return res.status(401).json({ error: 'Missing identity_token' });

    let appleId;
    try {
      appleId = await verifyAppleToken(identity_token);
    } catch (err) {
      console.error('[account]', err);
      return res.status(502).json({ error: 'Could not check with Apple, try again' });
    }
    if (!appleId) return res.status(401).json({ error: 'Invalid identity_token' });

    const sql = neon(process.env.DATABASE_URL);
    await sql`
      UPDATE sweepstake_groups
      SET admin_apple_id = NULL
      WHERE admin_apple_id = ${appleId}
    `;
    return res.json({ ok: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
