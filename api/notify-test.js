import { neon } from '@neondatabase/serverless';
import { sendPush } from '../lib/apns.js';
import { requireNotifySecret } from '../lib/notify-auth.js';

export default async function handler(req, res) {
  if (!requireNotifySecret(req, res)) return;

  // Only ever messages one game, so a test can't reach everyone.
  const code = req.query.g;
  if (!code) return res.status(400).json({ error: 'Missing group code (?g=)' });

  try {
    // Env var health check
    const env = {
      APNS_BUNDLE_ID: process.env.APNS_BUNDLE_ID || null,
      APNS_TEAM_ID:   process.env.APNS_TEAM_ID   || null,
      APNS_KEY_ID:    process.env.APNS_KEY_ID     || null,
      APNS_PRODUCTION: process.env.APNS_PRODUCTION || 'false',
      APNS_PRIVATE_KEY: process.env.APNS_PRIVATE_KEY
        ? `set (${process.env.APNS_PRIVATE_KEY.length} chars, starts: ${process.env.APNS_PRIVATE_KEY.slice(0, 27)})`
        : null,
    };

    const sql = neon(process.env.DATABASE_URL);

    const tokens = await sql`
      SELECT pt.token, pt.group_code, pt.player_name, sg.group_name, pt.updated_at
      FROM push_tokens pt
      LEFT JOIN sweepstake_groups sg ON sg.group_code = pt.group_code
      WHERE pt.group_code = ${code}
      ORDER BY pt.updated_at DESC
      LIMIT 30
    `;

    if (!tokens.length) return res.json({ sent: 0, message: 'No tokens registered' });

    const diagnostics = tokens.map(t => ({
      group: t.group_name || t.group_code,
      group_code: t.group_code,
      player: t.player_name,
      token_tail: t.token.slice(-8),
      updated_at: t.updated_at,
    }));

    // Send test push to each token
    const results = await Promise.allSettled(
      tokens.map(t => sendPush(t.token, {
        title: `🔔 Test — ${t.group_name || t.group_code}`,
        body: `Hi ${t.player_name || 'there'} — Sweetsteak push is working!`,
      }))
    );

    const details = results.map((r, i) => ({
      ...diagnostics[i],
      push: r.status === 'fulfilled' ? r.value : { error: r.reason?.message },
    }));

    const sent = results.filter(r => r.status === 'fulfilled' && r.value?.ok !== false).length;
    return res.json({ env, sent, total: tokens.length, details });
  } catch (err) {
    return res.status(500).json({ error: err.message, stack: err.stack });
  }
}
