/* NutriRise Admin — Firebase Auth + Firestore management. */
import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, collection, getDocs, addDoc, doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const ADMIN_EMAILS = ['smartstoredigitalshopfly@gmail.com'];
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
const auth = getAuth(app), db = getFirestore(app), provider = new GoogleAuthProvider();
window.riseFirebase = { app, auth, db, googleProvider: provider };
const $ = id => document.getElementById(id);
const root = document.createElement('section');
root.id = 'riseAdminRoot'; root.hidden = true;
root.innerHTML = `<style>
#riseAdminRoot{color:var(--text,#26372b)}#riseAdminRoot .adminHead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}#riseAdminRoot .adminGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:14px 0}#riseAdminRoot button,#riseAdminRoot input,#riseAdminRoot select,#riseAdminRoot textarea{font:inherit}#riseAdminRoot button{min-height:42px;border:1px solid var(--border,#dce8df);border-radius:11px;padding:9px 12px;background:var(--card,#fff);color:inherit}#riseAdminRoot button.active,#riseAdminRoot .primary{background:#167b46;color:#fff;border-color:#167b46}#riseAdminRoot .adminPanel{padding:14px;border:1px solid var(--border,#dce8df);border-radius:16px;background:var(--card,#fff)}#riseAdminRoot .adminForm{display:grid;gap:9px}#riseAdminRoot input,#riseAdminRoot textarea,#riseAdminRoot select{width:100%;box-sizing:border-box;padding:11px;border:1px solid var(--border,#dce8df);border-radius:10px;background:var(--bg,#fff);color:inherit}#riseAdminRoot .adminItems{display:grid;gap:8px;margin-top:12px}#riseAdminRoot .adminItem{padding:11px;border:1px solid var(--border,#dce8df);border-radius:11px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}#riseAdminRoot .adminItem small{display:block;opacity:.7;overflow-wrap:anywhere}#riseAdminRoot .adminActions{display:flex;gap:6px;flex-wrap:wrap}#riseAdminRoot .adminStatus{min-height:20px;font-size:12px;color:var(--muted,#65766a)}@media(max-width:480px){#riseAdminRoot .adminGrid{grid-template-columns:1fr}}
</style>
<div id="nrAdminGate" class="adminPanel">
  <small>NUTRIRISE · PRIVATE</small>
  <h1>Admin sign in</h1>
  <p id="nrAdminGateMessage" role="status">This private area is restricted to the authorised administrator.</p>
  <button id="nrAdminLogin" class="primary" type="button">Sign in with Google</button>
</div>
<div id="nrAdminWorkspace" hidden>
  <div class="adminHead"><div><small>NUTRIRISE · PRIVATE</small><h1>Admin Management</h1><p id="nrAdminIdentity"></p></div><button id="nrAdminLogout" type="button">Logout</button></div>
  <div class="adminGrid"><button data-admin-tab="overview" class="active" type="button">Overview</button><button data-admin-tab="affiliatelinks" type="button">Affiliate Links</button><button data-admin-tab="sponsoredads" type="button">Sponsored Ads</button><button data-admin-tab="appcontent" type="button">App Content</button><button data-admin-tab="dietplans" type="button">Diet Plans</button><button data-admin-tab="users" type="button">Users</button></div>
  <div class="adminPanel"><div id="nrAdminPanel"></div><p class="adminStatus" id="nrAdminStatus" role="status"></p></div>
</div>`;
document.body.appendChild(root);
const mainLoginBtn = $('riseLoginBtn');
const isAdmin = user =>
  !!user &&
  ADMIN_EMAILS.includes(String(user.email || '').trim().toLowerCase()) &&
  user.emailVerified === true;
const onAdminRoute = () => location.hash.toLowerCase() === '#admin';
function routeUI(user) {
  const routeActive = onAdminRoute();
  if (mainLoginBtn) {
    mainLoginBtn.hidden = routeActive;
    mainLoginBtn.setAttribute('aria-hidden', String(routeActive));
  }
  const authorised = isAdmin(user);
  root.hidden = !routeActive;
  $('nrAdminGate').hidden = !routeActive || authorised;
  $('nrAdminWorkspace').hidden = !routeActive || !authorised;

  const message = $('nrAdminGateMessage');
  const login = $('nrAdminLogin');
  if (message && routeActive && user && !authorised) {
    message.textContent = 'This account is not authorised or its email is not verified. Your normal account has not been signed out.';
  } else if (message && routeActive && !user) {
    message.textContent = 'Sign in using the authorised, email-verified Google account.';
  }
  if (login) login.disabled = !!(user && authorised);
}
let currentTab='overview';
const status = message => { const el=$('nrAdminStatus'); if(el) el.textContent=message||''; };
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={affiliatelinks:'Affiliate Links',sponsoredads:'Sponsored Ads',appcontent:'App Content',dietplans:'Diet Plans'};
async function rows(name){const snap=await getDocs(collection(db,name));return snap.docs.map(d=>({id:d.id,...d.data()}));}
function renderOverview(){ $('nrAdminPanel').innerHTML='<h2>Dashboard</h2><p>Manage affiliate products, sponsored ads, app content, diet plans and user access from this private panel.</p><p>Use the tabs above to manage records. Firestore security rules must be published before production use.</p>'; }
async function renderCollection(name){
  status('Loading '+labels[name]+'…'); const list=await rows(name); const panel=$('nrAdminPanel');
  panel.innerHTML=`<h2>${labels[name]}</h2><form class="adminForm" id="nrAdminRecordForm"><input name="title" placeholder="Product / item title" maxlength="120" required><input name="hindiName" placeholder="Hindi name (optional)" maxlength="120"><input name="category" placeholder="Category" maxlength="80"><input name="price" placeholder="Price (optional)" maxlength="40"><input name="url" placeholder="Affiliate / destination URL (https://…)" type="url"><input name="imageUrl" placeholder="Image URL (optional)" type="url"><textarea name="description" placeholder="Description" rows="2" maxlength="500"></textarea><label><input name="active" type="checkbox" checked style="width:auto"> Active</label><button class="primary" type="submit">Add record</button></form><div class="adminItems">${list.map(x=>`<div class="adminItem"><div><b>${esc(x.title||x.name||'(Untitled)')}</b><small>${esc(x.category||'')} · ${esc(x.url||x.link||'')}</small></div><div class="adminActions"><button data-edit="${esc(x.id)}">Edit</button><button data-toggle="${esc(x.id)}">${x.active===false?'Activate':'Deactivate'}</button><button data-delete="${esc(x.id)}">Delete</button></div></div>`).join('')||'<p>No records yet.</p>'}</div>`;
  $('nrAdminRecordForm').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const url=String(f.get('url')||'').trim();if(url&&!/^https:\/\//i.test(url)){status('Only HTTPS links are allowed.');return;}await addDoc(collection(db,name),{title:String(f.get('title')).trim(),name:String(f.get('title')).trim(),category:String(f.get('category')||'').trim(),price:String(f.get('price')||'').trim(),hindiName:String(f.get('hindiName')||'').trim(),url,link:url,imageUrl:String(f.get('imageUrl')||'').trim(),description:String(f.get('description')||'').trim(),active:f.get('active')==='on',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});await renderCollection(name);status('Record added.');});
  panel.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',async()=>{if(confirm('Delete this record?')){await deleteDoc(doc(db,name,b.dataset.delete));await renderCollection(name);status('Record deleted.');}}));
  panel.querySelectorAll('[data-toggle]').forEach(b=>b.addEventListener('click',async()=>{const item=list.find(x=>x.id===b.dataset.toggle);await updateDoc(doc(db,name,item.id),{active:item.active===false,updatedAt:serverTimestamp()});await renderCollection(name);status('Status updated.');}));
  panel.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',async()=>{const item=list.find(x=>x.id===b.dataset.edit);const title=prompt('Title',item.title||item.name||'');if(title===null)return;const url=prompt('HTTPS URL',item.url||item.link||'');if(url===null)return;if(url&&!/^https:\/\//i.test(url)){status('Only HTTPS links are allowed.');return;}await updateDoc(doc(db,name,item.id),{title:title.trim(),name:title.trim(),url,link:url,updatedAt:serverTimestamp()});await renderCollection(name);status('Record updated.');}));
  status(`${list.length} record(s).`);
}
async function renderUsers(){const list=await rows('users');$('nrAdminPanel').innerHTML=`<h2>User Management</h2><p>Users collection records. Blocking is enforced only when your app's Firestore rules and backend check the <code>blocked</code> field.</p><div class="adminItems">${list.map(u=>`<div class="adminItem"><div><b>${esc(u.email||u.displayName||u.id)}</b><small>${esc(u.id)}</small></div><button data-user="${esc(u.id)}" data-blocked="${u.blocked===true}">${u.blocked===true?'Unblock':'Block'} · User</button><button data-premium-user="${esc(u.id)}" data-premium="${u.premiumActive===true}">${u.premiumActive===true?'Remove Premium':'Grant Premium'}</button></div>`).join('')||'<p>No user records found in users collection. User records must be created by your app before they appear here.</p>'}</div>`;$('nrAdminPanel').querySelectorAll('[data-user]').forEach(b=>b.addEventListener('click',async()=>{await setDoc(doc(db,'users',b.dataset.user),{blocked:b.dataset.blocked!=='true',updatedAt:serverTimestamp()},{merge:true});await renderUsers();status('User block status updated.');}));$('nrAdminPanel').querySelectorAll('[data-premium-user]').forEach(b=>b.addEventListener('click',async()=>{await setDoc(doc(db,'users',b.dataset.premiumUser),{premiumActive:b.dataset.premium!=='true',updatedAt:serverTimestamp()},{merge:true});await renderUsers();status('Premium access flag updated.');}));status(`${list.length} user record(s).`);}
async function selectTab(tab){currentTab=tab;root.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===tab));try{if(tab==='overview')renderOverview();else if(tab==='users')await renderUsers();else await renderCollection(tab);}catch(e){console.error('Admin panel:',e);status('Could not load this section. Check Firestore rules and connection.');}}
root.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>selectTab(b.dataset.adminTab)));
$('nrAdminLogout').addEventListener('click', async () => {
  try { await signOut(auth); routeUI(null); }
  catch (error) { console.error('Admin logout:', error); status('Logout failed. Please retry.'); }
});

$('nrAdminLogin').addEventListener('click', async event => {
  const button = event.currentTarget;
  const message = $('nrAdminGateMessage');
  if (auth.currentUser) {
    if (isAdmin(auth.currentUser)) {
      routeUI(auth.currentUser);
      return;
    }
    if (message) message.textContent = 'A different account is currently signed in. Log out using the normal Login button, then return here.';
    return;
  }
  button.disabled = true;
  if (message) message.textContent = 'Opening Google sign-in…';
  try {
    const result = await signInWithPopup(auth, provider);
    if (!isAdmin(result.user)) {
      await signOut(auth);
      if (message) message.textContent = 'Access denied. Use the authorised admin email and make sure its email is verified.';
      return;
    }
    routeUI(result.user);
    $('nrAdminIdentity').textContent = result.user.email || 'Authorised administrator';
    await selectTab(currentTab);
  } catch (error) {
    console.error('Admin login failed:', error);
    if (message) message.textContent = error?.code === 'auth/popup-closed-by-user'
      ? 'Sign-in was cancelled. Tap the button to try again.'
      : `Admin login failed: ${error?.message || 'Please retry.'}`;
  } finally {
    button.disabled = false;
  }
});

onAuthStateChanged(auth, async user => {
  window.riseIsLoggedIn = !!user;
  routeUI(user);
  if (user && isAdmin(user) && onAdminRoute()) {
    $('nrAdminIdentity').textContent = user.email || 'Authorised administrator';
    await selectTab(currentTab);
  }
});
window.addEventListener('hashchange', () => routeUI(auth.currentUser));
window.riseGetAffiliateProducts=async()=>{try{return (await rows('affiliatelinks')).filter(x=>x.active!==false).map(x=>({name:x.name||x.title||'',hindiName:x.hindiName||x.name||x.title||'',price:x.price||'',link:x.link||x.url||'',imageUrl:x.imageUrl||''}));}catch(e){console.warn('Affiliate links unavailable:',e);return null;}};
window.riseGetAffiliateProducts().then(items=>{if(Array.isArray(items)&&typeof window.loadStore==='function')window.loadStore();});
