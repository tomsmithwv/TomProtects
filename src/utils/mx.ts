/**
 * Does this email domain accept mail? Looked up over DNS-over-HTTPS, since the
 * Workers runtime has no `dns` module.
 *
 *   ok     at least one usable MX record
 *   none   domain doesn't exist, has no MX, or publishes a null MX (RFC 7505)
 *   error  the lookup itself failed. Callers should fail open on this so a
 *          DoH hiccup never blocks a real subscriber.
 */
export type MxResult = 'ok' | 'none' | 'error';

export async function checkMx(domain: string): Promise<MxResult> {
  try {
    const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`;
    const res = await fetch(url, { headers: { accept: 'application/dns-json' } });
    if (!res.ok) return 'error';

    const data = (await res.json()) as {
      Status: number;
      Answer?: { type: number; data: string }[];
    };

    if (data.Status === 3) return 'none'; // NXDOMAIN
    if (data.Status !== 0) return 'error';

    const mx = (data.Answer ?? []).filter((a) => a.type === 15);
    const usable = mx.filter((r) => r.data.trim() !== '0 .');
    return usable.length > 0 ? 'ok' : 'none';
  } catch {
    return 'error';
  }
}
