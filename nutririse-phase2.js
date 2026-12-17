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
