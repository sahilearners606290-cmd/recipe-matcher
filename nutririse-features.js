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
