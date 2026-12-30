const admin = require('firebase-admin');

const LIMITS = Object.freeze({
  recipes: 4,
  ingredientScan: 2,
  nutrition: 3,
  freshness: 3,
  mealSuggestions: 3,
  assistant: 5
});

function getAdmin() {
  if (admin.apps.length) return admin;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (!raw) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured');
  }

  let serviceAccount;

  try {
    serviceAccount = JSON.parse(raw);
  } catch (_) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON'
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });

  return admin;
}

function indiaDateKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  })
    .format(new Date())
    .replace(/-/g, '');
}

async function enforceDailyQuota(req, res, feature) {
  const limit = LIMITS[feature];

  if (!limit) {
    res.status(500).json({
      error: 'Unknown API quota feature.'
    });
    return false;
  }

  const authHeader = String(
    req.headers.authorization || ''
  );

  const match = authHeader.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    res.status(401).json({
      error: 'Please sign in to use NutriRise AI features.',
      code: 'AUTH_REQUIRED'
    });
    return false;
  }

  try {
    const firebase = getAdmin();

    const decoded = await firebase
      .auth()
      .verifyIdToken(match[1]);

    if (!decoded.uid) {
      throw new Error('Invalid user token');
    }

    const db = firebase.firestore();
    const date = indiaDateKey();

    const ref = db
      .collection('dailyApiUsage')
      .doc(`${decoded.uid}_${date}`);

    const result = await db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const data = snap.exists ? snap.data() : {};

      const used = Number(data[feature] || 0);

      if (used >= limit) {
        return {
          allowed: false,
          used
        };
      }

      tx.set(
        ref,
        {
          uid: decoded.uid,
          date,
          [feature]: used + 1,
          updatedAt:
            firebase.firestore.FieldValue.serverTimestamp()
        },
        { merge: true }
      );

      return {
        allowed: true,
        used: used + 1
      };
    });

    res.setHeader(
      'X-NutriRise-Quota-Limit',
      String(limit)
    );

    res.setHeader(
      'X-NutriRise-Quota-Remaining',
      String(Math.max(0, limit - result.used))
    );

    res.setHeader(
      'X-NutriRise-Quota-Feature',
      feature
    );

    if (!result.allowed) {
      res.status(429).json({
        error:
          `Daily free limit reached (${limit}/${limit}). ` +
          'Try again after midnight (IST).',

       code: 'DAILY_LIMIT_REACHED',
        feature,
        limit,
        used: result.used,
        resetsAt: '00:00 Asia/Kolkata'
      });

      return false;
    }

    return true;

  } catch (error) {
    console.error(
      'NutriRise quota verification failed:',
      error.message
    );

    res.status(503).json({
      error:
        'Secure usage limits are not configured yet. ' +
        'Please try again later.',

      code: 'QUOTA_SERVICE_UNAVAILABLE'
    });

    return false;
  }
}

module.exports = {
  enforceDailyQuota,
  LIMITS
};
