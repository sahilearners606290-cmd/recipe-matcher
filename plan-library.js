/* NutriRise 21-Day Plan Library
   Source: user-provided Complete 21-Day Diet & Fitness Plan PDF.
   3 free plans (Day 1, 8, 15); remaining 18 are displayed as ₹99 each.
   General wellness information only. No medical or weight-change prescription. */
(() => {
  'use strict';
  if (window.__nutriRisePlanLibraryLoaded) return;
  window.__nutriRisePlanLibraryLoaded = true;

  const plans = [{"id":"veg-1","day":1,"category":"veg","free":true,"title":"Day 1 · Veg Plan","meals":["2 Moong dal chilla + green chutney + 1 cup dahi","2 Multigrain roti + palak paneer + cucumber salad","1 Apple + 10 roasted almonds + green tea","1 Bowl moong dal khichdi + lauki sabzi + salad"],"exercise":"30 min brisk walk + 10 min stretching","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.0 L"},{"id":"veg-2","day":2,"category":"veg","free":false,"title":"Day 2 · Veg Plan","meals":["Vegetable oats upma + 1 glass chaas (buttermilk)","1 Bowl rajma + 1 cup brown rice + kachumber salad","1 Bowl roasted makhana + herbal tea","2 Roti + bhindi sabzi + 1 bowl yellow dal"],"exercise":"35 min yoga (gentle yoga flow + pranayama)","exerciseSteps":["Start with 3–5 minutes of easy walking or gentle joint movement.","Move through comfortable neck, shoulder, wrist and ankle mobility; avoid forcing any stretch.","Try a few gentle yoga poses or a slow, comfortable flow, keeping breathing easy.","Finish with relaxed breathing and a short rest. Skip any pose that feels uncomfortable."],"water":"3.0 L"},{"id":"veg-3","day":3,"category":"veg","free":false,"title":"Day 3 · Veg Plan","meals":["2 Besan chilla with veggies + mint chutney","2 Jowar/wheat roti + soya chunk curry + curd","1 Pear/guava + 5 walnuts","Grilled paneer tikka (100g) + sauteed vegetables"],"exercise":"30 min comfortable bodyweight movement (chair squats, wall push-ups, gentle lunges)","exerciseSteps":["Begin with 5 minutes of comfortable walking and gentle arm/leg movements.","Choose easy movements such as chair sit-to-stands, wall push-ups and supported balance practice.","Move slowly, rest whenever needed, and keep the movement comfortable rather than pushing for repetitions.","Cool down with relaxed walking and gentle stretches. Stop if you feel pain, dizziness or unusual discomfort."],"water":"3.5 L"},{"id":"veg-4","day":4,"category":"veg","free":false,"title":"Day 4 · Veg Plan","meals":["Poha with peanuts & veggies + 1 seasonal fruit","2 Roti + chana masala + cabbage-carrot salad","Sprouts chaat (lemon, onion, tomato)","1 Bowl dalia khichdi with mixed veggies + curd"],"exercise":"30 min easy cycling or brisk walk","exerciseSteps":["Begin with 5 minutes at an easy walking pace.","Choose a comfortable activity such as relaxed walking, easy cycling or dancing.","Keep a pace where you can still talk comfortably; take breaks or slow down whenever needed.","Finish with 5 minutes of slower movement and gentle stretching."],"water":"3.0 L"},{"id":"veg-5","day":5,"category":"veg","free":false,"title":"Day 5 · Veg Plan","meals":["2 Idli + 1 bowl sambar + coconut chutney","1 Bowl kadhi + 1 cup rice + 1 katori aloo-beans","1 Banana + 1 tbsp roasted pumpkin seeds","2 Roti + matar paneer + green salad"],"exercise":"40 min gentle yoga and comfortable core mobility","exerciseSteps":["Start with 3–5 minutes of easy walking or gentle joint movement.","Move through comfortable neck, shoulder, wrist and ankle mobility; avoid forcing any stretch.","Try a few gentle yoga poses or a slow, comfortable flow, keeping breathing easy.","Finish with relaxed breathing and a short rest. Skip any pose that feels uncomfortable."],"water":"3.2 L"},{"id":"veg-6","day":6,"category":"veg","free":false,"title":"Day 6 · Veg Plan","meals":["1 Paneer paratha (less ghee) + 1 cup curd","2 Roti + masoor dal + mixed veg sabzi + salad","Roasted chana (1 handful) + tea","1 Bowl mixed veg soup + 2 moong dal chilla"],"exercise":"35 min easy walk/cycle with optional gentle mobility","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.5 L"},{"id":"veg-7","day":7,"category":"veg","free":false,"title":"Day 7 · Veg Plan","meals":["Sprouted moong salad + 1 glass milk/almond milk","2 Roti + chole (low oil) + boondi raita + salad","1 Orange/papaya bowl + herbal tea","Tofu/paneer bhurji (100g) + 1 multigrain roti"],"exercise":"30 min light walk + full-body stretching","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.0 L"},{"id":"nonveg-8","day":8,"category":"nonveg","free":true,"title":"Day 8 · Nonveg Plan","meals":["3 boiled egg whites + 1 whole egg + 2 brown toast","150g chicken curry (less oil) + 2 roti + salad","1 Apple + 10 almonds + green tea","150g grilled chicken + sauteed broccoli & carrots"],"exercise":"40 min comfortable strength movements (upper body)","exerciseSteps":["Begin with 5 minutes of comfortable walking and gentle arm/leg movements.","Choose easy movements such as chair sit-to-stands, wall push-ups and supported balance practice.","Move slowly, rest whenever needed, and keep the movement comfortable rather than pushing for repetitions.","Cool down with relaxed walking and gentle stretches. Stop if you feel pain, dizziness or unusual discomfort."],"water":"3.5 L"},{"id":"nonveg-9","day":9,"category":"nonveg","free":false,"title":"Day 9 · Nonveg Plan","meals":["2-egg veggie omelette + 1 multigrain roti","150g fish curry + 1 cup steamed rice + salad","Roasted makhana + unsweetened tea","2 egg bhurji + 1 roti + 1 bowl clear soup"],"exercise":"35 min comfortable walk or easy treadmill pace","exerciseSteps":["Begin with 5 minutes at an easy walking pace.","Choose a comfortable activity such as relaxed walking, easy cycling or dancing.","Keep a pace where you can still talk comfortably; take breaks or slow down whenever needed.","Finish with 5 minutes of slower movement and gentle stretching."],"water":"3.2 L"},{"id":"nonveg-10","day":10,"category":"nonveg","free":false,"title":"Day 10 · Nonveg Plan","meals":["Oats porridge + 2 boiled eggs","150g chicken biryani (homemade, less oil) + raita","1 Guava/pear + 5 walnuts","150g baked/grilled fish + green beans & salad"],"exercise":"40 min comfortable lower-body movement","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.5 L"},{"id":"nonveg-11","day":11,"category":"nonveg","free":false,"title":"Day 11 · Nonveg Plan","meals":["Scrambled eggs (2 whole + 2 whites) + spinach","2 Roti + egg curry (2 eggs) + cucumber salad","1 Handful roasted chana + lemon water","Chicken vegetable soup + 100g grilled chicken"],"exercise":"30 min easy walk + gentle core stability","exerciseSteps":["Begin with 5 minutes of comfortable walking and gentle arm/leg movements.","Choose easy movements such as chair sit-to-stands, wall push-ups and supported balance practice.","Move slowly, rest whenever needed, and keep the movement comfortable rather than pushing for repetitions.","Cool down with relaxed walking and gentle stretches. Stop if you feel pain, dizziness or unusual discomfort."],"water":"3.2 L"},{"id":"nonveg-12","day":12,"category":"nonveg","free":false,"title":"Day 12 · Nonveg Plan","meals":["2 Brown bread + peanut butter + 2 boiled eggs","150g lemon pepper chicken + 1 cup brown rice","1 Banana + green tea","2-egg omelette with veggies + 1 jowar roti"],"exercise":"40 min comfortable back/core mobility and strength","exerciseSteps":["Begin with 5 minutes of comfortable walking and gentle arm/leg movements.","Choose easy movements such as chair sit-to-stands, wall push-ups and supported balance practice.","Move slowly, rest whenever needed, and keep the movement comfortable rather than pushing for repetitions.","Cool down with relaxed walking and gentle stretches. Stop if you feel pain, dizziness or unusual discomfort."],"water":"3.5 L"},{"id":"nonveg-13","day":13,"category":"nonveg","free":false,"title":"Day 13 · Nonveg Plan","meals":["1 Chicken sandwich (whole wheat, less mayo)","150g grilled fish tikka + 2 roti + mint chutney","1 Orange + 10 roasted almonds","150g chicken stir-fry with bell peppers & onion"],"exercise":"35 min gentle cardio-style movement (walk, dance or cycle)","exerciseSteps":["Begin with 5 minutes at an easy walking pace.","Choose a comfortable activity such as relaxed walking, easy cycling or dancing.","Keep a pace where you can still talk comfortably; take breaks or slow down whenever needed.","Finish with 5 minutes of slower movement and gentle stretching."],"water":"3.5 L"},{"id":"nonveg-14","day":14,"category":"nonveg","free":false,"title":"Day 14 · Nonveg Plan","meals":["Masala omelette (3 eggs) + 1 apple","Home-style chicken stew + 1 cup rice + salad","Sprouts bowl + herbal tea","2 boiled eggs + mixed veg clear soup + salad"],"exercise":"30 min active recovery: easy walk + gentle yoga","exerciseSteps":["Start with 3–5 minutes of easy walking or gentle joint movement.","Move through comfortable neck, shoulder, wrist and ankle mobility; avoid forcing any stretch.","Try a few gentle yoga poses or a slow, comfortable flow, keeping breathing easy.","Finish with relaxed breathing and a short rest. Skip any pose that feels uncomfortable."],"water":"3.0 L"},{"id":"mixed-15","day":15,"category":"mixed","free":true,"title":"Day 15 · Mixed Plan","meals":["2 Moong dal chilla + green chutney (Veg)","150g chicken curry + 2 roti + salad (Non-Veg)","1 Apple + 8 almonds + green tea","1 Bowl yellow dal + bhindi sabzi + 1 roti (Veg)"],"exercise":"35 min comfortable walk + stretching","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.2 L"},{"id":"mixed-16","day":16,"category":"mixed","free":false,"title":"Day 16 · Mixed Plan","meals":["2 boiled eggs + 2 brown toast (Non-Veg)","1 Bowl rajma + 1 cup brown rice + salad (Veg)","Roasted makhana + unsweetened tea","150g grilled fish + sauteed veggies (Non-Veg)"],"exercise":"40 min comfortable full-body movement","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.5 L"},{"id":"mixed-17","day":17,"category":"mixed","free":false,"title":"Day 17 · Mixed Plan","meals":["Vegetable poha + peanuts + curd (Veg)","2 egg curry + 2 roti + cucumber salad (Non-Veg)","1 Bowl papaya + herbal tea","100g paneer bhurji + 1 multigrain roti (Veg)"],"exercise":"35 min gentle yoga and breathing exercises","exerciseSteps":["Start with 3–5 minutes of easy walking or gentle joint movement.","Move through comfortable neck, shoulder, wrist and ankle mobility; avoid forcing any stretch.","Try a few gentle yoga poses or a slow, comfortable flow, keeping breathing easy.","Finish with relaxed breathing and a short rest. Skip any pose that feels uncomfortable."],"water":"3.0 L"},{"id":"mixed-18","day":18,"category":"mixed","free":false,"title":"Day 18 · Mixed Plan","meals":["2-egg veggie omelette + 1 roti (Non-Veg)","2 Roti + palak paneer + dal + salad (Veg)","Sprouts chaat + lemon water","150g chicken soup + light salad (Non-Veg)"],"exercise":"35 min easy jogging alternative: comfortable walk/cycling","exerciseSteps":["Begin with 5 minutes at an easy walking pace.","Choose a comfortable activity such as relaxed walking, easy cycling or dancing.","Keep a pace where you can still talk comfortably; take breaks or slow down whenever needed.","Finish with 5 minutes of slower movement and gentle stretching."],"water":"3.5 L"},{"id":"mixed-19","day":19,"category":"mixed","free":false,"title":"Day 19 · Mixed Plan","meals":["Oats upma with veggies + 1 glass chaas","150g grilled chicken + 1 cup rice + salad","1 Pear + 5 walnuts + green tea","1 Bowl moong dal khichdi + lauki sabzi (Veg)"],"exercise":"40 min comfortable strength and core movement","exerciseSteps":["Begin with 5 minutes of comfortable walking and gentle arm/leg movements.","Choose easy movements such as chair sit-to-stands, wall push-ups and supported balance practice.","Move slowly, rest whenever needed, and keep the movement comfortable rather than pushing for repetitions.","Cool down with relaxed walking and gentle stretches. Stop if you feel pain, dizziness or unusual discomfort."],"water":"3.2 L"},{"id":"mixed-20","day":20,"category":"mixed","free":false,"title":"Day 20 · Mixed Plan","meals":["2 Besan chilla + 1 boiled egg (Both)","2 Roti + soya curry + curd + salad (Veg)","Roasted chana + unsweetened chai","150g baked fish / egg bhurji + 1 roti (Non-Veg)"],"exercise":"35 min enjoyable cardio and coordination (walk/dance/cycle)","exerciseSteps":["Begin with 5 minutes at an easy walking pace.","Choose a comfortable activity such as relaxed walking, easy cycling or dancing.","Keep a pace where you can still talk comfortably; take breaks or slow down whenever needed.","Finish with 5 minutes of slower movement and gentle stretching."],"water":"3.5 L"},{"id":"mixed-21","day":21,"category":"mixed","free":false,"title":"Day 21 · Mixed Plan","meals":["Sprouted moong + 2 boiled eggs (Both)","2 Roti + chole + boondi raita + salad (Veg)","1 Orange + 10 almonds + herbal tea","100g chicken or paneer tikka + green salad"],"exercise":"30 min light walk + stretching","exerciseSteps":["Start with 5 minutes of slow, comfortable walking to warm up.","Walk at a pace that feels natural and lets you speak comfortably.","Take short breaks when needed; there is no need to race or push through tiredness.","Finish with a few minutes of slower walking and gentle stretches."],"water":"3.0 L"}];
  const labels = {
    en: {title:'21-Day Plan Library',sub:'Choose a plan that suits your food preference.',veg:'Vegetarian',nonveg:'Non-Vegetarian',mixed:'Mixed',free:'FREE',paid:'PREMIUM',price:'₹99',view:'View full plan',breakfast:'Breakfast',lunch:'Lunch',snack:'Evening snack',dinner:'Dinner',exercise:'Exercise & movement',steps:'Suggested steps',water:'Water note',important:'Important notes',locked:'Unlock plan · ₹99',payment:'Secure checkout is not configured yet. This plan is shown as paid; no payment has been taken.',freeNote:'Free plan — full details included.',timing:'Suggested routine',warm:'Warm up gently before movement and cool down afterwards.',safety:'These are general meal and movement ideas, not medical advice. Adjust food to appetite, preferences and allergies. Exercise is optional; choose comfortable movement and stop if you feel pain, dizzy or unwell. Water needs vary with weather, activity and individual needs; drink regularly rather than forcing a fixed amount.'},
    hi: {title:'21-दिन की प्लान लाइब्रेरी',sub:'अपनी पसंद के अनुसार प्लान चुनें।',veg:'शाकाहारी',nonveg:'नॉन-वेज',mixed:'मिक्स',free:'मुफ़्त',paid:'प्रीमियम',price:'₹99',view:'पूरा प्लान देखें',breakfast:'नाश्ता',lunch:'दोपहर का खाना',snack:'शाम का स्नैक',dinner:'रात का खाना',exercise:'व्यायाम और गतिविधि',steps:'करने के आसान चरण',water:'पानी संबंधी नोट',important:'ज़रूरी बातें',locked:'प्लान अनलॉक करें · ₹99',payment:'सुरक्षित पेमेंट चेकआउट अभी कॉन्फ़िगर नहीं है। यह प्लान paid दिखेगा; अभी कोई भुगतान नहीं लिया गया है।',freeNote:'मुफ़्त प्लान — पूरी जानकारी उपलब्ध है।',timing:'सुझाया गया रूटीन',warm:'गतिविधि से पहले हल्का वार्म-अप और बाद में कूल-डाउन करें।',safety:'ये सामान्य भोजन और गतिविधि के सुझाव हैं, मेडिकल सलाह नहीं। भोजन अपनी भूख, पसंद और एलर्जी के अनुसार रखें। व्यायाम वैकल्पिक है; आरामदायक गतिविधि चुनें और दर्द, चक्कर या असहजता होने पर रुकें। पानी की ज़रूरत मौसम और गतिविधि के अनुसार बदलती है; नियमित रूप से पिएँ, किसी तय मात्रा को ज़बरदस्ती पूरा न करें।'}
  };
  const enDays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const hiDays = ['सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार','रविवार'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isHindi = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';
  const t = key => (isHindi() ? labels.hi : labels.en)[key];
  const categoryLabel = category => t(category === 'veg' ? 'veg' : category === 'nonveg' ? 'nonveg' : 'mixed');
  const usedPlanImages = new Set();
  const imageQueryFor = plan => `${plan.meals[2]} Indian home cooked meal food photography`;
  const planImages = new Map();
  const exerciseGifs = new Map();
  const exerciseGifRequests = new Set();

  function mealRows(plan) {
    const mealKeys = ['breakfast','lunch','snack','dinner'];
    return plan.meals.map((meal, index) => `<div class="nr21Meal"><b>${t(mealKeys[index])}</b><span>${esc(meal)}</span></div>`).join('');
  }
  function detailMarkup(plan) {
    const dayName = (isHindi() ? hiDays : enDays)[(plan.day - 1) % 7];
    const steps = plan.exerciseSteps.map((step,index) => `<li><b>${isHindi() ? `चरण ${index+1}` : `Step ${index+1}`}:</b> ${esc(step)}</li>`).join('');
    const exerciseGif = exerciseGifs.get(plan.id);
    const exerciseMedia = exerciseGif ? `<figure class="nr21ExerciseMedia"><img src="${esc(exerciseGif.url)}" alt="${esc(plan.exercise)} demonstration" loading="lazy"><figcaption>${esc(exerciseGif.title || plan.exercise)}${exerciseGif.creator ? ` · ${esc(exerciseGif.creator)}` : ''}${exerciseGif.license ? ` · ${esc(exerciseGif.license.toUpperCase())}` : ''}${exerciseGif.pageUrl ? ` · <a href="${esc(exerciseGif.pageUrl)}" target="_blank" rel="noopener noreferrer">${isHindi() ? 'स्रोत / लाइसेंस' : 'Source / licence'}</a>` : ''}</figcaption></figure>` : `<p class="nr21ExerciseMediaNote">${isHindi() ? 'व्यायाम GIF उपलब्ध होने पर यहाँ दिखेगा।' : 'An exercise GIF will appear here when a suitable result is available.'}</p>`;
    return `<div class="nr21Details">
      <div class="nr21Meta"><span>📅 ${isHindi() ? `दिन ${plan.day}` : `Day ${plan.day}`} · ${dayName}</span><span>💧 ${esc(plan.water)}</span></div>
      <div class="nr21Meals">${mealRows(plan)}</div>
      <details class="nr21Inner"><summary>🏃 ${t('exercise')}</summary><p>${esc(plan.exercise)}</p>${exerciseMedia}<h5>${t('steps')}</h5><ol>${steps}</ol><p class="nr21Hint">${t('warm')}</p></details>
      <details class="nr21Inner"><summary>ℹ️ ${t('important')}</summary><ul>
        <li>${esc(t('safety'))}</li>
        <li>${esc(t('warm'))}</li>
      </ul></details>
    </div>`;
  }
  function planCard(plan) {
    const isFree = plan.free;
    const day = isHindi() ? `दिन ${plan.day}` : `Day ${plan.day}`;
    const category = categoryLabel(plan.category);
    const photo = planImages.get(plan.id) || '';
    return `<article class="nr21Card ${isFree ? 'isFree' : 'isPaid'}" data-plan-id="${plan.id}">
      <div class="nr21PhotoWrap"><img class="nr21Photo ${photo ? "isLoaded" : ""}" data-plan-photo="${plan.id}" src="${photo}" alt="${esc(category)} meal" loading="lazy"><span class="nr21PhotoFallback">${plan.category === 'veg' ? '🥗' : plan.category === 'nonveg' ? '🍗' : '🍽️'}</span><span class="nr21Tier">${isFree ? t('free') : `${t('paid')} · ${t('price')}`}</span></div>
      <div class="nr21CardBody"><div class="nr21CardEyebrow">${esc(category)} · ${day}</div><h3>${esc(category)} · ${day}</h3>
        <button type="button" class="nr21Open" data-open-plan="${plan.id}">${isFree ? `🔓 ${t('view')}` : `👑 ${t('locked')}`} <span aria-hidden="true">⌄</span></button>
        <div class="nr21PlanContent" id="nr21-content-${plan.id}" hidden>
          ${isFree ? detailMarkup(plan) : `<div class="nr21Paywall"><div class="nr21Lock">🔒</div><h4>${isHindi() ? 'प्रीमियम प्लान' : 'Premium plan'}</h4><strong>₹99</strong><p>${isHindi() ? 'इस दिन का पूरा meal और exercise plan देखने के लिए unlock करें।' : 'Unlock to view the complete meals and movement guide for this day.'}</p><button type="button" class="nr21Unlock" data-unlock-plan="${plan.id}">${t('locked')}</button><p class="nr21PaymentNote">${t('payment')}</p></div>`}
        </div>
      </div>
    </article>`;
  }
  function render() {
    // The legacy app.js loadDietPlans() writes into #dietPlans.
    // Render the new library inside that exact container so the old cards cannot remain visible.
    const host = document.getElementById('dietPlans');
    if (!host) return;
    let root = document.getElementById('nrPlanLibrary');
    if (!root || root.parentElement !== host) {
      host.innerHTML = '';
      root = document.createElement('section');
      root.id = 'nrPlanLibrary';
      root.className = 'nrPlanLibrary';
      host.appendChild(root);
    }
    root.innerHTML = `<header class="nr21Head"><span>PLAN LIBRARY</span><h2>${t('title')}</h2><p>${t('sub')}</p></header>
      <div class="nr21CategoryGrid">
        <section class="nr21Category"><div class="nr21CategoryHead"><h3>🥬 ${t('veg')}</h3><span>1 ${t('free')} · 6 × ₹99</span></div><div class="nr21Cards">${plans.filter(p=>p.category==='veg').map(planCard).join('')}</div></section>
        <section class="nr21Category"><div class="nr21CategoryHead"><h3>🍗 ${t('nonveg')}</h3><span>1 ${t('free')} · 6 × ₹99</span></div><div class="nr21Cards">${plans.filter(p=>p.category==='nonveg').map(planCard).join('')}</div></section>
        <section class="nr21Category"><div class="nr21CategoryHead"><h3>🍽️ ${t('mixed')}</h3><span>1 ${t('free')} · 6 × ₹99</span></div><div class="nr21Cards">${plans.filter(p=>p.category==='mixed').map(planCard).join('')}</div></section>
      </div>
      <details class="nr21DailyGuide"><summary>🕒 ${t('timing')}</summary>
        <div class="nr21GuideGrid">
          <p><b>6:30–7:00 AM</b><span>${isHindi() ? 'उठना और पानी पीना' : 'Wake up and have some water'}</span></p>
          <p><b>7:15–8:00 AM</b><span>${isHindi() ? 'आरामदायक गतिविधि / व्यायाम' : 'Comfortable movement or exercise'}</span></p>
          <p><b>8:30–9:15 AM</b><span>${t('breakfast')}</span></p>
          <p><b>11:00–11:30 AM</b><span>${isHindi() ? 'फल या हल्का स्नैक' : 'Fruit or a light snack'}</span></p>
          <p><b>1:00–2:00 PM</b><span>${t('lunch')}</span></p>
          <p><b>4:30–5:00 PM</b><span>${t('snack')}</span></p>
          <p><b>7:30–8:30 PM</b><span>${t('dinner')}</span></p>
          <p><b>9:30–10:00 PM</b><span>${isHindi() ? 'आराम और नींद की तैयारी' : 'Wind down and prepare for sleep'}</span></p>
        </div>
      </details>
      <details class="nr21DailyGuide"><summary>🥗 ${t('important')}</summary>
        <ul>
          <li>${isHindi() ? 'थाली में सब्ज़ी/सलाद, प्रोटीन और अनाज का संतुलित मेल रखें।' : 'Aim for a balanced plate with vegetables or salad, a protein source and grains.'}</li>
          <li>${isHindi() ? 'खाने की मात्रा अपनी भूख और ज़रूरत के अनुसार रखें; भोजन न छोड़ें।' : 'Choose portions that suit your appetite and needs; do not skip meals.'}</li>
          <li>${isHindi() ? 'एलर्जी, पसंद और घर में उपलब्ध सामग्री के अनुसार बदलाव करें।' : 'Adapt meals for allergies, preferences and available ingredients.'}</li>
          <li>${isHindi() ? 'व्यायाम से पहले हल्का वार्म-अप और बाद में कूल-डाउन करें।' : 'Warm up gently before activity and cool down afterwards.'}</li>
          <li>${isHindi() ? 'यदि कोई मेडिकल कंडीशन या विशेष डाइट की ज़रूरत है, तो डॉक्टर/रजिस्टर्ड डाइटीशियन से सलाह लें।' : 'If you have a medical condition or special dietary needs, ask a doctor or registered dietitian for guidance.'}</li>
        </ul>
      </details>
      <p class="nr21Safety">${t('safety')}</p>`;
  }
  async function loadPlanImages() {
    if (window.__nr21ImagesLoading) return;
    window.__nr21ImagesLoading = true;
    await Promise.all(plans.map(async plan => {
      try {
        const query = imageQueryFor(plan);
        const response = await fetch(`/api/search-images?query=${encodeURIComponent(query)}&kind=food&per_page=12`);
        if (!response.ok) return;
        const data = await response.json();
        const candidates = Array.isArray(data.images) ? data.images : (data.image ? [data.image] : []);
        const image = candidates.find(url => url && !usedPlanImages.has(url)) || '';
        if (!image) return;
        usedPlanImages.add(image);
        planImages.set(plan.id, image);
        document.querySelectorAll(`.nr21Photo[data-plan-photo="${plan.id}"]`).forEach(img => {
          img.src = image;
          img.classList.add('isLoaded');
        });
      } catch (error) {
        console.warn('Plan photo lookup unavailable:', plan.id, error);
      }
    }));
  }
  async function loadExerciseGif(plan) {
    if (!plan || exerciseGifRequests.has(plan.id) || exerciseGifs.has(plan.id)) return;
    exerciseGifRequests.add(plan.id);
    try {
      const query = `${plan.exercise} exercise demonstration`;
      const response = await fetch(`/api/search-images?query=${encodeURIComponent(query)}&kind=exercise&per_page=5`);
      if (!response.ok) return;
      const data = await response.json();
      const candidates = Array.isArray(data.imageDetails) ? data.imageDetails : [];
      const gif = candidates.find(item => item && item.url && (!item.filetype || item.filetype.toLowerCase() === 'gif'));
      if (!gif) return;
      exerciseGifs.set(plan.id, gif);
      const content = document.getElementById(`nr21-content-${plan.id}`);
      const exerciseDetails = content?.querySelector('.nr21Inner');
      if (exerciseDetails) {
        const existing = exerciseDetails.querySelector('.nr21ExerciseMedia');
        if (!existing) {
          const note = exerciseDetails.querySelector('.nr21ExerciseMediaNote');
          if (note) note.outerHTML = `<figure class="nr21ExerciseMedia"><img src="${esc(gif.url)}" alt="${esc(plan.exercise)} demonstration" loading="lazy"><figcaption>${esc(gif.title || plan.exercise)}${gif.creator ? ` · ${esc(gif.creator)}` : ''}${gif.license ? ` · ${esc(gif.license.toUpperCase())}` : ''}${gif.pageUrl ? ` · <a href="${esc(gif.pageUrl)}" target="_blank" rel="noopener noreferrer">${isHindi() ? 'स्रोत / लाइसेंस' : 'Source / licence'}</a>` : ''}</figcaption></figure>`;
        }
      }
    } catch (error) {
      console.warn('Exercise GIF lookup unavailable:', plan.id, error);
    }
  }

  document.addEventListener('click', event => {
    const open = event.target.closest('[data-open-plan]');
    if (open) {
      const id = open.dataset.openPlan;
      const content = document.getElementById(`nr21-content-${id}`);
      if (!content) return;
      const wasOpen = !content.hidden;
      content.hidden = wasOpen;
      open.setAttribute('aria-expanded', String(!wasOpen));
      open.querySelector('span').textContent = wasOpen ? '⌄' : '⌃';
      if (!wasOpen) {
        const plan = plans.find(item => item.id === id);
        if (plan && plan.free) loadExerciseGif(plan);
      }
      return;
    }
    const unlock = event.target.closest('[data-unlock-plan]');
    if (unlock) {
      const card = unlock.closest('.nr21Card');
      const note = card?.querySelector('.nr21PaymentNote');
      if (note) note.textContent = t('payment');
    }
  });
  const style = document.createElement('style');
  style.id = 'nr21PlanLibraryStyles';
  style.textContent = `
    #nrPlanLibrary{margin:16px 0 22px;padding:0;color:var(--text,#26372b)}
    #nrPlanLibrary .nr21Head{padding:4px 2px 14px}
    #nrPlanLibrary .nr21Head>span{font-size:10px;font-weight:850;letter-spacing:1.4px;color:#438a62}
    #nrPlanLibrary .nr21Head h2{font-size:22px;margin:5px 0}
    #nrPlanLibrary .nr21Head p{font-size:13px;color:var(--muted,#718078);margin:0}
    #nrPlanLibrary .nr21Category{margin:14px 0 20px}
    #nrPlanLibrary .nr21CategoryHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}
    #nrPlanLibrary .nr21CategoryHead h3{font-size:17px;margin:0}
    #nrPlanLibrary .nr21CategoryHead span{font-size:11px;font-weight:750;color:#248454}
    #nrPlanLibrary .nr21Cards{display:grid;grid-template-columns:1fr;gap:12px}
    #nrPlanLibrary .nr21Card{overflow:hidden;border:1px solid var(--border,#dce8df);border-radius:17px;background:var(--card,#fff)}
    #nrPlanLibrary .nr21PhotoWrap{height:145px;position:relative;overflow:hidden;background:linear-gradient(135deg,#eaf5ed,#f8f3e8)}
    #nrPlanLibrary .nr21Photo{width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .2s}
    #nrPlanLibrary .nr21Photo.isLoaded{opacity:1}
    #nrPlanLibrary .nr21PhotoFallback{position:absolute;inset:0;display:grid;place-items:center;font-size:40px;pointer-events:none}
    #nrPlanLibrary .nr21Photo.isLoaded+.nr21PhotoFallback{display:none}
    #nrPlanLibrary .nr21Tier{position:absolute;top:10px;left:10px;padding:6px 10px;border-radius:20px;background:#fff;color:#1b7046;font-size:10px;font-weight:850;box-shadow:0 2px 8px #0002}
    #nrPlanLibrary .nr21CardBody{padding:13px}
    #nrPlanLibrary .nr21CardEyebrow{font-size:10px;color:var(--muted,#718078);font-weight:800;text-transform:uppercase;letter-spacing:.7px}
    #nrPlanLibrary .nr21Card h3{font-size:15px;margin:5px 0 10px}
    #nrPlanLibrary .nr21Open{width:100%;min-height:44px;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid var(--border,#dce8df);border-radius:11px;background:var(--soft,#f0f7f1);color:var(--text,#26372b);font:inherit;font-size:13px;font-weight:750}
    #nrPlanLibrary .nr21PlanContent{padding-top:10px}
    #nrPlanLibrary .nr21PlanContent[hidden]{display:none}
    #nrPlanLibrary .nr21Meta{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;font-size:11px;color:var(--muted,#718078);padding:7px 0}
    #nrPlanLibrary .nr21Meals{border:1px solid var(--border,#e1e9e3);border-radius:12px;padding:8px 11px}
    #nrPlanLibrary .nr21Meal{display:grid;gap:3px;padding:8px 0;border-bottom:1px solid var(--border,#e1e9e3);font-size:12px;line-height:1.5}
    #nrPlanLibrary .nr21Meal:last-child{border-bottom:0}
    #nrPlanLibrary .nr21Meal b{font-size:11px;color:#248454}
    #nrPlanLibrary .nr21Inner{margin-top:9px;padding:10px 11px;border:1px solid var(--border,#e1e9e3);border-radius:11px}
    #nrPlanLibrary .nr21Inner summary{cursor:pointer;font-size:12px;font-weight:800}
    #nrPlanLibrary .nr21Inner p,#nrPlanLibrary .nr21Inner li{font-size:12px;line-height:1.55}
    #nrPlanLibrary .nr21Inner h5{font-size:12px;margin:10px 0 5px}
    #nrPlanLibrary .nr21Inner ol,#nrPlanLibrary .nr21Inner ul{padding-left:20px}
    #nrPlanLibrary .nr21Hint{padding:9px;border-radius:9px;background:var(--soft,#f0f7f1)}
    #nrPlanLibrary .nr21Paywall{text-align:center;padding:14px;border-radius:12px;background:var(--soft,#f7f5ed)}
    #nrPlanLibrary .nr21Lock{font-size:28px}
    #nrPlanLibrary .nr21Paywall h4{margin:5px 0}
    #nrPlanLibrary .nr21Paywall strong{font-size:28px;color:#1b8551}
    #nrPlanLibrary .nr21Paywall p{font-size:11px;line-height:1.5;color:var(--muted,#718078)}
    #nrPlanLibrary .nr21Unlock{min-height:43px;padding:10px 14px;border:0;border-radius:11px;background:#188b55;color:#fff;font:inherit;font-weight:800}
    #nrPlanLibrary .nr21PaymentNote{margin-bottom:0!important}
    #nrPlanLibrary .nr21Safety{padding:12px;border-radius:12px;background:var(--soft,#f1f7f2);font-size:11px;line-height:1.55;color:var(--muted,#718078)}
    #nrPlanLibrary .nr21DailyGuide{margin:10px 0;padding:11px 12px;border:1px solid var(--border,#dce8df);border-radius:12px;background:var(--card,#fff)}
    #nrPlanLibrary .nr21DailyGuide summary{cursor:pointer;font-size:13px;font-weight:800}
    #nrPlanLibrary .nr21GuideGrid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}
    #nrPlanLibrary .nr21GuideGrid p{display:grid;gap:3px;margin:0;padding:9px;border-radius:9px;background:var(--soft,#f1f7f2);font-size:11px}
    #nrPlanLibrary .nr21GuideGrid span{color:var(--muted,#718078)}
    #nrPlanLibrary .nr21DailyGuide li{font-size:12px;line-height:1.5;margin:6px 0}
    #nrPlanLibrary .nr21ExerciseMedia{margin:10px 0;padding:8px;border:1px solid var(--border,#e1e9e3);border-radius:10px}
    #nrPlanLibrary .nr21ExerciseMedia img{display:block;width:100%;max-height:240px;object-fit:contain;border-radius:7px;background:#f4f4f4}
    #nrPlanLibrary .nr21ExerciseMedia figcaption{font-size:10px;line-height:1.5;color:var(--muted,#718078);margin-top:6px}
    #nrPlanLibrary .nr21ExerciseMedia a{color:inherit;text-decoration:underline}
    #nrPlanLibrary .nr21ExerciseMediaNote{font-size:11px;color:var(--muted,#718078)}
    @media(min-width:650px){#nrPlanLibrary .nr21Cards{grid-template-columns:repeat(2,minmax(0,1fr))}}
    body.dark #nrPlanLibrary .nr21Paywall{background:#29291f}
    body.dark #nrPlanLibrary .nr21Open{background:#1d3024;color:#e6f0e8;border-color:#405d48}
  `;
  if (!document.getElementById('nr21PlanLibraryStyles')) document.head.appendChild(style);
  // Re-apply the library after the legacy planner renderer runs on navigation
  // or language changes. This keeps existing navigation intact while replacing only
  // the old plan-card contents inside #dietPlans.
  const legacyLoadDietPlans = window.loadDietPlans;
  if (typeof legacyLoadDietPlans === 'function' && !legacyLoadDietPlans.__nrLibraryWrapped) {
    const wrappedLoadDietPlans = function (...args) {
      const result = legacyLoadDietPlans.apply(this, args);
      render();
      loadPlanImages();
      return result;
    };
    wrappedLoadDietPlans.__nrLibraryWrapped = true;
    window.loadDietPlans = wrappedLoadDietPlans;
  }
  render();
  loadPlanImages();
  document.addEventListener('rise-language-change', () => { render(); loadPlanImages(); });
  window.addEventListener('pageshow', () => { render(); loadPlanImages(); });
})();