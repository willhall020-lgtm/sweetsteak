import { createPublicKey, verify } from 'node:crypto';

// Must match PRODUCT_BUNDLE_IDENTIFIER in the iOS project.
const AUDIENCE = 'uk.co.sweetsteak.app';
const ISSUER = 'https://appleid.apple.com';
const KEYS_URL = 'https://appleid.apple.com/auth/keys';

const decode = part => JSON.parse(Buffer.from(part, 'base64url').toString('utf8'));

// Checks a Sign in with Apple identity token and returns the Apple ID it proves,
// or null if the token is malformed, forged, expired or for another app.
// Throws only if Apple's public keys can't be fetched.
export async function verifyAppleToken(token) {
  let header, claims, signed, signature;
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    header = decode(parts[0]);
    claims = decode(parts[1]);
    signed = Buffer.from(`${parts[0]}.${parts[1]}`);
    signature = Buffer.from(parts[2], 'base64url');
  } catch {
    return null;
  }
  if (header?.alg !== 'RS256' || !header.kid) return null;
  if (claims?.iss !== ISSUER || claims.aud !== AUDIENCE) return null;
  if (typeof claims.exp !== 'number' || claims.exp * 1000 <= Date.now()) return null;
  if (!claims.sub) return null;

  const r = await fetch(KEYS_URL);
  if (!r.ok) throw new Error(`Apple keys request failed: ${r.status}`);
  const { keys } = await r.json();
  const jwk = keys.find(k => k.kid === header.kid);
  if (!jwk) return null;

  const key = createPublicKey({ key: jwk, format: 'jwk' });
  return verify('RSA-SHA256', signed, key, signature) ? String(claims.sub) : null;
}
