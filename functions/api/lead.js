// POST /api/lead: save an email in D1, then let the download go ahead.
const DMG = '/download/Reap-1.2.dmg';

export async function onRequestPost({ request, env }) {
  const isJson = (request.headers.get('content-type') || '').includes('application/json');
  // Without JavaScript the form posts here directly, so answer with the file.
  const done = (status, body) => isJson
    ? Response.json(body, { status })
    : new Response(null, { status: 303, headers: { location: DMG } });

  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: 'origin' }, { status: 403 });

  let data;
  try {
    data = isJson ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    return Response.json({ error: 'body' }, { status: 400 });
  }
  if (data?.company) return done(200, { ok: true }); // Hidden field: only bots fill it in.

  const email = String(data?.email ?? '').trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return done(400, { error: 'email' });

  try {
    await env.DB.prepare('INSERT INTO leads (email, source) VALUES (?, ?) ON CONFLICT (email) DO NOTHING')
      .bind(email, String(data.source ?? '').slice(0, 100)).run();
  } catch (err) {
    console.error('lead not saved', err);
    return done(500, { error: 'save' });
  }
  return done(200, { ok: true });
}
