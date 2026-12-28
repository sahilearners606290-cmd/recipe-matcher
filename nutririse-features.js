/* NutriRise consolidated feature bundle. Existing Phase 1–4 and feature code retained in original order. */


/* ===== Included: nutririse-features.js ===== */
/* NutriRise product features: Smart Cooking Mode, Smart Grocery List and Community & Ratings.
   Local-first storage. Community entries are device-local until a shared backend is connected. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };
  const hi = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';
  const t = (en, hindi) => hi() ? hindi : en;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // Cooking Mode overlay
  const cookModal = document.createElement('section');
  cookModal.id = 'smartCookModal'; cookModal.className = 'featureModal'; cookModal.hidden = true;
  cookModal.innerHTML = `<div class="featureModalPanel" role="dialog" aria-modal="true" aria-labelledby="cookModeTitle"><header class="featureModalHead"><div><small>SMART COOKING MODE</small><h2 id="cookModeTitle">Let's cook</h2></div><button type="button" id="cookModeClose" aria-label="Close">×</button></header><div id="cookModeMeta" class="featureMeta"></div><div class="cookProgress"><span id="cookProgressFill"></span></div><p id="cookStepCount" class="featureMuted"></p><div id="cookCurrentStep" class="cookCurrentStep"></div><div class="featureActions"><button type="button" id="cookPrev">← Back</button><button type="button" id="cookNext">Next step →</button></div><button type="button" id="cookAddGroceries" class="featureSecondary">＋ Add ingredients to grocery list</button></div>`;
  document.body.appendChild(cookModal);
  let activeRecipe = null, activeStep = 0;
  function showCookStep() {
    if (!activeRecipe) return;
    const steps = Array.isArray(activeRecipe.steps) ? activeRecipe.steps : [];
    const total = Math.max(steps.length, 1);
    $('cookModeTitle').textContent = activeRecipe.name || t('Cooking mode','कुकिंग मोड');
    $('cookModeMeta').textContent = `${t('Servings','सर्विंग')}: ${activeRecipe.servings || 2} · ${t('Total time','कुल समय')}: ${Number.isFinite(Number(activeRecipe.totalTimeMinutes)) ? `${activeRecipe.totalTimeMinutes} min` : t('Not provided','उपलब्ध नहीं')}`;
    $('cookStepCount').textContent = t(`Step ${Math.min(activeStep + 1,total)} of ${total}`, `चरण ${Math.min(activeStep + 1,total)} / ${total}`);
    $('cookCurrentStep').textContent = steps[activeStep] || t('No step instructions were provided for this recipe.','इस रेसिपी के लिए निर्देश उपलब्ध नहीं हैं।');
    $('cookProgressFill').style.width = `${((activeStep + 1) / total) * 100}%`;
    $('cookPrev').disabled = activeStep <= 0;
    $('cookNext').textContent = activeStep >= total - 1 ? t('Finish ✓','पूरा ✓') : t('Next step →','अगला चरण →');
  }
  function startCooking(recipe) { activeRecipe = recipe; activeStep = 0; showCookStep(); cookModal.hidden = false; document.body.classList.add('featureModalOpen'); }
  function closeCooking() { cookModal.hidden = true; document.body.classList.remove('featureModalOpen'); }
  $('cookModeClose').addEventListener('click', closeCooking);
  cookModal.addEventListener('click', e => { if (e.target === cookModal) closeCooking(); });
  $('cookPrev').addEventListener('click', () => { activeStep = Math.max(0, activeStep - 1); showCookStep(); });
  $('cookNext').addEventListener('click', () => { const n = activeRecipe?.steps?.length || 1; if (activeStep >= n - 1) closeCooking(); else activeStep++; showCookStep(); });

  // Grocery list
  const groceryRoot = document.createElement('section');
  groceryRoot.id = 'smartGrocery'; groceryRoot.className = 'featureCard';
  groceryRoot.innerHTML = `<div class="featureSectionHead"><div><span>🛒</span><h2>${t('Smart Grocery List','स्मार्ट किराना सूची')}</h2><p>${t('Collect ingredients from recipes and tick them off while shopping.','रेसिपी की सामग्री जोड़ें और खरीदते समय टिक करें।')}</p></div></div><form id="groceryForm" class="groceryForm"><input id="groceryInput" maxlength="90" placeholder="${t('Add an item…','सामान जोड़ें…')}" aria-label="${t('Grocery item','किराना सामान')}"><button type="submit">＋ ${t('Add','जोड़ें')}</button></form><div id="groceryList" class="groceryList" aria-live="polite"></div><div class="featureActions"><button type="button" id="groceryClearDone">${t('Remove checked','टिक किए हटाएं')}</button><button type="button" id="groceryClearAll">${t('Clear list','सूची साफ़ करें')}</button></div><p id="groceryStatus" class="featureMuted" aria-live="polite"></p>`;
  const savedHub = document.querySelector('#savedHubPage .hubContent');
  if (savedHub) savedHub.appendChild(groceryRoot);
  let groceries = Array.isArray(read('nutririseGroceries', [])) ? read('nutririseGroceries', []) : [];
  function renderGroceries() {
    const list = $('groceryList'); if (!list) return;
    list.innerHTML = groceries.length ? groceries.map((item, i) => `<label class="groceryItem"><input type="checkbox" data-grocery-check="${i}" ${item.done ? 'checked' : ''}><span class="${item.done ? 'isDone' : ''}">${safe(item.name)}</span><button type="button" data-grocery-delete="${i}" aria-label="${t('Remove','हटाएं')}">×</button></label>`).join('') : `<p class="featureMuted">${t('Your list is empty. Add items or send recipe ingredients here.','आपकी सूची खाली है। सामान जोड़ें या रेसिपी की सामग्री यहां भेजें।')}</p>`;
    write('nutririseGroceries', groceries);
  }
  function addGroceries(items) {
    const known = new Set(groceries.map(x => String(x.name).toLowerCase()));
    (items || []).forEach(raw => { const name = String(raw || '').trim(); if (name && !known.has(name.toLowerCase())) { groceries.push({ name, done: false }); known.add(name.toLowerCase()); } });
    renderGroceries();
    $('groceryStatus').textContent = t('Ingredients added to your list.','सामग्री आपकी सूची में जोड़ दी गई है।');
  }
  $('groceryForm').addEventListener('submit', e => { e.preventDefault(); const value = $('groceryInput').value.trim(); if (!value) return; addGroceries([value]); $('groceryInput').value = ''; });
  $('groceryList').addEventListener('change', e => { const i = Number(e.target.dataset.groceryCheck); if (Number.isInteger(i) && groceries[i]) { groceries[i].done = e.target.checked; renderGroceries(); } });
  $('groceryList').addEventListener('click', e => { const i = Number(e.target.dataset.groceryDelete); if (Number.isInteger(i) && groceries[i]) { groceries.splice(i, 1); renderGroceries(); } });
  $('groceryClearDone').addEventListener('click', () => { groceries = groceries.filter(x => !x.done); renderGroceries(); });
  $('groceryClearAll').addEventListener('click', () => { groceries = []; renderGroceries(); });
  $('cookAddGroceries').addEventListener('click', () => addGroceries(activeRecipe?.ingredients || []));
  renderGroceries();

  // Community & ratings — transparent local prototype, not shared/public reviews.
  const community = document.createElement('section'); community.id = 'nutririseCommunity'; community.className = 'featureCard';
  community.innerHTML = `<div class="featureSectionHead"><div><span>💬</span><h2>${t('Community & Ratings','कम्युनिटी और रेटिंग')}</h2><p>${t('Rate recipes and keep personal notes on this device. Shared community publishing needs a connected backend.','रेसिपी को रेट करें और निजी नोट इसी डिवाइस पर सेव करें। सार्वजनिक कम्युनिटी के लिए सर्वर कनेक्शन चाहिए।')}</p></div><span class="localPill">${t('Device-only demo','केवल इस डिवाइस पर')}</span></div><label class="communityLabel" for="communityRecipe">${t('Recipe name','रेसिपी का नाम')}</label><input id="communityRecipe" maxlength="90" placeholder="${t('e.g. Vegetable Pulao','जैसे वेज पुलाव')}"><p class="communityLabel">${t('Your rating','आपकी रेटिंग')}</p><div class="ratingButtons" role="group" aria-label="Choose rating">${[1,2,3,4,5].map(n=>`<button type="button" data-rating="${n}" aria-label="${n} stars">☆</button>`).join('')}</div><textarea id="communityNote" maxlength="300" rows="3" placeholder="${t('What did you think? (optional)','आपको कैसी लगी? (वैकल्पिक)')}"></textarea><button type="button" id="communitySubmit" class="featurePrimary">${t('Save my rating','मेरी रेटिंग सेव करें')}</button><p id="communityStatus" class="featureMuted" aria-live="polite"></p><div id="communityEntries"></div>`;
  const exploreHub = document.querySelector('#exploreHubPage .hubContent');
  if (exploreHub) exploreHub.appendChild(community);
  let chosenRating = 0;
  let ratings = Array.isArray(read('nutririseLocalRatings', [])) ? read('nutririseLocalRatings', []) : [];
  function paintRatings() {
    document.querySelectorAll('[data-rating]').forEach(btn => { const n = Number(btn.dataset.rating); btn.textContent = n <= chosenRating ? '★' : '☆'; btn.classList.toggle('selected', n <= chosenRating); });
    $('communityEntries').innerHTML = ratings.length ? ratings.slice().reverse().map(item => `<article class="communityEntry"><strong>${safe(item.recipe)}</strong><span>${'★'.repeat(item.rating)}${'☆'.repeat(5-item.rating)}</span>${item.note ? `<p>${safe(item.note)}</p>` : ''}<small>${safe(item.date)}</small></article>`).join('') : `<p class="featureMuted">${t('No ratings saved on this device yet.','इस डिवाइस पर अभी कोई रेटिंग सेव नहीं है।')}</p>`;
  }
  community.addEventListener('click', e => { const btn = e.target.closest('[data-rating]'); if (btn) { chosenRating = Number(btn.dataset.rating); paintRatings(); } });
  $('communitySubmit').addEventListener('click', () => {
    const recipe = $('communityRecipe').value.trim();
    if (!recipe || !chosenRating) { $('communityStatus').textContent = t('Enter a recipe name and choose a star rating.','रेसिपी का नाम लिखें और स्टार रेटिंग चुनें।'); return; }
    ratings.push({ recipe, rating: chosenRating, note: $('communityNote').value.trim(), date: new Date().toLocaleDateString() });
    ratings = ratings.slice(-40); write('nutririseLocalRatings', ratings);
    $('communityNote').value = ''; chosenRating = 0; $('communityStatus').textContent = t('Your rating is saved on this device.','आपकी रेटिंग इस डिवाइस पर सेव हो गई है।'); paintRatings();
  });
  paintRatings();

  // Recipe card enhancements: Smart Cooking Mode + grocery handoff.
  function enhanceRecipeCards(root = document) {
    root.querySelectorAll('.recipeCard').forEach(card => {
      const id = card.dataset.recipeId;
      const actions = card.querySelector('.recipeActions');
      if (!id || !actions || actions.querySelector('[data-cook-id]')) return;
      const button = document.createElement('button'); button.type = 'button'; button.dataset.cookId = id; button.className = 'cookModeButton'; button.textContent = t('▶ Smart Cooking Mode','▶ स्मार्ट कुकिंग मोड');
      const groceriesButton = document.createElement('button'); groceriesButton.type = 'button'; groceriesButton.dataset.groceryRecipeId = id; groceriesButton.textContent = t('＋ Grocery list','＋ किराना सूची');
      actions.append(button, groceriesButton);
    });
  }
  document.addEventListener('click', e => {
    const cook = e.target.closest('[data-cook-id]');
    if (cook) { const recipe = window.recipeCache?.[cook.dataset.cookId] || (typeof recipeCache !== 'undefined' ? recipeCache[cook.dataset.cookId] : null); if (recipe) startCooking(recipe); }
    const grocery = e.target.closest('[data-grocery-recipe-id]');
    if (grocery) { const recipe = typeof recipeCache !== 'undefined' ? recipeCache[grocery.dataset.groceryRecipeId] : null; if (recipe) { addGroceries(recipe.ingredients || []); const route = document.querySelector('#savedNav'); window.riseNavigate?.('saved'); $('smartGrocery')?.scrollIntoView({behavior:'smooth',block:'start'}); } }
  });
  const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => { if (node.nodeType === 1) enhanceRecipeCards(node); })));
  observer.observe(document.body, { childList: true, subtree: true });
  enhanceRecipeCards();

  document.addEventListener('rise-language-change', () => {
    // Dynamic labels are refreshed without overwriting user-entered list items or notes.
    $('groceryInput').placeholder = t('Add an item…','सामान जोड़ें…');
    $('groceryForm').querySelector('button').textContent = t('＋ Add','＋ जोड़ें');
    $('groceryClearDone').textContent = t('Remove checked','टिक किए हटाएं');
    $('groceryClearAll').textContent = t('Clear list','सूची साफ़ करें');
    $('cookPrev').textContent = t('← Back','← वापस');
    $('cookNext').textContent = activeRecipe && activeStep >= (activeRecipe.steps?.length || 1)-1 ? t('Finish ✓','पूरा ✓') : t('Next step →','अगला चरण →');
    const groceryHead = groceryRoot.querySelector('h2'); if (groceryHead) groceryHead.textContent = t('Smart Grocery List','स्मार्ट किराना सूची');
    const communityHead = community.querySelector('h2'); if (communityHead) communityHead.textContent = t('Community & Ratings','कम्युनिटी और रेटिंग');
    $('communitySubmit').textContent = t('Save my rating','मेरी रेटिंग सेव करें');
    enhanceRecipeCards();
  });
})();


/* ===== Included: nutririse-phase1.js ===== */
/* NutriRise Phase 1 — Quick Ingredient Chips + Match Score
   Add <script src="nutririse-phase1.js"></script> after app.js in index.html. */
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const common = ["Rice", "Onion", "Tomato", "Potato", "Egg", "Paneer", "Chicken", "Lentils", "Oats"];
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim();

  function init() {
    const input = $("ingredientInput");
    const add = $("addBtn");
    const selected = $("selectedList");
    const results = $("recipeResults");
    if (!input || !add || !selected || !results || $("nutririsePhase1")) return;

    const panel = document.createElement("section");
    panel.id = "nutririsePhase1";
    panel.className = "nr-phase1";
    panel.innerHTML = `
      <div class="nr-head">
        <div><strong>Quick ingredients</strong><small>Tap once to add ingredients to your list</small></div>
        <button type="button" id="nrSurprise">✦ Surprise me</button>
      </div>
      <div class="nr-chips" id="nrChips"></div>
      <p class="nr-status" id="nrStatus" aria-live="polite"></p>`;
    selected.parentElement.insertBefore(panel, selected);

    const style = document.createElement("style");
    style.textContent = `
      .nr-phase1{margin:14px 0;padding:15px;border:1px solid #dce9df;border-radius:16px;background:#f8fcf9;color:#20372a}
      .nr-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
      .nr-head strong,.nr-head small{display:block}.nr-head strong{font-size:15px}.nr-head small{font-size:11px;color:#687a6d;margin-top:3px}
      .nr-chips{display:flex;flex-wrap:wrap;gap:8px;margin:13px 0 3px}
      .nr-chip{border:1px solid #c9dfcf;border-radius:22px;padding:8px 12px;background:#fff;color:#205b36;font:inherit;font-size:12px;font-weight:650;cursor:pointer}
      .nr-chip.added{background:#dff2e4;border-color:#72b889}
      #nrSurprise{border:0;border-radius:10px;padding:9px 12px;background:#168b50;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
      .nr-status{min-height:16px;margin:7px 0 0;color:#176b3b;font-size:12px}
      .nr-match{margin:10px 0;padding:11px 12px;border:1px solid #d4e8d9;border-radius:12px;background:#eff8f1;color:#19472b;font-size:12px;line-height:1.5}
      .nr-match b{font-size:15px}.nr-missing{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}
      .nr-missing span{padding:4px 8px;border-radius:18px;background:#fff0d6;color:#77530d}
      body.dark .nr-phase1{background:#17271d;border-color:#34513c;color:#e7f2e9}
      body.dark .nr-chip{background:#203b29;border-color:#42664c;color:#e3f4e7}
      body.dark .nr-chip.added{background:#28543a}
      body.dark .nr-match{background:#172b20;border-color:#355b42;color:#effaf1}
      body.dark .nr-missing span{background:#47391d;color:#ffe5a4}
      @media(max-width:420px){.nr-phase1{padding:12px}}
    `;
    document.head.appendChild(style);

    const chips = $("nrChips");
    common.forEach((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nr-chip";
      button.textContent = name;
      button.dataset.name = name;
      chips.appendChild(button);
    });

    const status = $("nrStatus");
    function currentNames() {
      return Array.from(selected.querySelectorAll(".item")).map((el) => {
        return (el.textContent || "").replace(/×/g, "").replace(/\([^)]*\)/g, "").trim();
      }).filter(Boolean);
    }
    function addName(name) {
      if (currentNames().some((item) => norm(item) === norm(name))) {
        status.textContent = name + " is already in your list.";
        return false;
      }
      input.value = name;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      add.click();
      status.textContent = name + " added.";
      return true;
    }
    chips.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-name]");
      if (!button) return;
      if (addName(button.dataset.name)) button.classList.add("added");
    });

    const combinations = [
      ["Rice", "Tomato", "Onion"],
      ["Potato", "Paneer", "Tomato"],
      ["Oats", "Egg", "Onion"],
      ["Lentils", "Tomato", "Onion"],
      ["Chicken", "Potato", "Onion"],
      ["Rice", "Egg", "Tomato"]
    ];
    $("nrSurprise").addEventListener("click", () => {
      const choice = combinations[Math.floor(Math.random() * combinations.length)];
      let count = 0;
      choice.forEach((name) => { if (addName(name)) count++; });
      status.textContent = count ? "Surprise ingredients added. Tap Find Matching Recipes." : "Those ingredients are already selected.";
      input.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    function addMatchScores() {
      const chosen = currentNames().map(norm).filter(Boolean);
      results.querySelectorAll(".recipeCard").forEach((card) => {
        if (card.querySelector(".nr-match")) return;
        const recipe = (window.displayedRecipes || []).find((item) => {
          const title = card.querySelector("h3")?.textContent?.trim();
          return item && (item.name === title || item.hindi === title);
        });
        let ingredients = recipe && Array.isArray(recipe.ingredients) ? recipe.ingredients : null;
        if (!ingredients) {
          const text = card.innerText || "";
          const line = text.split("\n").find((row) => /ingredients|सामग्री/i.test(row));
          if (line) ingredients = line.split(":").slice(1).join(":").split(",").map(x => x.trim()).filter(Boolean);
        }
        if (!ingredients || !ingredients.length || !chosen.length) return;
        const matched = ingredients.filter((item) => {
          const n = norm(item);
          return chosen.some((c) => n && (n.includes(c) || c.includes(n)));
        });
        const missing = ingredients.filter((item) => !matched.includes(item));
        const percent = Math.round((matched.length / ingredients.length) * 100);
        const box = document.createElement("div");
        box.className = "nr-match";
        const title = document.createElement("b");
        title.textContent = percent === 100 ? "100% Ready" : percent + "% ingredient match";
        box.appendChild(title);
        const detail = document.createElement("div");
        detail.textContent = matched.length + " of " + ingredients.length + " ingredients matched.";
        box.appendChild(detail);
        if (missing.length) {
          const label = document.createElement("div");
          label.textContent = missing.length <= 2 ? "Almost there — missing:" : "Still missing:";
          box.appendChild(label);
          const tags = document.createElement("div");
          tags.className = "nr-missing";
          missing.forEach((item) => {
            const tag = document.createElement("span");
            tag.textContent = item;
            tags.appendChild(tag);
          });
          box.appendChild(tags);
        }
        const heading = card.querySelector("h3");
        if (heading) heading.insertAdjacentElement("afterend", box);
        else card.prepend(box);
      });
    }
    new MutationObserver(addMatchScores).observe(results, { childList: true, subtree: true });
    addMatchScores();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();


/* ===== Included: nutririse-phase2.js ===== */
/* NutriRise Phase 2 — Smart Cooking upgrade
   Step timer, ingredient checklist, serving scaler, estimated macro totals,
   screen-awake toggle, and reliable Saved/Favorites click routing.
   Works with the existing Smart Cooking modal created by nutririse-features.js.
*/
(() => {
  'use strict';
  if (window.__nutriRisePhase2Loaded) return;
  window.__nutriRisePhase2Loaded = true;

  const $ = id => document.getElementById(id);
  const lang = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';
  const tr = (en, hi) => lang() ? hi : en;
  const safe = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const number = value => Number.isFinite(Number(value)) ? Number(value) : null;

  // Expose the existing app functions to integrations and ensure Saved always reloads.
  // app.js also exports these explicitly in this Phase 2 package.
  const savedClick = event => {
    const button = event.target.closest('[data-favorite-id]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const id = String(button.dataset.favoriteId || '');
    if (!id || typeof window.toggleFavorite !== 'function') return;
    window.toggleFavorite(id);
    // Re-render after the app's own storage update; this also covers the new Saved hub.
    setTimeout(() => {
      try { window.loadFavorites?.(); } catch (error) { console.warn('NutriRise Saved refresh:', error); }
    }, 0);
  };
  document.addEventListener('click', savedClick, true);

  const modal = $('smartCookModal');
  const panel = modal?.querySelector('.featureModalPanel');
  if (!modal || !panel) {
    console.warn('NutriRise Phase 2: Smart Cooking modal not found. Ensure nutririse-features.js loads first.');
    return;
  }
  if ($('nrPhase2Tools')) return;

  const style = document.createElement('style');
  style.textContent = `
  #nrPhase2Tools{margin-top:14px;padding:15px;border:1px solid #d8e8dc;border-radius:17px;background:#f7fbf8;color:#20372a}
  #nrPhase2Tools h3{font-size:15px;margin:0 0 9px}#nrPhase2Tools p{margin:6px 0;font-size:12px;line-height:1.5}
  #nrPhase2Tools .nrP2Row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:9px 0}
  #nrPhase2Tools button{border:1px solid #c8dfcf;border-radius:10px;background:#fff;color:#205b36;padding:9px 11px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;touch-action:manipulation}
  #nrPhase2Tools button:disabled{opacity:.45;cursor:not-allowed}#nrPhase2Tools button.nrActive{background:#168b50;color:#fff;border-color:#168b50}
  #nrPhase2Tools input[type=number]{width:72px;padding:8px;border:1px solid #c8dfcf;border-radius:9px;background:#fff;color:inherit;font:inherit}
  #nrP2Clock{font-size:25px;font-weight:850;font-variant-numeric:tabular-nums;min-width:90px}
  #nrP2Ingredients{display:grid;gap:6px;margin:8px 0;padding:0;list-style:none;max-height:180px;overflow:auto}
  #nrP2Ingredients label{display:flex;gap:8px;align-items:flex-start;padding:7px 8px;border:1px solid #dce9df;border-radius:9px;background:#fff;font-size:12px;line-height:1.45}
  #nrP2Ingredients input{margin-top:2px;accent-color:#168b50}#nrP2Ingredients .nrDone{text-decoration:line-through;opacity:.6}
  #nrP2Nutrition{display:flex;gap:7px;flex-wrap:wrap;margin-top:8px}#nrP2Nutrition span{padding:7px 9px;border-radius:9px;background:#e8f4eb;font-size:11px}
  #nrP2Hint{opacity:.75;font-size:11px!important}
  body.dark #nrPhase2Tools{background:#17271d;border-color:#34513c;color:#e7f2e9}
  body.dark #nrPhase2Tools button,body.dark #nrP2Ingredients label{background:#203b29;border-color:#42664c;color:#e3f4e7}
  body.dark #nrPhase2Tools button.nrActive{background:#168b50;color:#fff}body.dark #nrPhase2Tools input{background:#101713;border-color:#506456;color:#fff}
  body.dark #nrP2Nutrition span{background:#233c2b;color:#e5f5e9}
  `;
  document.head.appendChild(style);

  const tools = document.createElement('section');
  tools.id = 'nrPhase2Tools';
  tools.innerHTML = `
    <h3>⏱ <span data-p2="timerTitle">${tr('Step timer','स्टेप टाइमर')}</span></h3>
    <div class="nrP2Row"><strong id="nrP2Clock">01:00</strong>
      <label><span data-p2="minutes">${tr('Minutes','मिनट')}</span> <input id="nrP2Minutes" type="number" min="1" max="180" value="1" inputmode="numeric"></label>
      <button id="nrP2Start" type="button">${tr('Start','शुरू')}</button><button id="nrP2Pause" type="button">${tr('Pause','रोकें')}</button><button id="nrP2Reset" type="button">${tr('Reset','रीसेट')}</button>
    </div><p id="nrP2TimerStatus" role="status" aria-live="polite">${tr('Ready when you are.','तैयार है।')}</p>
    <hr style="border:0;border-top:1px solid currentColor;opacity:.15;margin:13px 0">
    <h3>🍽️ <span data-p2="servingTitle">${tr('Serving size','सर्विंग मात्रा')}</span></h3>
    <div class="nrP2Row" id="nrP2Multipliers"><button type="button" data-mult="0.5">0.5×</button><button type="button" data-mult="1" class="nrActive">1×</button><button type="button" data-mult="2">2×</button><button type="button" data-mult="4">4×</button></div>
    <p id="nrP2ServingSummary"></p><ul id="nrP2Ingredients"></ul>
    <div class="nrP2Row"><button id="nrP2CalcNutrition" type="button">${tr('Calculate nutrition','पोषण की गणना करें')}</button></div>
    <div id="nrP2Nutrition" aria-live="polite"></div>
    <p id="nrP2Hint">${tr('Ingredient amounts are scaled from the recipe. Nutrition totals are estimates based on values supplied by the recipe/API.','सामग्री की मात्रा रेसिपी के अनुसार बदलेगी। पोषण कुल रेसिपी/API के दिए अनुमान पर आधारित है।')}</p>
    <hr style="border:0;border-top:1px solid currentColor;opacity:.15;margin:13px 0">
    <h3>☑️ <span data-p2="checkTitle">${tr('Ingredient checklist','सामग्री चेकलिस्ट')}</span></h3>
    <p id="nrP2ChecklistStatus"></p>
    <div class="nrP2Row"><button id="nrP2Wake" type="button">${tr('Keep screen awake: Off','स्क्रीन चालू रखें: बंद')}</button></div>
  `;
  panel.appendChild(tools);

  let recipe = null;
  let macroPerServing = null;
  let nutritionBusy = false;
  let multiplier = 1;
  let timerId = null;
  let secondsLeft = 60;
  let wakeLock = null;
  let checked = new Set();
  let stepObserver = null;

  function formatClock(total) {
    return `${String(Math.floor(total / 60)).padStart(2,'0')}:${String(total % 60).padStart(2,'0')}`;
  }
  function paintClock() { $('nrP2Clock').textContent = formatClock(secondsLeft); }
  function stopTimer() { if (timerId !== null) clearInterval(timerId); timerId = null; }
  function resetTimer(value = 60, status = tr('Timer ready.','टाइमर तैयार है।')) {
    stopTimer();
    secondsLeft = Math.max(0, Math.min(10800, Math.round(value)));
    $('nrP2Minutes').value = String(Math.max(1, Math.ceil(secondsLeft / 60)));
    $('nrP2TimerStatus').textContent = status;
    paintClock();
  }
  function startTimer() {
    if (timerId !== null) return;
    const mins = Number($('nrP2Minutes').value);
    if (!Number.isInteger(mins) || mins < 1 || mins > 180) {
      $('nrP2TimerStatus').textContent = tr('Enter a value from 1 to 180 minutes.','1 से 180 मिनट के बीच समय डालें।'); return;
    }
    if (secondsLeft <= 0) secondsLeft = mins * 60;
    if (secondsLeft === 60 && Number($('nrP2Minutes').value) !== 1) secondsLeft = mins * 60;
    timerId = setInterval(() => {
      secondsLeft = Math.max(0, secondsLeft - 1); paintClock();
      if (secondsLeft === 0) {
        stopTimer();
        $('nrP2TimerStatus').textContent = tr('Timer complete — check your food.','टाइमर पूरा — खाना चेक करें।');
        try { navigator.vibrate?.([160,80,160]); } catch (_) {}
      }
    }, 1000);
    $('nrP2TimerStatus').textContent = tr('Timer running…','टाइमर चल रहा है…');
  }
  $('nrP2Start').addEventListener('click', startTimer);
  $('nrP2Pause').addEventListener('click', () => { stopTimer(); $('nrP2TimerStatus').textContent = tr('Timer paused.','टाइमर रोक दिया गया।'); });
  $('nrP2Reset').addEventListener('click', () => resetTimer(Number($('nrP2Minutes').value) * 60));
  $('nrP2Minutes').addEventListener('change', () => {
    const n = Number($('nrP2Minutes').value);
    if (Number.isInteger(n) && n >= 1 && n <= 180) resetTimer(n * 60);
  });

  // Convert common leading quantity forms while leaving descriptive text unchanged.
  function parseLeadingQuantity(text) {
    const match = String(text).trim().match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(\s+)(.*)$/);
    if (!match) return null;
    let amount;
    if (match[1].includes(' ')) {
      const [whole, frac] = match[1].split(/\s+/); const [a,b] = frac.split('/').map(Number);
      amount = Number(whole) + (b ? a / b : 0);
    } else if (match[1].includes('/')) {
      const [a,b] = match[1].split('/').map(Number); amount = b ? a / b : NaN;
    } else amount = Number(match[1]);
    return Number.isFinite(amount) ? { amount, suffix: match[3] } : null;
  }
  const fmt = n => Number(n.toFixed(2)).toString();
  function recipeIngredients() {
    if (!recipe) return [];
    if (Array.isArray(recipe.ingredients)) return recipe.ingredients.map(item => String(item));
    return [];
  }
  function getMacroData() {
    if (macroPerServing) return macroPerServing;
    if (!recipe) return null;
    const candidates = [recipe.nutritionPerServing, recipe.perServingNutrition, recipe.macrosPerServing];
    return candidates.find(x => x && typeof x === 'object') || null;
  }
  function renderScaledRecipe() {
    if (!recipe) return;
    const ingredients = recipeIngredients();
    const baseServings = Math.max(1, Number(recipe.servings) || 2);
    $('nrP2ServingSummary').textContent = `${tr('Base servings','मूल सर्विंग')}: ${baseServings} · ${tr('Selected servings','चुनी हुई सर्विंग')}: ${fmt(baseServings * multiplier)}`;
    $('nrP2Ingredients').innerHTML = ingredients.length ? ingredients.map(item => {
      const parsed = parseLeadingQuantity(item);
      const shown = parsed ? `${fmt(parsed.amount * multiplier)} ${parsed.suffix}`.trim() : item;
      return `<li>${safe(shown)}</li>`;
    }).join('') : `<li>${tr('No ingredient list provided.','सामग्री सूची उपलब्ध नहीं है।')}</li>`;
    document.querySelectorAll('#nrP2Multipliers [data-mult]').forEach(button => button.classList.toggle('nrActive', Number(button.dataset.mult) === multiplier));

    const macros = getMacroData();
    const nutrition = $('nrP2Nutrition');
    if (!macros) { nutrition.innerHTML = `<span>${tr('Tap Calculate nutrition to get an estimate.','अनुमान पाने के लिए पोषण की गणना करें दबाएँ।')}</span>`; return; }
    const keys = [
      ['calories','kcal','Calories','कैलोरी'],['protein_g','g','Protein','प्रोटीन'],['carbs_g','g','Carbs','कार्ब्स'],['fat_g','g','Fat','फैट'],['fiber_g','g','Fiber','फाइबर']
    ];
    const items = keys.map(([key,unit,en,hi]) => {
      const raw = number(macros[key] ?? macros[key.replace('_g','')] ?? (key === 'calories' ? macros.kcal : null));
      return raw === null ? '' : `<span>${tr(en,hi)}: <b>${fmt(raw)}</b> ${unit}/${tr('serving','सर्विंग')} · <b>${fmt(raw * baseServings * multiplier)}</b> ${unit} ${tr('total','कुल')}</span>`;
    }).filter(Boolean);
    nutrition.innerHTML = items.length ? items.join('') : `<span>${tr('Nutrition fields not recognized.','पोषण फ़ील्ड नहीं मिले।')}</span>`;
  }
  $('nrP2Multipliers').addEventListener('click', event => {
    const button = event.target.closest('[data-mult]'); if (!button) return;
    multiplier = Number(button.dataset.mult); renderScaledRecipe();
  });
  $('nrP2CalcNutrition').addEventListener('click', async () => {
    if (!recipe || nutritionBusy) return;
    nutritionBusy = true;
    $('nrP2CalcNutrition').disabled = true;
    $('nrP2CalcNutrition').textContent = tr('Calculating…','गणना हो रही है…');
    $('nrP2Nutrition').innerHTML = `<span>${tr('Estimating approximate nutrition…','अनुमानित पोषण की गणना हो रही है…')}</span>`;
    try {
      const response = await fetch('/api/nutrition', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({query: recipe.name || 'Recipe', ingredients: recipeIngredients().join(', '), servings: 1, lang: lang() ? 'hi' : 'en'}),
        signal: AbortSignal.timeout(30000)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || `Nutrition API error (${response.status})`);
      if (!data.perServing || typeof data.perServing.calories !== 'number') throw new Error(tr('Nutrition response was incomplete.','पोषण का जवाब अधूरा था।'));
      macroPerServing = data.perServing;
      renderScaledRecipe();
      $('nrP2Hint').textContent = data.note || tr('Approximate values only; portion sizes and ingredients affect results.','ये केवल अनुमान हैं; मात्रा और सामग्री के अनुसार मान बदलते हैं।');
    } catch (error) {
      $('nrP2Nutrition').innerHTML = `<span>${safe(error.message || tr('Nutrition estimate unavailable.','पोषण अनुमान उपलब्ध नहीं।'))}</span>`;
    } finally {
      nutritionBusy = false; $('nrP2CalcNutrition').disabled = false;
      $('nrP2CalcNutrition').textContent = tr('Refresh nutrition estimate','पोषण अनुमान फिर निकालें');
    }
  });

  function renderChecklist() {
    const ingredients = recipeIngredients();
    $('nrP2Ingredients').setAttribute('aria-label', tr('Scaled ingredients','बदली हुई सामग्री'));
    const list = $('nrP2Checklist');
    if (!list) return;
    list.innerHTML = ingredients.map((item, index) => `<label><input type="checkbox" data-check-index="${index}" ${checked.has(index) ? 'checked' : ''}><span class="${checked.has(index) ? 'nrDone' : ''}">${safe(item)}</span></label>`).join('') || `<p>${tr('No ingredients to check off.','चेक करने के लिए सामग्री नहीं है।')}</p>`;
    $('nrP2ChecklistStatus').textContent = `${checked.size} / ${ingredients.length} ${tr('ingredients checked','सामग्री पूरी')}`;
  }
  // Checklist has its own list so scaled ingredient quantities remain visible separately.
  const checklist = document.createElement('div'); checklist.id = 'nrP2Checklist'; checklist.innerHTML = '';
  $('nrP2ChecklistStatus').insertAdjacentElement('afterend', checklist);
  checklist.addEventListener('change', event => {
    const input = event.target.closest('[data-check-index]'); if (!input) return;
    const index = Number(input.dataset.checkIndex);
    input.checked ? checked.add(index) : checked.delete(index);
    renderChecklist();
  });

  function suggestTimerFromStep() {
    const text = $('cookCurrentStep')?.textContent || '';
    const match = text.match(/(\d{1,3})\s*(?:minutes?|mins?|min\b|मिनट)/i);
    const minutes = match ? Number(match[1]) : null;
    if (minutes && minutes >= 1 && minutes <= 180) {
      resetTimer(minutes * 60, tr('Suggested from this cooking step — adjust if needed.','इस चरण के अनुसार सुझाया समय — ज़रूरत हो तो बदलें।'));
    } else {
      resetTimer(60, tr('No time found in this step. Set the timer manually.','इस चरण में समय नहीं मिला। टाइमर खुद सेट करें।'));
    }
  }
  function findRecipeFromButton(button) {
    const id = button?.dataset?.cookId;
    if (!id) return null;
    try { if (typeof recipeCache !== 'undefined' && recipeCache[id]) return recipeCache[id]; } catch (_) {}
    return window.recipeCache?.[id] || null;
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-cook-id]');
    if (!button) return;
    recipe = findRecipeFromButton(button);
    if (!recipe) return;
    macroPerServing = null; nutritionBusy = false;
    $('nrP2Nutrition').innerHTML = `<span>${tr('Nutrition not calculated yet.','पोषण की गणना अभी नहीं हुई।')}</span>`;
    $('nrP2CalcNutrition').disabled = false; $('nrP2CalcNutrition').textContent = tr('Calculate nutrition','पोषण की गणना करें');
    multiplier = 1; checked = new Set();
    renderScaledRecipe(); renderChecklist();
    setTimeout(suggestTimerFromStep, 30);
  }, true);

  const currentStep = $('cookCurrentStep');
  if (currentStep) {
    stepObserver = new MutationObserver(() => {
      if (!modal.hidden) suggestTimerFromStep();
    });
    stepObserver.observe(currentStep, { childList: true, characterData: true, subtree: true });
  }
  $('cookNext')?.addEventListener('click', () => setTimeout(suggestTimerFromStep, 40));
  $('cookPrev')?.addEventListener('click', () => setTimeout(suggestTimerFromStep, 40));

  // Wake Lock is optional and only available in supported secure browser contexts.
  async function releaseWakeLock() {
    try { await wakeLock?.release(); } catch (_) {}
    wakeLock = null;
    $('nrP2Wake').textContent = tr('Keep screen awake: Off','स्क्रीन चालू रखें: बंद');
    $('nrP2Wake').classList.remove('nrActive');
  }
  $('nrP2Wake').addEventListener('click', async () => {
    if (wakeLock) { await releaseWakeLock(); return; }
    if (!('wakeLock' in navigator)) {
      $('nrP2TimerStatus').textContent = tr('Screen Wake Lock is not supported by this browser. Keep the device plugged in and adjust screen timeout in device settings.','इस ब्राउज़र में स्क्रीन चालू रखने की सुविधा उपलब्ध नहीं है। डिवाइस सेटिंग में स्क्रीन टाइमआउट बदलें।'); return;
    }
    try {
      wakeLock = await navigator.wakeLock.request('screen');
      $('nrP2Wake').textContent = tr('Keep screen awake: On','स्क्रीन चालू रखें: चालू');
      $('nrP2Wake').classList.add('nrActive');
      wakeLock.addEventListener('release', () => { wakeLock = null; $('nrP2Wake').textContent = tr('Keep screen awake: Off','स्क्रीन चालू रखें: बंद'); $('nrP2Wake').classList.remove('nrActive'); });
    } catch (_) {
      $('nrP2TimerStatus').textContent = tr('Could not enable screen wake lock.','स्क्रीन चालू रखने की सुविधा शुरू नहीं हो सकी।');
    }
  });

  function closeTools() { stopTimer(); releaseWakeLock(); }
  $('cookModeClose')?.addEventListener('click', closeTools);
  modal.addEventListener('click', event => { if (event.target === modal) closeTools(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && wakeLock) releaseWakeLock(); });
  document.addEventListener('rise-language-change', () => {
    tools.querySelector('[data-p2="timerTitle"]').textContent = tr('Step timer','स्टेप टाइमर');
    tools.querySelector('[data-p2="minutes"]').textContent = tr('Minutes','मिनट');
    tools.querySelector('[data-p2="servingTitle"]').textContent = tr('Serving size','सर्विंग मात्रा');
    tools.querySelector('[data-p2="checkTitle"]').textContent = tr('Ingredient checklist','सामग्री चेकलिस्ट');
    $('nrP2Start').textContent = tr('Start','शुरू'); $('nrP2Pause').textContent = tr('Pause','रोकें'); $('nrP2Reset').textContent = tr('Reset','रीसेट');
    $('nrP2CalcNutrition').textContent = macroPerServing ? tr('Refresh nutrition estimate','पोषण अनुमान फिर निकालें') : tr('Calculate nutrition','पोषण की गणना करें');
    if (recipe) { renderScaledRecipe(); renderChecklist(); }
  });
  resetTimer(60);
})();


/* ===== Included: nutririse-phase3.js ===== */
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


/* ===== Included: nutririse-phase4.js ===== */
/* NutriRise Phase 4: Saved page fix, mobile-friendly Explore/Grocery, AI weekly planner */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const hi = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';
  const tr = (en, hindi) => hi() ? hindi : en;
  const safe = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const read = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (_) { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } };

  const css = `
  #savedHubPage #favPage{display:block!important;visibility:visible!important}
  #savedHubPage #favoriteRecipes{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
  #savedHubPage .recipeCard{position:relative;min-width:0;overflow:hidden;border-radius:18px;padding:14px;background:var(--card,#fff);border:1px solid var(--border,#dce8df);color:var(--text,#26372b)}
  #savedHubPage .recipeCard .recipeImageWrap{aspect-ratio:16/9;max-height:230px}
  #savedHubPage .recipeCard .recipeImage{width:100%;height:100%;object-fit:cover}
  #savedHubPage .recipeCard .favorite{position:absolute;z-index:2;top:20px;right:20px;width:44px;height:44px;border:0;border-radius:50%;background:#fff;color:#d22;font-size:22px;box-shadow:0 3px 12px #0002}
  #savedHubPage .recipeActions{display:flex;flex-wrap:wrap;gap:8px}
  #savedHubPage .recipeActions button{flex:1 1 145px;min-height:44px}
  #savedHubPage #smartGrocery{margin-top:18px}
  #smartGrocery .nrGroceryHow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:12px 0}
  #smartGrocery .nrGroceryHow div{padding:10px 8px;border-radius:12px;background:var(--soft,#f3f8f4);text-align:center;font-size:12px;line-height:1.4}
  #smartGrocery .nrGroceryHow b{display:block;font-size:19px;margin-bottom:4px}
  #smartGrocery .nrGroceryHint{margin:8px 0 12px;padding:11px 12px;border-radius:12px;background:var(--soft,#f3f8f4);font-size:12px;line-height:1.5}
  #smartGrocery .groceryForm{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
  #smartGrocery .groceryForm input{min-height:48px;font-size:16px}
  #smartGrocery .groceryForm button{min-width:84px;min-height:48px;font-size:14px}
  #smartGrocery .groceryItem{min-height:48px;padding:10px 12px}
  #smartGrocery .groceryItem input{width:22px;height:22px;flex:0 0 22px}
  #smartGrocery .groceryItem button{min-width:40px;min-height:40px}
  #smartGrocery .featureActions button{min-height:44px;flex:1 1 130px}
  .nrGroceryEmpty{padding:16px;border:1px dashed var(--border,#cbdacf);border-radius:13px;text-align:center;line-height:1.5;font-size:13px}
  #exploreHubPage .hubContent,#exploreHubPage #worldPage,#exploreHubPage #worldPage .wrap,#worldDishGrid{width:100%;min-width:0;max-width:none}
  #exploreHubPage #worldPage .wrap{padding:0}
  #worldSearch{width:100%;box-sizing:border-box;min-height:48px;padding:12px 14px;border:1px solid var(--border,#dce8df);border-radius:14px;background:var(--card,#fff);color:var(--text,#26372b);font:inherit;font-size:16px;margin:10px 0}
  #worldDishGrid .worldCountryGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  #worldDishGrid .worldCountryCard{display:flex;min-width:0;min-height:112px;flex-direction:column;align-items:flex-start;justify-content:center;gap:7px;padding:13px;border:1px solid var(--border,#dce8df);border-radius:17px;background:var(--card,#fff);color:var(--text,#26372b);text-align:left}
  #worldDishGrid .worldCountryCard span{font-size:28px}
  #worldDishGrid .worldCountryCard b{font-size:14px;overflow-wrap:anywhere}
  #worldDishGrid .worldCountryCard small{font-size:11px;color:var(--muted,#718078)}
  #worldDishGrid .worldDishCard{min-width:0;overflow:hidden;border:1px solid var(--border,#dce8df);border-radius:18px;background:var(--card,#fff);color:var(--text,#26372b);margin:12px 0}
  #worldDishGrid .worldDishVisual{height:clamp(150px,48vw,230px)!important}
  #worldDishGrid .worldBackButton{min-height:44px;padding:10px 14px;border:1px solid var(--border,#dce8df);border-radius:12px;background:var(--card,#fff);color:var(--text,#26372b);font:inherit;font-weight:700}
  #nrAiDietPlanner{margin:14px 0 18px;padding:0;border:1px solid var(--border,#dce8df);border-radius:19px;background:var(--card,#fff);color:var(--text,#26372b);overflow:hidden}
  #nrAiDietPlanner>.nrDietAccordionHead{display:flex;align-items:center;gap:12px;min-height:82px;padding:14px 16px;cursor:pointer;list-style:none}
  #nrAiDietPlanner>.nrDietAccordionHead::-webkit-details-marker{display:none}
  #nrAiDietPlanner .nrDietAccordionIcon,.dietAiAccordionIcon{display:grid;place-items:center;flex:0 0 48px;width:48px;height:48px;border-radius:15px;background:var(--soft,#eaf5ed);font-size:25px}
  #nrAiDietPlanner .nrDietAccordionCopy,.dietAiAccordionCopy{display:grid;gap:4px;min-width:0;flex:1}
  #nrAiDietPlanner .nrDietAccordionCopy b,.dietAiAccordionCopy b{font-size:16px;line-height:1.25}
  #nrAiDietPlanner .nrDietAccordionCopy small,.dietAiAccordionCopy small{font-size:12px;font-weight:400;color:var(--muted,#718078);line-height:1.4}
  #nrAiDietPlanner .nrDietAccordionChevron,.dietAiAccordionChevron{color:#168b50;font-size:22px;line-height:1;transition:transform .2s}
  #nrAiDietPlanner[open] .nrDietAccordionChevron,.dietAiAccordion[open] .dietAiAccordionChevron{transform:rotate(180deg)}
  #nrAiDietPlanner .nrDietAccordionBody{padding:0 16px 16px}
  #nrAiDietPlanner h2{font-size:19px;margin:0 0 6px}
  #nrAiDietPlanner .nrDietIntro{font-size:12px;line-height:1.5;color:var(--muted,#718078);margin:0 0 12px}
  .dietAiAccordion{margin:14px 0 18px;border:1px solid var(--border,#dce8df);border-radius:19px;background:var(--card,#fff);color:var(--text,#26372b);overflow:hidden}
  .dietAiAccordion>.dietAiAccordionHead{display:flex;align-items:center;gap:12px;min-height:82px;padding:14px 16px;cursor:pointer;list-style:none}
  .dietAiAccordion>.dietAiAccordionHead::-webkit-details-marker{display:none}
  .dietAiAccordionBody{padding:0 16px 16px}
  body.dark .dietAiAccordion{background:#17271d;color:#e7f2e9;border-color:#34513c}
  body.dark .dietAiAccordionCopy small{color:#b2c4b6}
  body.dark .dietAiAccordionIcon{background:#263b2d}

  #nrAiDietPlanner .nrDietFields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  #nrAiDietPlanner label{display:grid;gap:5px;font-size:12px;font-weight:700}
  #nrAiDietPlanner select,#nrAiDietPlanner input{width:100%;min-width:0;box-sizing:border-box;min-height:44px;padding:10px;border:1px solid var(--border,#dce8df);border-radius:11px;background:var(--bg,#fff);color:var(--text,#26372b);font:inherit}
  #nrAiDietPlanner .nrDietActions{display:grid;grid-template-columns:1fr;gap:8px;margin-top:12px}
  #nrAiDietPlanner button{min-height:46px;border:0;border-radius:12px;padding:11px 14px;background:#168b50;color:#fff;font:inherit;font-weight:750}
  #nrAiDietPlanner button:disabled{opacity:.55}
  #nrAiDietPlanner .nrDietSecondary{background:var(--soft,#edf6ef);color:var(--text,#26372b);border:1px solid var(--border,#dce8df)}
  #nrAiDietPlanner .nrDietStatus{min-height:18px;font-size:12px;line-height:1.5;color:var(--muted,#718078)}
  #nrAiDietPlanner .nrPlanDay{margin:12px 0;padding:13px;border:1px solid var(--border,#dce8df);border-radius:14px;background:var(--soft,#f7faf8)}
  #nrAiDietPlanner .nrPlanDay h3{margin:0 0 9px;font-size:15px}
  #nrAiDietPlanner .nrPlanMeal{padding:8px 0;border-top:1px solid var(--border,#dce8df);font-size:13px;line-height:1.5}
  #nrAiDietPlanner .nrPlanMeal b{display:block;font-size:11px;color:var(--muted,#718078);margin-bottom:2px}
  #nrAiDietPlanner .nrPremiumBox{margin-top:16px;padding:14px;border-radius:15px;border:1px solid #d9bd74;background:#fff9e9;color:#493b1d}
  #nrAiDietPlanner .nrPremiumPrice{font-size:26px;font-weight:850}
  #nrAiDietPlanner .nrPremiumBox small{display:block;font-size:11px;line-height:1.5}
  #nrAiDietPlanner .nrDailyIdeas{margin-top:16px;padding:13px;border:1px solid #cfe8d6;border-radius:16px;background:linear-gradient(145deg,#f0fbf3,#fff9ed)}
  #nrAiDietPlanner .nrDailyIdeasHead{display:flex;align-items:center;gap:10px;margin-bottom:12px}
  #nrAiDietPlanner .nrDailyIdeasHead>span{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:#d8f4e1;font-size:21px}
  #nrAiDietPlanner .nrDailyIdeasHead div{display:grid;gap:3px}
  #nrAiDietPlanner .nrDailyIdeasHead b{font-size:14px}
  #nrAiDietPlanner .nrDailyIdeasHead small{font-size:11px;color:#65796a}
  #nrAiDietPlanner .nrDailyFields{display:grid;grid-template-columns:1fr 1fr;gap:9px}
  #nrAiDietPlanner .nrDailyGenerate{width:100%;margin-top:10px;background:linear-gradient(100deg,#168b50,#36c987);box-shadow:0 5px 13px rgba(22,139,80,.16)}
  #nrAiDietPlanner .nrDailyOutput{margin-top:10px;padding:10px;border-radius:12px;background:#fff;border:1px solid #dcece0}
  #nrAiDietPlanner .nrDailyMeal{padding:8px 2px;border-bottom:1px solid #e8eee9;font-size:12px;line-height:1.5}
  #nrAiDietPlanner .nrDailyMeal:last-child{border-bottom:0}
  #nrAiDietPlanner .nrDailyMeal b{display:block;color:#168b50;font-size:11px;margin-bottom:2px}
  body.dark #nrAiDietPlanner .nrDailyIdeas{background:#1c3023;border-color:#405d48}
  body.dark #nrAiDietPlanner .nrDailyIdeasHead small{color:#b2c4b6}
  body.dark #nrAiDietPlanner .nrDailyOutput{background:#17271d;border-color:#405d48}
  @media(max-width:420px){#nrAiDietPlanner .nrDailyFields{grid-template-columns:1fr}#nrAiDietPlanner .nrDailyIdeas{padding:11px}}
  body.dark #nrAiDietPlanner{background:#17271d;color:#e7f2e9;border-color:#34513c}
  body.dark #nrAiDietPlanner .nrDietIntro,body.dark #nrAiDietPlanner .nrDietStatus{color:#b2c4b6}
  body.dark #nrAiDietPlanner select,body.dark #nrAiDietPlanner input{background:#1d3024;color:#e6f0e8;border-color:#405d48}
  body.dark #nrAiDietPlanner .nrDietSecondary{background:#263b2d;color:#e8f5eb;border-color:#405d48}
  body.dark #nrAiDietPlanner .nrPlanDay{background:#1d3024;border-color:#405d48}
  body.dark #nrAiDietPlanner .nrPremiumBox{background:#332b19;border-color:#806b3d;color:#f7e8bd}
  @media(min-width:620px){#savedHubPage #favoriteRecipes{grid-template-columns:repeat(2,minmax(0,1fr))}#nrAiDietPlanner .nrDietActions{grid-template-columns:1fr 1fr}#worldDishGrid .worldCountryGrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  @media(max-width:420px){#smartGrocery .nrGroceryHow{gap:5px}#smartGrocery .nrGroceryHow div{padding:9px 5px;font-size:10px}#nrAiDietPlanner .nrDietFields{grid-template-columns:1fr}#worldDishGrid .worldCountryGrid{gap:8px}#worldDishGrid .worldCountryCard{min-height:102px;padding:11px}}
  `;
  const style = document.createElement('style');
  style.id = 'nutririsePhase4Styles';
  style.textContent = css;
  document.head.appendChild(style);

  // The old Favorites element was moved into a new hub but kept display:none.
  function revealSaved() {
    const page = $('favPage');
    if (page) { page.hidden = false; page.style.display = 'block'; page.setAttribute('aria-hidden', 'false'); }
  }
  const originalLoadFavorites = window.loadFavorites;
  if (typeof originalLoadFavorites === 'function' && !window.__nrP4Wrapped) {
    window.__nrP4Wrapped = true;
    window.loadFavorites = function () { revealSaved(); return originalLoadFavorites.apply(this, arguments); };
  }
  document.addEventListener('click', event => {
    if (event.target.closest('#favNav')) setTimeout(() => {
      revealSaved();
      if (window.loadFavorites) window.loadFavorites();
    }, 0);
  }, true);
  revealSaved();

  // Explain the grocery workflow and make its controls easier to tap.
  function improveGrocery() {
    const root = $('smartGrocery');
    if (!root || root.dataset.nrP4Ready) return;
    root.dataset.nrP4Ready = '1';
    const steps = document.createElement('div');
    steps.className = 'nrGroceryHow';
    steps.innerHTML = '<div><b>1</b>' + tr('Write an item', 'सामान लिखें') + '</div><div><b>2</b>' + tr('Tap Add', 'जोड़ें दबाएं') + '</div><div><b>3</b>' + tr('Tick when bought', 'खरीदने पर टिक करें') + '</div>';
    const form = $('groceryForm');
    if (form) form.insertAdjacentElement('beforebegin', steps);
    const hint = document.createElement('p');
    hint.className = 'nrGroceryHint';
    hint.textContent = tr('Easy way: open a recipe and tap “＋ Grocery list”. Its ingredients will be added here automatically.', 'आसान तरीका: किसी रेसिपी में “＋ किराना सूची” दबाएं। उसकी सामग्री यहाँ अपने आप जुड़ जाएगी।');
    if (form) form.insertAdjacentElement('afterend', hint);
    if ($('groceryForm') && $('groceryForm').querySelector('button')) $('groceryForm').querySelector('button').textContent = tr('＋ Add', '＋ जोड़ें');
    if ($('groceryInput')) $('groceryInput').placeholder = tr('Example: Milk, Tomato, Rice', 'जैसे: दूध, टमाटर, चावल');
    if ($('groceryClearDone')) $('groceryClearDone').textContent = tr('Remove bought items', 'खरीदा हुआ सामान हटाएं');
    if ($('groceryClearAll')) $('groceryClearAll').textContent = tr('Clear all items', 'सारा सामान हटाएं');
    if ($('groceryList') && !$('groceryList').querySelector('.groceryItem')) {
      $('groceryList').innerHTML = '<div class="nrGroceryEmpty">' + tr('Your shopping list is empty. Add an item above or send ingredients from a recipe.', 'आपकी खरीदारी सूची खाली है। ऊपर सामान लिखें या किसी रेसिपी से सामग्री जोड़ें।') + '</div>';
    }
  }
  improveGrocery();

  // AI-generated 7-day plan. Matching saved preferences open the existing plan.
  const planHub = $('planHubPage');
  if (planHub && !$('nrAiDietPlanner')) {
    const panel = document.createElement('details');
    panel.id = 'nrAiDietPlanner';
    panel.innerHTML =
      '<summary class="nrDietAccordionHead"><span class="nrDietAccordionIcon">🤖</span><span class="nrDietAccordionCopy"><b>' + tr('AI Personal Meal Planner', 'AI पर्सनल मील प्लानर') + '</b><small>' + tr('Tap to open your weekly meal planner', 'साप्ताहिक मील प्लानर खोलने के लिए टैप करें') + '</small></span><span class="nrDietAccordionChevron" aria-hidden="true">⌄</span></summary>' +
      '<div class="nrDietAccordionBody">' +
      '<p class="nrDietIntro">' + tr('Tell us what foods you prefer. AI will prepare a balanced 7-day meal plan.', 'अपनी खाने की पसंद बताएं। AI 7 दिन का संतुलित मील प्लान बनाएगा।') + '</p>' +
      '<div class="nrDietFields">' +
      '<label>' + tr('Food preference', 'खाने की पसंद') + '<select id="nrDietType"><option value="balanced">' + tr('Balanced', 'संतुलित') + '</option><option value="vegetarian">' + tr('Vegetarian', 'शाकाहारी') + '</option><option value="vegan">' + tr('Vegan', 'वीगन') + '</option><option value="eggetarian">' + tr('Eggetarian', 'अंडा शामिल') + '</option></select></label>' +
      '<label>' + tr('Favourite cuisine', 'पसंदीदा खाना') + '<select id="nrDietCuisine"><option value="Indian">Indian</option><option value="Mediterranean">Mediterranean</option><option value="East Asian">East Asian</option><option value="any">Any cuisine</option></select></label>' +
      '<label>' + tr('Foods to avoid (optional)', 'जिन चीज़ों से बचना है (वैकल्पिक)') + '<input id="nrDietAvoid" maxlength="160" placeholder="' + tr('e.g. peanuts, milk', 'जैसे मूंगफली, दूध') + '"></label>' +
      '<label>' + tr('Meal routine', 'खाने का रूटीन') + '<select id="nrDietRoutine"><option value="regular">' + tr('Regular meals', 'नियमित भोजन') + '</option><option value="school">' + tr('School / study day', 'स्कूल / पढ़ाई का दिन') + '</option><option value="active">' + tr('Active day', 'सक्रिय दिन') + '</option></select></label>' +
      '</div><div class="nrDietActions"><button type="button" id="nrDietGenerate">✨ ' + tr('Create my 7-day plan', '✨ मेरा 7 दिन का प्लान बनाएं') + '</button><button type="button" class="nrDietSecondary" id="nrDietSaved">📚 ' + tr('Open saved plans', '📚 सेव प्लान खोलें') + '</button></div>' +
      '<p class="nrDietStatus" id="nrDietStatus" role="status" aria-live="polite"></p><div id="nrDietOutput"></div>' +
      '<section class="nrDailyIdeas"><div class="nrDailyIdeasHead"><span>⚡</span><div><b>' + tr('Quick daily ideas', 'आज के लिए झटपट सुझाव') + '</b><small>' + tr('Need ideas for just one day?', 'सिर्फ एक दिन के लिए सुझाव चाहिए?') + '</small></div></div>' +
      '<div class="nrDailyFields"><label>' + tr('Choose a day', 'दिन चुनें') + '<select id="nrDailyDay"><option value="mon">Monday</option><option value="tue">Tuesday</option><option value="wed">Wednesday</option><option value="thu">Thursday</option><option value="fri">Friday</option><option value="sat">Saturday</option><option value="sun">Sunday</option></select></label>' +
      '<label>' + tr('Food style', 'खाने की पसंद') + '<select id="nrDailyCategory"><option value="vegetarian">' + tr('Veg', 'शाकाहारी') + '</option><option value="non-vegetarian">' + tr('Non-Veg', 'मांसाहारी') + '</option><option value="mixed">' + tr('Both / Mixed', 'दोनों') + '</option></select></label></div>' +
      '<button type="button" class="nrDailyGenerate" id="nrDailyGenerate">✦ ' + tr('Suggest meals for this day', 'इस दिन के लिए सुझाव दें') + '</button>' +
      '<p class="nrDietStatus" id="nrDailyStatus" role="status" aria-live="polite"></p><div id="nrDailyOutput" class="nrDailyOutput" hidden></div></section>' +
      '<div class="nrPremiumBox"><strong>👑 ' + tr('Premium AI Planner', 'प्रीमियम AI प्लानर') + '</strong><div class="nrPremiumPrice">₹199 <small>' + tr('/ month', '/ महीना') + '</small></div>' +
      '<p>' + tr('Premium includes expanded plan history, meal alternatives and more AI planning tools.', 'प्रीमियम में अधिक प्लान हिस्ट्री, खाने के विकल्प और अतिरिक्त AI प्लानिंग टूल होंगे।') + '</p>' +
      '<button type="button" class="nrDietSecondary" id="nrPremiumSubscribe">' + tr('Unlock Premium', 'प्रीमियम शुरू करें') + ' · ₹199</button>' +
      '<small>' + tr('Checkout is not active until a payment provider and verified subscription webhook are configured.', 'पेमेंट गेटवे और सुरक्षित सब्सक्रिप्शन वेबहुक सेट होने के बाद ही भुगतान चालू होगा।') + '</small></div></div>';
    const tabs = planHub.querySelector('.hubTabs');
    if (tabs) tabs.insertAdjacentElement('afterend', panel);
    else if (planHub.querySelector('.hubContent')) planHub.querySelector('.hubContent').prepend(panel);
  }

  let savedPlans = read('nutririse_ai_saved_plans_v1', []);
  function preferences() {
    return {
      dietaryPreference: $('nrDietType') ? $('nrDietType').value : 'balanced',
      cuisinePreference: $('nrDietCuisine') ? $('nrDietCuisine').value : 'Indian',
      avoid: String($('nrDietAvoid') ? $('nrDietAvoid').value : '').trim().slice(0, 160),
      routine: $('nrDietRoutine') ? $('nrDietRoutine').value : 'regular',
      lang: hi() ? 'hi' : 'en'
    };
  }
  function planKey(p) { return [p.dietaryPreference, p.cuisinePreference, p.avoid.toLowerCase(), p.routine, p.lang].join('|'); }
  function renderPlan(data) {
    const output = $('nrDietOutput');
    if (!output || !data) return;
    const days = Array.isArray(data.days) ? data.days : [];
    let html = '<h3>' + tr('Your 7-day meal plan', 'आपका 7 दिन का मील प्लान') + '</h3>';
    days.forEach(day => {
      html += '<article class="nrPlanDay"><h3>' + safe(day.day) + '</h3>' +
        '<div class="nrPlanMeal"><b>' + tr('Breakfast', 'नाश्ता') + '</b>' + safe(day.breakfast) + '</div>' +
        '<div class="nrPlanMeal"><b>' + tr('Lunch', 'दोपहर का खाना') + '</b>' + safe(day.lunch) + '</div>' +
        '<div class="nrPlanMeal"><b>' + tr('Snack', 'हल्का नाश्ता') + '</b>' + safe(day.snack) + '</div>' +
        '<div class="nrPlanMeal"><b>' + tr('Dinner', 'रात का खाना') + '</b>' + safe(day.dinner) + '</div>' +
        '<div class="plannerMovement"><b>' + tr('Optional gentle movement', 'वैकल्पिक हल्की गतिविधि') + '</b><p>' + safe(day.movement || 'A comfortable walk or gentle stretching, if it feels comfortable.') + '</p><div class="plannerMovementMedia" aria-live="polite"></div><small>' + tr('Optional only. Stop if uncomfortable.', 'यह वैकल्पिक है। असहजता होने पर रुकें।') + '</small></div></article>';
    });
    output.innerHTML = html;
    // One reusable, openly licensed movement GIF; written guidance remains if none is found.
    const movementQuery = days.some(day => /stretch/i.test(String(day.movement || ''))) ? 'gentle stretching demonstration' : 'comfortable walking demonstration';
    fetch('/api/search-images?query=' + encodeURIComponent(movementQuery) + '&kind=exercise&per_page=1')
      .then(response => response.ok ? response.json() : null)
      .then(media => {
        if (!media || !media.image) return;
        output.querySelectorAll('.plannerMovementMedia').forEach(slot => {
          if (slot.querySelector('img')) return;
          const img = document.createElement('img');
          img.src = media.image; img.alt = 'Optional gentle movement demonstration';
          img.loading = 'lazy'; img.referrerPolicy = 'no-referrer';
          img.style.cssText = 'display:block;max-width:100%;max-height:170px;object-fit:contain;border-radius:10px;margin:8px 0';
          slot.appendChild(img);
          if (media.attribution && (media.attribution.creator || media.attribution.source)) {
            const credit = document.createElement('small');
            credit.textContent = 'GIF: ' + (media.attribution.creator || 'Openverse') + (media.attribution.license ? ' · ' + media.attribution.license : '');
            slot.appendChild(credit);
          }
        });
      }).catch(error => console.warn('Movement GIF unavailable; text guidance remains.', error));
  }
  $('nrDietGenerate')?.addEventListener('click', async () => {
    const prefs = preferences();
    const key = planKey(prefs);
    const existing = savedPlans.find(item => item.key === key);
    if (existing) {
      $('nrDietStatus').textContent = tr('A matching plan is already saved. Opening it.', 'ऐसा प्लान पहले से सेव है। उसे खोल रहे हैं।');
      renderPlan(existing.plan);
      return;
    }
    const button = $('nrDietGenerate');
    button.disabled = true;
    $('nrDietStatus').textContent = tr('AI is preparing your balanced weekly plan…', 'AI आपका संतुलित साप्ताहिक प्लान बना रहा है…');
    try {
      const response = await fetch('/api/generate-weekly-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(prefs)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not create the plan.');
      if (!Array.isArray(data.days) || data.days.length !== 7) throw new Error('The AI plan was incomplete.');
      savedPlans.push({ key, prefs, plan: data, createdAt: new Date().toISOString() });
      savedPlans = savedPlans.slice(-20);
      write('nutririse_ai_saved_plans_v1', savedPlans);
      renderPlan(data);
      $('nrDietStatus').textContent = tr('Plan ready and saved on this device.', 'प्लान तैयार है और इस डिवाइस पर सेव है।');
    } catch (error) {
      $('nrDietStatus').textContent = error.message || tr('Please try again.', 'फिर कोशिश करें।');
    } finally { button.disabled = false; }
  });
  $('nrDailyGenerate')?.addEventListener('click', async () => {
    const button = $('nrDailyGenerate');
    const status = $('nrDailyStatus');
    const output = $('nrDailyOutput');
    if (!button || !status || !output) return;
    button.disabled = true;
    status.textContent = tr('Putting together some meal ideas…', 'आपके लिए खाने के सुझाव तैयार हो रहे हैं…');
    output.hidden = true;
    try {
      const response = await fetch('/api/generate-meal-plan', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          day: $('nrDailyDay')?.value || 'mon',
          lang: hi() ? 'hi' : 'en',
          dietaryPreference: $('nrDailyCategory')?.value || 'vegetarian',
          cuisinePreference: $('nrDietCuisine')?.value || 'Indian',
          foodsToAvoid: $('nrDietAvoid')?.value || ''
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not get meal ideas.');
      const labels = hi() ? [['नाश्ता','breakfast'],['दोपहर का खाना','lunch'],['रात का खाना','dinner']] : [['Breakfast','breakfast'],['Lunch','lunch'],['Dinner','dinner']];
      output.innerHTML = labels.map(([label,key]) => '<div class="nrDailyMeal"><b>' + label + '</b>' + safe(data[key] || '') + '</div>').join('');
      output.hidden = false;
      status.textContent = tr('Fresh ideas are ready. Mix and match what you enjoy.', 'नए सुझाव तैयार हैं। अपनी पसंद के अनुसार चुनें।');
    } catch (error) {
      status.textContent = error.message || tr('Please try again.', 'फिर कोशिश करें।');
    } finally { button.disabled = false; }
  });
  $('nrDietSaved')?.addEventListener('click', () => {
    if (!savedPlans.length) {
      $('nrDietStatus').textContent = tr('No saved plans yet. Create your first plan above.', 'अभी कोई प्लान सेव नहीं है। ऊपर अपना पहला प्लान बनाएं।');
      return;
    }
    renderPlan(savedPlans[savedPlans.length - 1].plan);
    $('nrDietStatus').textContent = tr('Showing your latest saved plan.', 'आपका सबसे नया सेव प्लान दिख रहा है।');
  });
  $('nrPremiumSubscribe')?.addEventListener('click', () => {
    $('nrDietStatus').textContent = tr('Premium checkout is not active yet. Payment gateway setup is required before taking payments.', 'प्रीमियम भुगतान अभी चालू नहीं है। पैसे लेने से पहले पेमेंट गेटवे सेट करना ज़रूरी है।');
  });
  document.addEventListener('rise-language-change', () => { improveGrocery(); revealSaved(); });
  window.addEventListener('pageshow', revealSaved);
})();
