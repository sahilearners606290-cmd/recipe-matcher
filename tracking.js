/* NutriRise privacy-conscious first-party analytics. No names, emails or food inputs are collected. */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getFirestore, collection, addDoc, doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const firebaseConfig = {
  apiKey: 'AIzaSyDAgbbboTcB5v8ouFmYMcqoQwPbssNIFXM',
  authDomain: 'rise-recipe-matcher.firebaseapp.com',
  projectId: 'rise-recipe-matcher',
  storageBucket: 'rise-recipe-matcher.firebasestorage.app',
  messagingSenderId: '30804125537',
  appId: '1:30804125537:web:fe594919a52d86e48c4720',
  measurementId: 'G-FC1N25H82J'
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const db = getFirestore(app);
const dateKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};
const safeId = value => String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
let visitorId = '';
try {
  visitorId = localStorage.getItem('rise_analytics_visitor_v1') || '';
  if (!visitorId) {
    visitorId = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2)}`).replace(/-/g, '');
    localStorage.setItem('rise_analytics_visitor_v1', visitorId);
  }
} catch (_) {
  visitorId = `session_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

async function track(type, detail = {}) {
  try {
    const allowed = new Set(['page_view', 'section_view', 'affiliate_click', 'sponsored_ad_click']);
    if (!allowed.has(type)) return;
    await addDoc(collection(db, 'analyticsEvents'), {
      type,
      date: dateKey(),
      section: safeId(detail.section || ''),
      target: safeId(detail.target || ''),
      createdAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('NutriRise analytics event was not saved:', error?.code || error?.message || error);
  }
}

async function registerDailyVisitor() {
  const date = dateKey();
  const key = `rise_analytics_visit_${date}`;
  try {
    if (localStorage.getItem(key) === '1') return;
    const visitorDocId = `${date}_${visitorId}`;
    await setDoc(doc(db, 'analyticsVisitors', visitorDocId), { date, createdAt: serverTimestamp() });
    localStorage.setItem(key, '1');
  } catch (error) {
    // Existing daily document is expected on repeat visits; no personal identity is stored.
    try { localStorage.setItem(key, '1'); } catch (_) {}
    if (error?.code !== 'permission-denied') console.warn('NutriRise visitor count was not saved:', error?.code || error?.message || error);
  }
}

window.riseTrackEvent = track;
registerDailyVisitor();
track('page_view', { section: location.hash || 'home' });

document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (link) {
    const href = link.getAttribute('href') || '';
    if (link.closest('#affiliateProducts') || link.hasAttribute('data-affiliate')) {
      track('affiliate_click', { section: 'affiliate', target: link.dataset.productId || new URL(href, location.href).hostname });
    } else if (link.closest('#sponsoredAds') || link.hasAttribute('data-sponsored-ad')) {
      track('sponsored_ad_click', { section: 'sponsored', target: link.dataset.adId || new URL(href, location.href).hostname });
    }
  }
  const nav = event.target.closest('[id$="Nav"]');
  if (nav) track('section_view', { section: nav.id.replace(/Nav$/, '') });
}, true);
