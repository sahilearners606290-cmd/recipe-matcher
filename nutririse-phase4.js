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
  #nrAiDietPlanner{margin:14px 0 18px;padding:16px;border:1px solid var(--border,#dce8df);border-radius:19px;background:var(--card,#fff);color:var(--text,#26372b)}
  #nrAiDietPlanner h2{font-size:19px;margin:0 0 6px}
  #nrAiDietPlanner .nrDietIntro{font-size:12px;line-height:1.5;color:var(--muted,#718078);margin:0 0 12px}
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
    const panel = document.createElement('section');
    panel.id = 'nrAiDietPlanner';
    panel.innerHTML =
      '<h2>🤖 ' + tr('AI Personal Meal Planner', 'AI पर्सनल मील प्लानर') + '</h2>' +
      '<p class="nrDietIntro">' + tr('Tell us what foods you prefer. AI will prepare a balanced 7-day meal plan.', 'अपनी खाने की पसंद बताएं। AI 7 दिन का संतुलित मील प्लान बनाएगा।') + '</p>' +
      '<div class="nrDietFields">' +
      '<label>' + tr('Food preference', 'खाने की पसंद') + '<select id="nrDietType"><option value="balanced">' + tr('Balanced', 'संतुलित') + '</option><option value="vegetarian">' + tr('Vegetarian', 'शाकाहारी') + '</option><option value="vegan">' + tr('Vegan', 'वीगन') + '</option><option value="eggetarian">' + tr('Eggetarian', 'अंडा शामिल') + '</option></select></label>' +
      '<label>' + tr('Favourite cuisine', 'पसंदीदा खाना') + '<select id="nrDietCuisine"><option value="Indian">Indian</option><option value="Mediterranean">Mediterranean</option><option value="East Asian">East Asian</option><option value="any">Any cuisine</option></select></label>' +
      '<label>' + tr('Foods to avoid (optional)', 'जिन चीज़ों से बचना है (वैकल्पिक)') + '<input id="nrDietAvoid" maxlength="160" placeholder="' + tr('e.g. peanuts, milk', 'जैसे मूंगफली, दूध') + '"></label>' +
      '<label>' + tr('Meal routine', 'खाने का रूटीन') + '<select id="nrDietRoutine"><option value="regular">' + tr('Regular meals', 'नियमित भोजन') + '</option><option value="school">' + tr('School / study day', 'स्कूल / पढ़ाई का दिन') + '</option><option value="active">' + tr('Active day', 'सक्रिय दिन') + '</option></select></label>' +
      '</div><div class="nrDietActions"><button type="button" id="nrDietGenerate">✨ ' + tr('Create my 7-day plan', '✨ मेरा 7 दिन का प्लान बनाएं') + '</button><button type="button" class="nrDietSecondary" id="nrDietSaved">📚 ' + tr('Open saved plans', '📚 सेव प्लान खोलें') + '</button></div>' +
      '<p class="nrDietStatus" id="nrDietStatus" role="status" aria-live="polite"></p><div id="nrDietOutput"></div>' +
      '<div class="nrPremiumBox"><strong>👑 ' + tr('Premium AI Planner', 'प्रीमियम AI प्लानर') + '</strong><div class="nrPremiumPrice">₹199 <small>' + tr('/ month', '/ महीना') + '</small></div>' +
      '<p>' + tr('Premium includes expanded plan history, meal alternatives and more AI planning tools.', 'प्रीमियम में अधिक प्लान हिस्ट्री, खाने के विकल्प और अतिरिक्त AI प्लानिंग टूल होंगे।') + '</p>' +
      '<button type="button" class="nrDietSecondary" id="nrPremiumSubscribe">' + tr('Unlock Premium', 'प्रीमियम शुरू करें') + ' · ₹199</button>' +
      '<small>' + tr('Checkout is not active until a payment provider and verified subscription webhook are configured.', 'पेमेंट गेटवे और सुरक्षित सब्सक्रिप्शन वेबहुक सेट होने के बाद ही भुगतान चालू होगा।') + '</small></div>';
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
        '<div class="nrPlanMeal"><b>' + tr('Dinner', 'रात का खाना') + '</b>' + safe(day.dinner) + '</div></article>';
    });
    output.innerHTML = html;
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