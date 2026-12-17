// Cloudflare Worker
//  - Publik : GET/POST /api/greetings  (ucapan, tanpa data pengirim)
//  - Admin  : /api/admin/*             (login, daftar ucapan lengkap dengan IP, hapus)
// Binding KV : GREETINGS
// Secret     : ADMIN_PASSWORD   (password login admin, minimal 16 karakter)
// Variable   : ALLOWED_ORIGIN   (alamat frontend, contoh https://domainmu.com, tanpa / di akhir)

const SESSION_TTL = 8 * 60 * 60;   // sesi admin 8 jam
const LOGIN_MAX = 5;                // percobaan login gagal per IP
const LOGIN_WINDOW = 15 * 60;       // jendela blokir, detik
const enc = new TextEncoder();

const H = { 'content-type': 'application/json;charset=utf-8', 'cache-control': 'no-store' };
const J = (d, s = 200, extra = {}) => new Response(JSON.stringify(d), { status: s, headers: { ...H, ...extra } });
const PUBLIC_CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,OPTIONS',
  'access-control-allow-headers': 'content-type',
};

const adminCors = (req, env) => {
  const o = req.headers.get('origin') || '';
  const allow = (env.ALLOWED_ORIGIN || '').replace(/\/$/, '');
  return o && allow && o === allow
    ? { 'access-control-allow-origin': o, 'access-control-allow-methods': 'GET,POST,DELETE,OPTIONS', 'access-control-allow-headers': 'content-type,authorization', vary: 'origin' }
    : {};
};
const bearer = req => (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
const clean = (v, n) => String(v || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const sha = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const same = (a, b) => {                       // perbandingan waktu konstan
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
};
const clientIp = req => req.headers.get('cf-connecting-ip') || 'x';

async function isAdmin(req, env) {
  const t = bearer(req);
  return !!t && !!(await env.GREETINGS.get('s:' + (await sha(t))));
}

// Semua ucapan, terbaru dulu. Key sudah diurutkan terbalik per waktu, jadi cukup satu urutan list.
async function listAll(env, prefix) {
  const out = [];
  let cursor;
  do {
    const l = await env.GREETINGS.list({ prefix, cursor, limit: 1000 });
    out.push(...l.keys);
    cursor = l.list_complete ? undefined : l.cursor;
  } while (cursor);
  return out;
}

async function publicGreetings(req, env) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: PUBLIC_CORS });
  if (req.method === 'GET') {
    const l = await env.GREETINGS.list({ prefix: 'g:', limit: 60 });
    // hanya field publik yang dikirim: IP, user agent, dan lokasi tidak ikut
    return J({ items: l.keys.map(k => ({ id: k.name, name: k.metadata.name, text: k.metadata.text, t: k.metadata.t, c: k.metadata.c })) }, 200, PUBLIC_CORS);
  }
  if (req.method === 'POST') {
    let b;
    try { b = await req.json(); } catch { return J({ error: 'Data tidak valid' }, 400, PUBLIC_CORS); }
    const name = clean(b.name, 24), text = clean(b.text, 140);
    if (!name || !text) return J({ error: 'Nama dan ucapan wajib diisi' }, 400, PUBLIC_CORS);

    const ip = clientIp(req);
    const rk = 'rl:' + ip;
    if (await env.GREETINGS.get(rk)) return J({ error: 'Tunggu sebentar sebelum kirim lagi ya' }, 429, PUBLIC_CORS);
    await env.GREETINGS.put(rk, '1', { expirationTtl: 60 });

    const t = Date.now();
    const id = `g:${String(9999999999999 - t).padStart(13, '0')}:${crypto.randomUUID().slice(0, 6)}`;
    const c = Number.isInteger(b.c) && b.c >= 0 && b.c < 8 ? b.c : null;
    const meta = {
      name, text, t, c,
      ip,
      ua: clean(req.headers.get('user-agent'), 160),
      country: req.cf?.country || '',
      city: req.cf?.city || '',
    };
    await env.GREETINGS.put(id, '1', { metadata: meta });
    return J({ item: { id, name, text, t, c } }, 201, PUBLIC_CORS);
  }
  return J({ error: 'Method tidak didukung' }, 405, PUBLIC_CORS);
}

async function admin(req, env, p) {
  const cors = adminCors(req, env);
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
  if (!env.GREETINGS) return J({ error: 'KV GREETINGS belum dihubungkan' }, 500, cors);
  const R = (d, s = 200) => J(d, s, cors);

  if (p === '/api/admin/login' && req.method === 'POST') {
    const lk = 'lf:' + clientIp(req);
    const tries = Number(await env.GREETINGS.get(lk)) || 0;
    if (tries >= LOGIN_MAX) return R({ error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' }, 429);
    if (!env.ADMIN_PASSWORD) return R({ error: 'ADMIN_PASSWORD belum diset di Worker' }, 500);

    let b;
    try { b = await req.json(); } catch { return R({ error: 'Data tidak valid' }, 400); }
    const ok = same(await sha(String(b.password || '')), await sha(env.ADMIN_PASSWORD));
    if (!ok) {
      await env.GREETINGS.put(lk, String(tries + 1), { expirationTtl: LOGIN_WINDOW });
      return R({ error: 'Password salah' }, 401);
    }
    await env.GREETINGS.delete(lk);
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    await env.GREETINGS.put('s:' + (await sha(token)), '1', { expirationTtl: SESSION_TTL });
    return R({ ok: true, token });
  }

  if (p === '/api/admin/logout' && req.method === 'POST') {
    const t = bearer(req);
    if (t) await env.GREETINGS.delete('s:' + (await sha(t)));
    return R({ ok: true });
  }

  if (!(await isAdmin(req, env))) return R({ error: 'Belum login' }, 401);

  if (p === '/api/admin/me' && req.method === 'GET') return R({ ok: true });

  if (p === '/api/admin/greetings' && req.method === 'GET') {
    const keys = await listAll(env, 'g:');
    const items = keys.map(k => ({
      id: k.name,
      name: k.metadata?.name || '',
      text: k.metadata?.text || '',
      t: k.metadata?.t || 0,
      c: k.metadata?.c ?? null,
      ip: k.metadata?.ip || '',
      ua: k.metadata?.ua || '',
      country: k.metadata?.country || '',
      city: k.metadata?.city || '',
    }));
    return R({ items });
  }

  if (p.startsWith('/api/admin/greetings/') && req.method === 'DELETE') {
    const id = decodeURIComponent(p.slice('/api/admin/greetings/'.length));
    if (!id.startsWith('g:')) return R({ error: 'ID tidak valid' }, 400);
    await env.GREETINGS.delete(id);
    return R({ ok: true });
  }

  return R({ error: 'Tidak ditemukan' }, 404);
}

export default {
  async fetch(req, env) {
    const p = new URL(req.url).pathname;
    if (p === '/api/greetings') return publicGreetings(req, env);
    if (p.startsWith('/api/admin/')) return admin(req, env, p);
    return J({ error: 'Tidak ditemukan' }, 404, PUBLIC_CORS);
  },
};
