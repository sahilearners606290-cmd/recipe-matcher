// NutriRise exercise video storage proxy.
// SUPABASE_SERVICE_ROLE_KEY is used only on the server; never expose it to browser code.
const FIREBASE_API_KEY = 'AIzaSyDAgbbboTcB5v8ouFmYMcqoQwPbssNIFXM';
const ADMIN_EMAIL = 'smartstoredigitalshopfly@gmail.com';
const BUCKET = 'nutririse-exercises';

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Method not allowed.' });
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return send(res, 500, { error: 'Supabase server environment variables are missing.' });

  try {
    const authHeader = req.headers.authorization || '';
    const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!idToken) return send(res, 401, { error: 'Admin sign-in required.' });

    // Verify Firebase ID token with Firebase Identity Toolkit.
    const verifyResponse = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken })
    });
    const verified = await verifyResponse.json();
    const user = verified.users && verified.users[0];
    if (!verifyResponse.ok || !user || String(user.email || '').toLowerCase() !== ADMIN_EMAIL || user.emailVerified !== true) {
      return send(res, 403, { error: 'Only the verified NutriRise administrator can manage exercise videos.' });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const action = String(body.action || '');
    const path = String(body.path || '');
    if (!/^exerciseVideos\/[A-Za-z0-9._/-]{1,180}\.mp4$/i.test(path) || path.includes('..')) {
      return send(res, 400, { error: 'Invalid exercise video path.' });
    }

    const base = supabaseUrl.replace(/\/+$/, '');
    const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' };

    if (action === 'sign-upload') {
      const signResponse = await fetch(`${base}/storage/v1/object/upload/sign/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`, {
        method: 'POST',
        headers: { ...headers, 'x-upsert': 'false' },
        body: JSON.stringify({})
      });
      const signed = await signResponse.json().catch(() => ({}));
      if (!signResponse.ok || !signed.signedURL) {
        return send(res, signResponse.status || 502, { error: signed.message || signed.error || 'Could not create a Supabase upload URL.' });
      }
      const publicUrl = `${base}/storage/v1/object/public/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;
      return send(res, 200, { signedUrl: signed.signedURL, supabaseUrl: base, publicUrl, path });
    }

    if (action === 'delete') {
      const deleteResponse = await fetch(`${base}/storage/v1/object/${BUCKET}`, {
        method: 'DELETE',
        headers,
        body: JSON.stringify({ prefixes: [path] })
      });
      if (!deleteResponse.ok) {
        const detail = await deleteResponse.json().catch(() => ({}));
        return send(res, deleteResponse.status, { error: detail.message || 'Could not delete the Supabase video.' });
      }
      return send(res, 200, { ok: true });
    }

    return send(res, 400, { error: 'Unknown action.' });
  } catch (error) {
    console.error('Exercise storage API error:', error);
    return send(res, 500, { error: 'Exercise storage request failed.' });
  }
};
