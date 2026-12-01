/**
 * Server-side Cloudflare Turnstile check. Fails closed: a missing token, a
 * missing secret, or an unreachable siteverify all count as not verified.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  secret: string | undefined,
  ip?: string,
): Promise<boolean> {
  if (!token || !secret) return false;

  const body = new FormData();
  body.append('secret', secret);
  body.append('response', token);
  if (ip) body.append('remoteip', ip);

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}
