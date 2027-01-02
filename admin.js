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
#riseAdminRoot{color:var(--text,#26372b);width:calc(100% - 24px);max-width:1040px;box-sizing:border-box;margin:20px auto 110px;padding:clamp(10px,2.5vw,24px);display:block}#riseAdminRoot *{box-sizing:border-box}#riseAdminRoot .adminHead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}#riseAdminRoot .adminGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:9px;margin:18px 0}#riseAdminRoot button,#riseAdminRoot input,#riseAdminRoot select,#riseAdminRoot textarea{font:inherit}#riseAdminRoot button{min-height:42px;border:1px solid var(--border,#dce8df);border-radius:11px;padding:9px 12px;background:var(--card,#fff);color:inherit}#riseAdminRoot button.active,#riseAdminRoot .primary{background:#167b46;color:#fff;border-color:#167b46}#riseAdminRoot .adminPanel{padding:14px;border:1px solid var(--border,#dce8df);border-radius:16px;background:var(--card,#fff)}#riseAdminRoot .adminForm{display:grid;gap:9px}#riseAdminRoot input,#riseAdminRoot textarea,#riseAdminRoot select{width:100%;box-sizing:border-box;padding:11px;border:1px solid var(--border,#dce8df);border-radius:10px;background:var(--bg,#fff);color:inherit}#riseAdminRoot .adminItems{display:grid;gap:8px;margin-top:12px}#riseAdminRoot .adminItem{padding:11px;border:1px solid var(--border,#dce8df);border-radius:11px;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}#riseAdminRoot .adminItem small{display:block;opacity:.7;overflow-wrap:anywhere}#riseAdminRoot .adminActions{display:flex;gap:6px;flex-wrap:wrap}#riseAdminRoot .adminStatus{min-height:20px;font-size:12px;color:var(--muted,#65766a)}@media(max-width:480px){#riseAdminRoot{width:calc(100% - 20px);margin:12px auto 100px;padding:10px}#riseAdminRoot .adminGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#riseAdminRoot .adminGrid button{padding:9px 6px;font-size:13px}#riseAdminRoot .adminPanel{padding:12px}#riseAdminRoot .nrDashTop h2{font-size:25px}}

#riseAdminRoot .nrDashTop,#riseAdminRoot .nrCardHead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
#riseAdminRoot .nrDashTop h2{font-size:28px;margin:5px 0}#riseAdminRoot .nrEyebrow{letter-spacing:1.5px;color:#16804d;font-weight:800}#riseAdminRoot .nrMuted,#riseAdminRoot .nrCardHead p{color:var(--muted,#68776d);margin:4px 0;font-size:13px}
#riseAdminRoot .nrKpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:15px 0}#riseAdminRoot .nrKpi{padding:14px;border:1px solid var(--border,#dce8df);border-radius:15px;background:linear-gradient(145deg,#f2fbf5,#fff);min-width:0}#riseAdminRoot .nrKpi span,#riseAdminRoot .nrKpi small{display:block;color:#63766a;font-size:12px}#riseAdminRoot .nrKpi b{display:block;font-size:25px;margin:8px 0;color:#126d40;overflow-wrap:anywhere}
#riseAdminRoot .nrDashGrid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(220px,1fr);gap:12px}#riseAdminRoot .nrSavedEarnings{margin-top:18px;padding-top:14px;border-top:1px solid var(--border,#dce8df)}#riseAdminRoot .nrSavedEarnings h3{margin:0 0 5px}#riseAdminRoot .nrSavedEarnings .adminItem{width:100%;min-width:0}#riseAdminRoot .nrMetricForm{min-width:0}#riseAdminRoot .nrDashCard{padding:16px;border:1px solid var(--border,#dce8df);border-radius:16px;background:var(--card,#fff);margin:12px 0}#riseAdminRoot .nrDashCard h3{margin:0;font-size:17px}#riseAdminRoot .nrLiveTag{font-size:10px;letter-spacing:1px;color:#167b46;background:#e7f7ed;border-radius:20px;padding:5px 9px}
#riseAdminRoot .nrBars{height:175px;display:flex;align-items:end;justify-content:space-around;gap:10px;padding:12px 4px 0}#riseAdminRoot .nrBarCol{height:100%;flex:1;display:flex;flex-direction:column;align-items:center;justify-content:end;gap:5px;min-width:0}#riseAdminRoot .nrBarCol b{font-size:11px;color:#496454}#riseAdminRoot .nrBarTrack{height:125px;width:min(30px,70%);display:flex;align-items:end;background:#edf5ef;border-radius:8px 8px 3px 3px;overflow:hidden}#riseAdminRoot .nrBarTrack i{display:block;width:100%;background:linear-gradient(#4bd68a,#167b46);border-radius:8px 8px 0 0}#riseAdminRoot .nrBarCol small{font-size:10px;color:var(--muted,#68776d)}#riseAdminRoot .nrChartLegend{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:12px;font-size:12px;color:var(--muted,#68776d)}#riseAdminRoot .nrChartLegend i{display:inline-block;width:8px;height:8px;background:#16804d;border-radius:50%;margin-right:5px}
#riseAdminRoot .nrEmptyChart{height:175px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:var(--muted,#68776d);text-align:center}#riseAdminRoot .nrEmptyChart span{font-size:28px}#riseAdminRoot .nrQuickStats>div>div{display:flex;justify-content:space-between;gap:8px;padding:11px 0;border-bottom:1px solid var(--border,#edf0ed);font-size:13px}#riseAdminRoot .nrQuickStats>div>div:last-child{border:0}#riseAdminRoot .nrQuickStats b{color:#167b46}
#riseAdminRoot .nrMetricForm{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:9px;align-items:end;margin-top:14px}#riseAdminRoot .nrMetricForm label{font-size:12px;color:var(--muted,#68776d)}#riseAdminRoot .nrMetricForm input{margin-top:5px;font-size:14px;padding:10px}#riseAdminRoot .nrDashNote{font-size:12px;line-height:1.5;color:var(--muted,#68776d);background:#f7faf7;padding:10px;border-radius:10px;margin-top:12px}#riseAdminRoot .nrDashLinks{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}#riseAdminRoot .nrDashLinks button{font-size:12px}
@media(max-width:700px){#riseAdminRoot .nrKpis{grid-template-columns:repeat(2,minmax(0,1fr))}#riseAdminRoot .nrDashGrid{grid-template-columns:1fr}#riseAdminRoot .nrMetricForm{grid-template-columns:repeat(2,minmax(0,1fr))}#riseAdminRoot .nrMetricForm button{grid-column:1/-1}}
</style>
<div id="nrAdminGate" class="adminPanel">
  <small>NUTRIRISE · PRIVATE</small>
  <h1>Admin sign in</h1>
  <p id="nrAdminGateMessage" role="status">This private area is restricted to the authorised administrator.</p>
  <button id="nrAdminLogin" class="primary" type="button">Sign in with Google</button>
</div>
<div id="nrAdminWorkspace" hidden>
  <div class="adminHead"><div><small>NUTRIRISE · PRIVATE</small><h1>Admin Management</h1><p id="nrAdminIdentity"></p></div><button id="nrAdminLogout" type="button">Logout</button></div>
  <div class="adminGrid"><button data-admin-tab="overview" class="active" type="button">Overview</button><button data-admin-tab="affiliatelinks" type="button">Affiliate Links</button><button data-admin-tab="sponsoredads" type="button">Sponsored Ads</button><button data-admin-tab="appcontent" type="button">App Content</button><button data-admin-tab="dietplans" type="button">Diet Plans</button><button data-admin-tab="exercises" type="button">Exercise Library</button><button data-admin-tab="users" type="button">Users</button></div>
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
const labels={affiliatelinks:'Affiliate Links',sponsoredads:'Sponsored Ads',appcontent:'App Content',dietplans:'Diet Plans',exercises:'Exercise Library'};
async function rows(name){const snap=await getDocs(collection(db,name));return snap.docs.map(d=>({id:d.id,...d.data()}));}
async function renderOverview(){
  const panel=$('nrAdminPanel');
  panel.innerHTML=`<div class="nrDashTop"><div><small class="nrEyebrow">NUTRIRISE ANALYTICS</small><h2>Overview</h2><p class="nrMuted">Your app performance at a glance.</p></div><button id="nrRefreshDash" type="button">↻ Refresh</button></div>
  <div class="nrKpis" id="nrKpis"><div class="nrKpi"><span>Today's visitors</span><b>—</b><small>Loading…</small></div><div class="nrKpi"><span>Today's reach</span><b>—</b><small>Page views</small></div><div class="nrKpi"><span>Affiliate clicks</span><b>—</b><small>Today's tracked clicks</small></div><div class="nrKpi"><span>Total earnings</span><b>₹—</b><small>Recorded earnings</small></div></div>
  <div class="nrDashGrid"><section class="nrDashCard"><div class="nrCardHead"><div><h3>Performance</h3><p>Last 7 recorded days</p></div><span class="nrLiveTag">DAILY</span></div><div id="nrPerfChart" class="nrChart"><p class="nrMuted">Loading analytics…</p></div></section>
  <section class="nrDashCard nrQuickStats"><h3>App overview</h3><div id="nrAppStats">Loading…</div></section></div>
  <section class="nrDashCard nrEntryCard"><div class="nrCardHead"><div><h3>Record verified earnings</h3><p>Automatic traffic and click counts are shown above. Enter only confirmed earnings here.</p></div></div>
  <form id="nrMetricForm" class="nrMetricForm"><label>Date<input name="date" type="date" required></label><label>Verified earnings (₹)<input name="earnings" type="number" min="0" step="0.01" value="0" required></label><button class="primary" type="submit">Save / update earnings</button></form><div class="nrSavedEarnings"><h3>Saved earnings records</h3><p class="nrMuted">Purane saved amount ko edit karne ke liye date ke saamne Edit dabayein.</p><div id="nrEarningsRecords" class="adminItems"><p class="nrMuted">Loading saved records…</p></div></div><p class="nrDashNote">Note: Visitors, page views and affiliate clicks are collected automatically without storing names, emails or recipe inputs. Earnings are manual: enter only amounts confirmed in affiliate / sponsor reports. Counts may be affected by browser storage settings or blocked network requests.</p></section>
  <div class="nrDashLinks"><button data-admin-tab="affiliatelinks">Manage Affiliate Links →</button><button data-admin-tab="sponsoredads">Manage Sponsored Ads →</button><button data-admin-tab="appcontent">Manage App Content →</button><button data-admin-tab="dietplans">Manage Diet Plans →</button><button data-admin-tab="exercises">Manage Exercise Videos →</button><button data-admin-tab="users">Manage Users →</button></div>`;
  const now=new Date();const localDate=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  panel.querySelector('[name="date"]').value=localDate;
  $('nrRefreshDash').addEventListener('click',()=>selectTab('overview'));
  try{
    const [metrics,events,visitors,affiliates,ads,content,plans,users]=await Promise.all([rows('dailyanalytics'),rows('analyticsEvents'),rows('analyticsVisitors'),rows('affiliatelinks'),rows('sponsoredads'),rows('appcontent'),rows('dietplans'),rows('users')]);
    const sorted=metrics.slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
    const todayRow=sorted.find(x=>x.date===localDate)||{};
    const todayEvents=events.filter(x=>x.date===localDate);
    const todayVisitors=visitors.filter(x=>x.date===localDate).length;
    const todayViews=todayEvents.filter(x=>x.type==='page_view').length;
    const todayAffiliateClicks=todayEvents.filter(x=>x.type==='affiliate_click').length;
    const todaySponsoredClicks=todayEvents.filter(x=>x.type==='sponsored_ad_click').length;
    const sum=key=>sorted.reduce((n,x)=>n+(Number(x[key])||0),0);
    const money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
    $('nrKpis').innerHTML=`<div class="nrKpi"><span>Today's visitors</span><b>${todayVisitors}</b><small>Unique daily browser IDs</small></div><div class="nrKpi"><span>Today's reach</span><b>${todayViews}</b><small>Automatic page-view events</small></div><div class="nrKpi"><span>Affiliate clicks</span><b>${todayAffiliateClicks}</b><small>Automatic tracked clicks</small></div><div class="nrKpi"><span>Total earnings</span><b>${money(sum('earnings'))}</b><small>Recorded total</small></div>`;
    const last7Dates=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);});
    const last7=last7Dates.map(date=>({date,visitors:visitors.filter(x=>x.date===date).length,pageViews:events.filter(x=>x.date===date&&x.type==='page_view').length,affiliateClicks:events.filter(x=>x.date===date&&x.type==='affiliate_click').length}));
    const max=Math.max(1,...last7.map(x=>x.visitors));
    $('nrPerfChart').innerHTML=`<div class="nrBars">${last7.map(x=>`<div class="nrBarCol"><b>${x.visitors}</b><div class="nrBarTrack"><i style="height:${Math.max(3,(x.visitors/max)*100)}%"></i></div><small>${esc(String(x.date).slice(5))}</small></div>`).join('')}</div><div class="nrChartLegend"><span><i></i> Unique visitors</span><span>7-day page views: <b>${last7.reduce((n,x)=>n+x.pageViews,0)}</b></span></div>`;
    $('nrAppStats').innerHTML=`<div><div><span>Affiliate products</span><b>${affiliates.length}</b></div><div><span>Affiliate clicks today</span><b>${todayAffiliateClicks}</b></div><div><span>Sponsored ad clicks today</span><b>${todaySponsoredClicks}</b></div><div><span>Active sponsored ads</span><b>${ads.filter(x=>x.active!==false).length}</b></div><div><span>App content records</span><b>${content.length}</b></div><div><span>Diet plans</span><b>${plans.length}</b></div><div><span>User records</span><b>${users.length}</b></div></div>`;
    status(`Dashboard updated: ${visitors.length} visitor record(s), ${events.length} event(s).`);
  }catch(e){console.error('Analytics overview:',e);$('nrKpis').innerHTML='<p class="nrDashNote">Could not load dashboard data. Check Firestore rules and connection.</p>';status('Could not load dashboard data. Check Firestore rules and connection.');}
  const metricForm=$('nrMetricForm'), dateField=metricForm.querySelector('[name="date"]'), earningsField=metricForm.querySelector('[name="earnings"]');
  const renderEarningsRecords=()=>{
    const host=$('nrEarningsRecords');
    const records=sorted.filter(x=>Number(x.earnings||0)!==0).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
    host.innerHTML=records.length?records.map(x=>`<div class="adminItem"><div><strong>${esc(x.date||'Undated')}</strong><small>${money(x.earnings)}</small></div><div class="adminActions"><button type="button" data-edit-earning="${esc(x.id||'')}">Edit</button><button type="button" data-delete-earning="${esc(x.id||'')}">Delete</button></div></div>`).join(''):'<p class="nrMuted">No saved earnings records yet.</p>';
  };
  renderEarningsRecords();
  dateField.addEventListener('change',async()=>{
    const chosen=String(dateField.value||''); if(!chosen)return;
    const record=sorted.find(x=>x.date===chosen);
    earningsField.value=record?String(Number(record.earnings)||0):'0';
    status(record?'Saved amount loaded. You can edit it now.':'No saved amount for this date. Enter a new amount.');
  });
  $('nrEarningsRecords').addEventListener('click',async e=>{
    const edit=e.target.closest('[data-edit-earning]'), del=e.target.closest('[data-delete-earning]');
    if(edit){const recordId=edit.getAttribute('data-edit-earning');const record=sorted.find(x=>x.id===recordId);if(!record)return;dateField.value=date;earningsField.value=String(Number(record.earnings)||0);metricForm.scrollIntoView({behavior:'smooth',block:'center'});status('Editing '+date+'. Change the amount and press Save / update earnings.');}
    if(del){const recordId=del.getAttribute('data-delete-earning');const record=sorted.find(x=>x.id===recordId);const date=record?.date||'this date';if(!recordId||!confirm('Delete saved earnings for '+date+'?'))return;try{await deleteDoc(doc(db,'dailyanalytics',recordId));status('Saved earnings record deleted.');await renderOverview();}catch(err){console.error(err);status('Could not delete this record. Check Firestore rules.');}}
  });
  metricForm.addEventListener('submit',async e=>{e.preventDefault();const date=String(dateField.value||'');const amount=Number(earningsField.value);if(!date||!Number.isFinite(amount)||amount<0){status('Enter a valid date and amount.');return;}const data={date,earnings:amount,updatedAt:serverTimestamp()};try{const existing=sorted.find(x=>x.date===date);await setDoc(doc(db,'dailyanalytics',existing?.id||date),data,{merge:true});status('Earnings saved / updated for '+date+'.');await renderOverview();}catch(err){console.error(err);status('Could not save metrics. Check Firestore rules.');}});
}
async function renderCollection(name){
  status('Loading '+labels[name]+'…'); const list=await rows(name); const panel=$('nrAdminPanel');
  panel.innerHTML=`<h2>${labels[name]}</h2><form class="adminForm" id="nrAdminRecordForm"><input name="title" placeholder="Product / item title" maxlength="120" required><input name="hindiName" placeholder="Hindi name (optional)" maxlength="120"><input name="category" placeholder="Category" maxlength="80"><input name="price" placeholder="Price (optional)" maxlength="40"><input name="url" placeholder="Affiliate / destination URL (https://…)" type="url"><input name="imageUrl" placeholder="Image URL (optional)" type="url"><textarea name="description" placeholder="Description" rows="2" maxlength="500"></textarea><label><input name="active" type="checkbox" checked style="width:auto"> Active</label><button class="primary" type="submit">Add record</button></form><div class="adminItems">${list.map(x=>`<div class="adminItem"><div><b>${esc(x.title||x.name||'(Untitled)')}</b><small>${esc(x.category||'')} · ${esc(x.url||x.link||'')}</small></div><div class="adminActions"><button data-edit="${esc(x.id)}">Edit</button><button data-toggle="${esc(x.id)}">${x.active===false?'Activate':'Deactivate'}</button><button data-delete="${esc(x.id)}">Delete</button></div></div>`).join('')||'<p>No records yet.</p>'}</div>`;
  $('nrAdminRecordForm').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.currentTarget);const url=String(f.get('url')||'').trim();if(url&&!/^https:\/\//i.test(url)){status('Only HTTPS links are allowed.');return;}await addDoc(collection(db,name),{title:String(f.get('title')).trim(),name:String(f.get('title')).trim(),category:String(f.get('category')||'').trim(),price:String(f.get('price')||'').trim(),hindiName:String(f.get('hindiName')||'').trim(),url,link:url,imageUrl:String(f.get('imageUrl')||'').trim(),description:String(f.get('description')||'').trim(),active:f.get('active')==='on',createdAt:serverTimestamp(),updatedAt:serverTimestamp()});await renderCollection(name);status('Record added.');});
  panel.querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',async()=>{if(confirm('Delete this record?')){await deleteDoc(doc(db,name,b.dataset.delete));await renderCollection(name);status('Record deleted.');}}));
  panel.querySelectorAll('[data-toggle]').forEach(b=>b.addEventListener('click',async()=>{const item=list.find(x=>x.id===b.dataset.toggle);await updateDoc(doc(db,name,item.id),{active:item.active===false,updatedAt:serverTimestamp()});await renderCollection(name);status('Status updated.');}));
  panel.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',async()=>{const item=list.find(x=>x.id===b.dataset.edit);const title=prompt('Title',item.title||item.name||'');if(title===null)return;const url=prompt('HTTPS URL',item.url||item.link||'');if(url===null)return;if(url&&!/^https:\/\//i.test(url)){status('Only HTTPS links are allowed.');return;}await updateDoc(doc(db,name,item.id),{title:title.trim(),name:title.trim(),url,link:url,updatedAt:serverTimestamp()});await renderCollection(name);status('Record updated.');}));
  status(`${list.length} record(s).`);
}
async function renderExercises(){
  status('Loading Exercise Library…');
  const list=await rows('exercises');
  const panel=$('nrAdminPanel');
  panel.innerHTML=`<h2>Exercise Library</h2>
    <p class="nrMuted">Add your own MP4 tutorials or curated YouTube videos. Only the authorised admin can publish or change entries.</p>
    <form class="adminForm" id="nrExerciseForm">
      <input type="hidden" name="id">
      <input name="title" placeholder="Exercise title (English)" maxlength="120" required>
      <input name="hindiTitle" placeholder="Exercise title (Hindi)" maxlength="120">
      <select name="category" required><option value="full-body">Full body</option><option value="upper-body">Upper body</option><option value="lower-body">Lower body</option><option value="core">Core</option><option value="back-posture">Back & posture</option><option value="mobility">Mobility & flexibility</option><option value="low-impact-cardio">Low-impact cardio</option><option value="warmup-cooldown">Warm-up & cool-down</option></select>
      <select name="level"><option value="beginner">Beginner-friendly</option><option value="all-levels">All levels</option></select>
      <input name="duration" placeholder="Duration e.g. 5 minutes" maxlength="40">
      <textarea name="description" placeholder="English instructions / what this video demonstrates" rows="3" maxlength="1200"></textarea>
      <textarea name="hindiDescription" placeholder="Hindi instructions" rows="3" maxlength="1200"></textarea>
      <select name="sourceType" id="nrExerciseSourceType"><option value="youtube">YouTube video</option><option value="upload">Upload MP4 video</option></select>
      <div id="nrExerciseYoutubeField"><input name="youtubeUrl" type="url" placeholder="YouTube video URL (https://…)" inputmode="url"></div>
      <div id="nrExerciseUploadField" hidden><label>MP4 video file (maximum 50 MB)<input name="videoFile" type="file" accept="video/mp4,.mp4"></label><small>Videos are stored in the NutriRise Supabase bucket. The server keeps the Supabase secret key private.</small></div>
      <label><input name="active" type="checkbox" checked style="width:auto"> Publish in app</label>
      <div class="adminActions"><button class="primary" type="submit">Save exercise</button><button type="button" id="nrExerciseReset">Clear form</button></div>
    </form>
    <div class="adminItems">${list.map(x=>`<div class="adminItem"><div><b>${esc(x.title||'Untitled exercise')}</b><small>${esc(x.category||'')} · ${esc(x.sourceType||'')} · ${x.active===false?'Hidden':'Published'}</small></div><div class="adminActions"><button data-exercise-edit="${esc(x.id)}">Edit</button><button data-exercise-toggle="${esc(x.id)}">${x.active===false?'Publish':'Hide'}</button><button data-exercise-delete="${esc(x.id)}">Delete</button></div></div>`).join('')||'<p>No exercises added yet.</p>'}</div>`;
  const form=$('nrExerciseForm');
  const sourceType=$('nrExerciseSourceType');
  const syncSource=()=>{$('nrExerciseYoutubeField').hidden=sourceType.value!=='youtube';$('nrExerciseUploadField').hidden=sourceType.value!=='upload';};
  sourceType.addEventListener('change',syncSource);syncSource();
  $('nrExerciseReset').addEventListener('click',()=>{form.reset();form.elements.id.value='';syncSource();status('Form cleared.');});
  form.addEventListener('submit',async e=>{
    e.preventDefault();const fd=new FormData(form);const id=String(fd.get('id')||'');const title=String(fd.get('title')||'').trim();const type=String(fd.get('sourceType')||'youtube');
    if(!title){status('Enter an exercise title.');return;}
    const previous=list.find(x=>x.id===id);let videoUrl=previous?.videoUrl||'';let storagePath=previous?.storagePath||'';
    try{
      status('Saving exercise…');
      if(type==='youtube'){
        const raw=String(fd.get('youtubeUrl')||'').trim();let parsed;try{parsed=new URL(raw);}catch(_){throw new Error('Enter a valid YouTube URL.');}
        const host=parsed.hostname.replace(/^www\./,'').toLowerCase();let videoId='';
        if(host==='youtu.be')videoId=parsed.pathname.split('/').filter(Boolean)[0]||'';
        else if(['youtube.com','m.youtube.com','youtube-nocookie.com'].includes(host))videoId=parsed.searchParams.get('v')||parsed.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1]||'';
        if(!/^[A-Za-z0-9_-]{11}$/.test(videoId))throw new Error('Use a valid YouTube video, Shorts or youtu.be link.');
        videoUrl=`https://www.youtube.com/watch?v=${videoId}`;storagePath='';
      } else {
        const file=fd.get('videoFile');
        if(file&&file.size){
          if(file.type!=='video/mp4'&&!/\.mp4$/i.test(file.name))throw new Error('Only MP4 files are accepted.');
          if(file.size>50*1024*1024)throw new Error('MP4 must be 50 MB or smaller.');
          const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');
          const path=`exerciseVideos/${Date.now()}_${safeName}`;
          const idToken=await auth.currentUser.getIdToken();
          const signed=await fetch('/api/exercise-storage',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${idToken}`},body:JSON.stringify({action:'sign-upload',path,fileName:safeName})});
          const signedData=await signed.json().catch(()=>({}));
          if(!signed.ok)throw new Error(signedData.error||'Could not prepare secure Supabase upload.');
          const uploadUrl=signedData.signedUrl.startsWith('http')?signedData.signedUrl:`${signedData.supabaseUrl}/storage/v1${signedData.signedUrl}`;
          const uploaded=await fetch(uploadUrl,{method:'PUT',headers:{'Content-Type':'video/mp4'},body:file});
          if(!uploaded.ok)throw new Error('Supabase upload failed ('+uploaded.status+'). Check bucket settings and try again.');
          videoUrl=signedData.publicUrl;storagePath=path;
          if(previous?.storagePath&&previous.storagePath!==path){
            try{await fetch('/api/exercise-storage',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${idToken}`},body:JSON.stringify({action:'delete',path:previous.storagePath})});}
            catch(err){console.warn('Old exercise video cleanup failed:',err);}
          }
        } else if(!videoUrl||previous?.sourceType!=='upload') throw new Error('Choose an MP4 file to upload.');
      }
      const record={title,hindiTitle:String(fd.get('hindiTitle')||'').trim(),category:String(fd.get('category')||'full-body'),level:String(fd.get('level')||'beginner'),duration:String(fd.get('duration')||'').trim(),description:String(fd.get('description')||'').trim(),hindiDescription:String(fd.get('hindiDescription')||'').trim(),sourceType:type,videoUrl,storagePath,active:fd.get('active')==='on',updatedAt:serverTimestamp()};
      if(id)await updateDoc(doc(db,'exercises',id),record);else await addDoc(collection(db,'exercises'),{...record,createdAt:serverTimestamp()});
      await renderExercises();status(id?'Exercise updated.':'Exercise added.');
    }catch(err){console.error('Exercise save failed:',err);status(err?.code==='storage/unauthorized'?'Upload blocked by Firebase Storage rules.':err?.code==='storage/unknown'?'Firebase Storage upload failed. Check Storage setup and billing.':(err.message||'Could not save exercise.'));}
  });
  panel.querySelectorAll('[data-exercise-edit]').forEach(b=>b.addEventListener('click',()=>{const x=list.find(v=>v.id===b.dataset.exerciseEdit);if(!x)return;form.elements.id.value=x.id;form.elements.title.value=x.title||'';form.elements.hindiTitle.value=x.hindiTitle||'';form.elements.category.value=x.category||'full-body';form.elements.level.value=x.level||'beginner';form.elements.duration.value=x.duration||'';form.elements.description.value=x.description||'';form.elements.hindiDescription.value=x.hindiDescription||'';form.elements.sourceType.value=x.sourceType||'youtube';form.elements.youtubeUrl.value=x.sourceType==='youtube'?x.videoUrl||'':'';form.elements.active.checked=x.active!==false;syncSource();status('Editing '+(x.title||'exercise')+'. Select a new MP4 to replace the current upload.');form.scrollIntoView({behavior:'smooth',block:'start'});}));
  panel.querySelectorAll('[data-exercise-toggle]').forEach(b=>b.addEventListener('click',async()=>{const x=list.find(v=>v.id===b.dataset.exerciseToggle);if(!x)return;await updateDoc(doc(db,'exercises',x.id),{active:x.active===false,updatedAt:serverTimestamp()});await renderExercises();status('Exercise visibility updated.');}));
  panel.querySelectorAll('[data-exercise-delete]').forEach(b=>b.addEventListener('click',async()=>{const x=list.find(v=>v.id===b.dataset.exerciseDelete);if(!x||!confirm(`Delete ${x.title||'this exercise'}?`))return;try{await deleteDoc(doc(db,'exercises',x.id));if(x.storagePath){try{const idToken=await auth.currentUser.getIdToken();const cleanup=await fetch('/api/exercise-storage',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${idToken}`},body:JSON.stringify({action:'delete',path:x.storagePath})});if(!cleanup.ok)console.warn('Supabase exercise file cleanup failed:',await cleanup.text());}catch(err){console.warn('Exercise file cleanup failed:',err);}}await renderExercises();status('Exercise deleted.');}catch(err){console.error(err);status('Could not delete exercise. Check Firebase rules.');}}));
  status(`${list.length} exercise record(s).`);
}
async function renderUsers(){const list=await rows('users');$('nrAdminPanel').innerHTML=`<h2>User Management</h2><p>Users collection records. Blocking is enforced only when your app's Firestore rules and backend check the <code>blocked</code> field.</p><div class="adminItems">${list.map(u=>`<div class="adminItem"><div><b>${esc(u.email||u.displayName||u.id)}</b><small>${esc(u.id)}</small></div><button data-user="${esc(u.id)}" data-blocked="${u.blocked===true}">${u.blocked===true?'Unblock':'Block'} · User</button><button data-premium-user="${esc(u.id)}" data-premium="${u.premiumActive===true}">${u.premiumActive===true?'Remove Premium':'Grant Premium'}</button></div>`).join('')||'<p>No user records found in users collection. User records must be created by your app before they appear here.</p>'}</div>`;$('nrAdminPanel').querySelectorAll('[data-user]').forEach(b=>b.addEventListener('click',async()=>{await setDoc(doc(db,'users',b.dataset.user),{blocked:b.dataset.blocked!=='true',updatedAt:serverTimestamp()},{merge:true});await renderUsers();status('User block status updated.');}));$('nrAdminPanel').querySelectorAll('[data-premium-user]').forEach(b=>b.addEventListener('click',async()=>{await setDoc(doc(db,'users',b.dataset.premiumUser),{premiumActive:b.dataset.premium!=='true',updatedAt:serverTimestamp()},{merge:true});await renderUsers();status('Premium access flag updated.');}));status(`${list.length} user record(s).`);}
async function selectTab(tab){currentTab=tab;root.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===tab));try{if(tab==='overview')await renderOverview();else if(tab==='users')await renderUsers();else if(tab==='exercises')await renderExercises();else await renderCollection(tab);}catch(e){console.error('Admin panel:',e);status('Could not load this section. Check Firestore rules and connection.');}}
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
