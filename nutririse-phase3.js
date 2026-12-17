/* NutriRise Phase 3 — Global readiness
   Adds global cuisine shortcuts, dietary/allergen preferences, unit preference,
   ingredient aliases, and consistent English/Hindi labels without replacing core app logic.
*/
(() => {
  'use strict';
  if (window.__nutriRisePhase3Loaded) return;
  window.__nutriRisePhase3Loaded = true;
  const $ = (id) => document.getElementById(id);
  const hi = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';
  const tr = (en, hindi) => hi() ? hindi : en;
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (_) { return fallback; } };
  const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} };

  const cuisines = [
    ['India','🇮🇳','Indian'], ['Italy','🇮🇹','Italian'], ['Japan','🇯🇵','Japanese'],
    ['Mexico','🇲🇽','Mexican'], ['Thailand','🇹🇭','Thai'], ['South Korea','🇰🇷','Korean'],
    ['China','🇨🇳','Chinese'], ['France','🇫🇷','French'], ['Greece','🇬🇷','Greek'],
    ['Turkey','🇹🇷','Turkish'], ['Ethiopia','🇪🇹','Ethiopian'], ['Lebanon','🇱🇧','Middle Eastern']
  ];
  const diets = ['Vegetarian','Vegan','Eggetarian','Gluten-Free','Dairy-Free','Nut-Free','Keto','Jain/Satvik'];
  const allergens = ['Peanuts','Tree nuts','Milk','Egg','Wheat/Gluten','Soy','Fish','Shellfish','Sesame'];
  const aliases = {
    'cilantro':'coriander','coriander leaves':'cilantro','bell pepper':'capsicum','capsicum':'bell pepper',
    'chickpeas':'chole','garbanzo beans':'chickpeas','aubergine':'eggplant','courgette':'zucchini',
    'spring onion':'scallion','scallion':'spring onion','rocket':'arugula','coriander seed':'dhania seeds'
  };
  const prefs = read('nutririse_global_preferences', {diet:[], allergens:[], units:'metric'});
  if (!Array.isArray(prefs.diet)) prefs.diet = [];
  if (!Array.isArray(prefs.allergens)) prefs.allergens = [];
  if (!['metric','us'].includes(prefs.units)) prefs.units = 'metric';

  const style = document.createElement('style');
  style.textContent = `
  #nrGlobalPanel{margin:14px 0 18px;padding:15px;border:1px solid var(--border,#dce8df);border-radius:17px;background:var(--card,#fff);color:var(--text,#26372b)}
  #nrGlobalPanel h3{font-size:15px;margin:0 0 9px}#nrGlobalPanel p{font-size:12px;line-height:1.5;margin:5px 0 10px;color:var(--muted,#718078)}
  .nrP3Chips{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0 13px}.nrP3Chip{border:1px solid var(--border,#dce8df);border-radius:999px;padding:8px 11px;background:var(--soft,#f6faf7);color:var(--text,#26372b);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
  .nrP3Chip[aria-pressed=true]{background:#168b50;color:white;border-color:#168b50}.nrP3Grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}.nrP3Field label{display:block;font-size:12px;font-weight:700;margin-bottom:5px}.nrP3Field select{width:100%;min-width:0;padding:10px;border:1px solid var(--border,#dce8df);border-radius:10px;background:var(--bg,#fff);color:var(--text,#26372b);font:inherit}
  #nrP3Prefs{margin-top:10px;padding-top:10px;border-top:1px solid var(--border,#dce8df)}#nrP3Status{min-height:17px}
  body.dark #nrGlobalPanel{background:#17251d;color:#e7f2e9;border-color:#34513c}body.dark .nrP3Chip{background:#203b29;color:#e3f4e7;border-color:#42664c}body.dark .nrP3Chip[aria-pressed=true]{background:#168b50;color:white}body.dark .nrP3Field select{background:#101713;color:#fff;border-color:#506456}
  @media(max-width:420px){.nrP3Grid{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  function createPanel() {
    const world = $('worldPage');
    const search = $('worldSearch');
    if (!world || !search || $('nrGlobalPanel')) return;
    const panel = document.createElement('section');
    panel.id = 'nrGlobalPanel';
    panel.innerHTML = `
      <h3>🌎 ${tr('Explore global food','दुनिया भर के व्यंजन खोजें')}</h3>
      <p>${tr('Choose a country or cuisine to narrow the World Dishes list.','World Dishes में देश या व्यंजन शैली चुनें।')}</p>
      <div class="nrP3Chips" id="nrP3CuisineChips"></div>
      <div class="nrP3Grid">
        <div class="nrP3Field"><label for="nrP3Diet">${tr('Diet preference','डाइट प्राथमिकता')}</label><select id="nrP3Diet"><option value="">${tr('All diets','सभी डाइट')}</option>${diets.map(x=>`<option>${x}</option>`).join('')}</select></div>
        <div class="nrP3Field"><label for="nrP3Allergen">${tr('Avoid allergen','एलर्जन से बचें')}</label><select id="nrP3Allergen"><option value="">${tr('No selection','कोई चयन नहीं')}</option>${allergens.map(x=>`<option>${x}</option>`).join('')}</select></div>
        <div class="nrP3Field"><label for="nrP3Units">${tr('Measurement units','माप की इकाइयाँ')}</label><select id="nrP3Units"><option value="metric">${tr('Metric (g, ml, °C)','मेट्रिक (g, ml, °C)')}</option><option value="us">${tr('US (oz, cups, °F)','US (oz, cups, °F)')}</option></select></div>
        <div class="nrP3Field"><label for="nrP3Alias">${tr('Ingredient name helper','सामग्री के नाम')}</label><input id="nrP3Alias" type="search" placeholder="${tr('e.g. cilantro','जैसे धनिया पत्ती')}" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--border,#dce8df);border-radius:10px;background:var(--bg,#fff);color:var(--text,#26372b);font:inherit"></div>
      </div>
      <div id="nrP3Prefs"></div><p id="nrP3Status" role="status" aria-live="polite"></p>`;
    search.insertAdjacentElement('afterend', panel);
    const chips = $('nrP3CuisineChips');
    cuisines.forEach(([country, flag, cuisine]) => {
      const b = document.createElement('button'); b.type='button'; b.className='nrP3Chip'; b.textContent=`${flag} ${country}`; b.setAttribute('aria-pressed','false');
      b.addEventListener('click', () => {
        search.value = country;
        search.dispatchEvent(new Event('input',{bubbles:true}));
        chips.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
        $('nrP3Status').textContent = tr(`Showing ${country} dishes where available.`,`जहाँ उपलब्ध हों, ${country} के व्यंजन दिखाए जा रहे हैं।`);
      });
      chips.appendChild(b);
    });
    $('nrP3Diet').value = prefs.diet[0] || '';
    $('nrP3Allergen').value = prefs.allergens[0] || '';
    $('nrP3Units').value = prefs.units;
    $('nrP3Diet').addEventListener('change', e => { prefs.diet = e.target.value ? [e.target.value] : []; save('nutririse_global_preferences',prefs); renderPrefs(); });
    $('nrP3Allergen').addEventListener('change', e => { prefs.allergens = e.target.value ? [e.target.value] : []; save('nutririse_global_preferences',prefs); renderPrefs(); });
    $('nrP3Units').addEventListener('change', e => { prefs.units=e.target.value; save('nutririse_global_preferences',prefs); document.dispatchEvent(new CustomEvent('nutririse-units-change',{detail:{units:prefs.units}})); $('nrP3Status').textContent=tr('Unit preference saved. Recipe quantities will use this preference where supported.','इकाई प्राथमिकता सेव हो गई। जहाँ सुविधा उपलब्ध है, रेसिपी में इसका उपयोग होगा।'); });
    $('nrP3Alias').addEventListener('input', e => {
      const term=e.target.value.trim().toLowerCase(); const match=aliases[term];
      $('nrP3Status').textContent = term ? (match ? tr(`Also known as: ${match}`,`इसे ${match} भी कहते हैं`) : tr('No common alternate name found.','कोई सामान्य दूसरा नाम नहीं मिला।')) : '';
    });
    renderPrefs();
  }
  function renderPrefs(){
    const el=$('nrP3Prefs'); if(!el)return;
    const d=prefs.diet[0], a=prefs.allergens[0];
    el.innerHTML=`<p>${tr('Saved preferences','सेव की गई प्राथमिकताएँ')}: <b>${d||tr('No diet selected','डाइट नहीं चुनी')}</b> · ${tr('Avoid','बचें')}: <b>${a||tr('No allergen selected','एलर्जन नहीं चुना')}</b></p><p>${tr('These preferences are saved on this device. Always check ingredient labels and recipe details; filters cannot guarantee allergen safety.','ये प्राथमिकताएँ इसी डिवाइस पर सेव होती हैं। हमेशा सामग्री और रेसिपी की जानकारी जाँचें; फ़िल्टर एलर्जन से पूरी सुरक्षा की गारंटी नहीं देते।')}</p>`;
  }
  function translatePanel(){
    const panel=$('nrGlobalPanel'); if(!panel)return;
    const search=$('worldSearch'); const value=search?.value||'';
    panel.remove(); createPanel(); if(search) search.value=value;
  }
  window.NutriRiseGlobal = {
    getPreferences:()=>({...prefs,diet:[...prefs.diet],allergens:[...prefs.allergens]}),
    getUnitSystem:()=>prefs.units,
    normalizeIngredient:(name)=>{const n=String(name||'').trim();return aliases[n.toLowerCase()]||n;},
    convert: (value, from, to) => {
      const n=Number(value); if(!Number.isFinite(n)) return null;
      const rates={'g:oz':1/28.3495,'oz:g':28.3495,'ml:cup':1/236.588,'cup:ml':236.588,'c: f':x=>x*9/5+32,'f: c':x=>(x-32)*5/9};
      const fn=rates[`${String(from).toLowerCase()}:${String(to).toLowerCase()}`];
      return typeof fn==='function'?fn(n):(fn? n*fn : (String(from).toLowerCase()===String(to).toLowerCase()?n:null));
    }
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',createPanel,{once:true}); else createPanel();
  document.addEventListener('rise-language-change',translatePanel);
  window.addEventListener('pageshow',createPanel);
})();
