/* NutriRise Plan Library — additive module.
   Built from Recipe Matcher 30-Day Diet & Fitness Guide.
   General balanced meal ideas only; not a medical or weight-change prescription. */
(() => {
  'use strict';
  if (window.__nutriRisePlanLibraryLoaded) return;
  window.__nutriRisePlanLibraryLoaded = true;

  const plans = [
    {
      id: 'free-veg-balanced', tier: 'free', title: '7-Day Vegetarian Balance', hi: '7 दिन का शाकाहारी संतुलित प्लान',
      subtitle: 'Simple Indian vegetarian meals with everyday ingredients.', hiSubtitle: 'आसान भारतीय शाकाहारी भोजन और रोज़ मिलने वाली सामग्री।',
      meals: [
        ['Oats with milk and banana','Seasonal fruit','Rajma, rice, curd and vegetables','Roasted chana','Roti, dal and mixed vegetables'],
        ['Besan chilla with curd','Fruit','Chole, rice and cucumber raita','Makhana','Roti, soya curry and vegetables'],
        ['Vegetable poha with peanuts','Curd and fruit','Dal khichdi, paneer and salad','Whole-wheat toast with hummus','Roti, mixed dal and sabzi'],
        ['Paneer paratha with curd','Seasonal fruit','Chana dal, rice and vegetables','Yogurt','Roti with tofu or paneer curry'],
        ['Idli and sambar','Sprouts chaat','Vegetable pulao, raita and dal','Fruit','Roti, kala chana and vegetables'],
        ['Paneer sandwich','Yogurt and fruit','Lobia or rajma, rice and vegetables','Fruit','Roti, dal and paneer/tofu tikka'],
        ['Dalia with milk and fruit','Roasted gram and fruit','Roti, dal, sabzi and curd','Homemade smoothie','Vegetable khichdi with tofu/paneer']
      ]
    },
    {
      id: 'free-nonveg-balanced', tier: 'free', title: '7-Day Non-Vegetarian Balance', hi: '7 दिन का नॉन-वेज संतुलित प्लान',
      subtitle: 'Balanced meals with optional egg, chicken or fish.', hiSubtitle: 'अंडा, चिकन या मछली के विकल्पों के साथ संतुलित भोजन।',
      meals: [
        ['Oats with milk and banana','Boiled eggs and fruit','Chicken curry, rice and vegetables','Yogurt and banana','Roti, dal and egg bhurji'],
        ['Egg omelette and toast','Milk and dates','Chole, rice and raita','Fruit','Roti, grilled chicken and vegetables'],
        ['Poha with boiled eggs','Curd and fruit','Dal khichdi with chicken side','Toast with hummus','Roti, fish curry and vegetables'],
        ['Egg or paneer paratha with curd','Fruit and makhana','Chicken pulao and raita','Milk or yogurt with fruit','Roti, dal and egg curry'],
        ['Idli-sambar with eggs','Sprouts chaat','Rice, fish curry and vegetables','Yogurt and fruit','Roti with chicken/egg curry'],
        ['Egg sandwich','Yogurt and fruit','Rajma, rice and chicken side','Boiled eggs and fruit','Roti, dal and grilled fish/chicken'],
        ['Dalia with milk and fruit','Roasted gram and fruit','Roti, dal and chicken/egg curry','Homemade smoothie','Vegetable khichdi with egg/paneer']
      ]
    },
    {
      id: 'free-mixed-balanced', tier: 'free', title: '7-Day Flexible Everyday Plan', hi: '7 दिन का फ्लेक्सिबल रोज़ाना प्लान',
      subtitle: 'Mix vegetarian and non-vegetarian choices; swap based on preference.', hiSubtitle: 'पसंद के अनुसार शाकाहारी और नॉन-वेज विकल्प बदलें।',
      meals: [
        ['Vegetable oats with curd','Seasonal fruit','Roti, dal, sabzi and salad','Roasted chana','Rice, paneer/tofu and vegetables'],
        ['Besan chilla with curd','Fruit and nuts if safe','Rajma rice and salad','Sprouts chaat','Roti, mixed dal and sabzi'],
        ['Idli-sambar','Buttermilk and fruit','Roti, chana dal and vegetables','Makhana','Khichdi and curd'],
        ['Poha with curd','Fruit','Rice, dal, sabzi and salad','Yogurt','Roti, paneer/tofu bhurji'],
        ['Dalia with milk or fortified soy','Roasted gram','Roti, chole and salad','Fruit','Rice, dal and vegetables'],
        ['Paneer or egg sandwich','Fruit and yogurt','Roti, dal, sabzi and curd','Sprouts chaat','Vegetable pulao and raita'],
        ['Moong chilla','Fruit','Rice, rajma and salad','Makhana','Roti, mixed vegetables and dal']
      ]
    }
  ];

  const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  const hiDays = ['सोमवार','मंगलवार','बुधवार','गुरुवार','शुक्रवार','शनिवार','रविवार'];
  const mealLabels = ['Breakfast','Morning snack','Lunch','Evening snack','Dinner'];
  const hiMealLabels = ['नाश्ता','सुबह का स्नैक','दोपहर का भोजन','शाम का स्नैक','रात का भोजन'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const isHindi = () => (window.currentLanguage || localStorage.getItem('language') || 'en') === 'hi';

  const premiumDays = Array.from({length:30}, (_,i) => ({
    day: i + 1,
    week: Math.floor(i/7) + 1,
    note: i < 7 ? 'Start with familiar meals and a comfortable routine.' : i < 14 ? 'Repeat the template with seasonal ingredient swaps.' : i < 21 ? 'Keep variety and make room for preferred family meals.' : i < 28 ? 'Continue only habits that feel practical and comfortable.' : 'Review preferences and plan the next month.',
    activity: ['Comfortable walk or relaxed outdoor play','Gentle mobility or stretching','Optional easy cycling or dancing','Recovery day; normal daily movement','Comfortable walk with a family member','Choose an enjoyable activity','Rest and recovery'][i % 7]
  }));

  function cardMarkup(plan, premium) {
    const hi = isHindi();
    const title = hi && plan.hi ? plan.hi : plan.title;
    const subtitle = hi && plan.hiSubtitle ? plan.hiSubtitle : plan.subtitle;
    const planBody = premium ? premiumMarkup() : weeklyMarkup(plan);
    return `<article class="nrPlanLibraryCard ${premium ? 'nrPlanLibraryPremium' : ''}">
      <div class="nrPlanLibraryTop"><span class="nrPlanLibraryTag">${premium ? (hi ? 'प्रीमियम' : 'PREMIUM') : (hi ? 'फ्री प्लान' : 'FREE PLAN')}</span>${premium ? '<span class="nrPlanLibraryPrice">₹199 / month</span>' : ''}</div>
      <h3>${esc(title)}</h3><p>${esc(subtitle)}</p>
      <details><summary>${hi ? 'प्लान देखें' : 'View plan'}</summary>${planBody}</details>
      ${premium ? `<p class="nrPlanLibraryNote">${hi ? 'प्रीमियम कंटेंट का प्रीव्यू। भुगतान सुविधा अभी सक्रिय नहीं है।' : 'Premium content preview. Checkout is not active yet.'}</p>` : ''}
    </article>`;
  }

  function weeklyMarkup(plan) {
    const hi = isHindi();
    return `<div class="nrPlanLibraryWeek">${plan.meals.map((meals,i) => `<section><h4>${hi ? hiDays[i] : days[i]}</h4><ul>${meals.map((meal,j) => `<li><b>${hi ? hiMealLabels[j] : mealLabels[j]}:</b> ${esc(meal)}</li>`).join('')}</ul></section>`).join('')}</div>`;
  }

  function premiumMarkup() {
    const hi = isHindi();
    const base = plans[2];
    return `<p>${hi ? 'इस 30-दिन के प्लान में PDF के साप्ताहिक मेनू टेम्पलेट को मौसमी बदलावों के साथ दोहराया गया है।' : 'This 30-day plan rotates the guide’s balanced weekly menu template with seasonal swaps.'}</p>
      <div class="nrPlanLibraryWeek">${premiumDays.map(d => `<section><h4>${hi ? `दिन ${d.day}` : `Day ${d.day}`}</h4><p>${esc(base.meals[(d.day-1)%7][0])} · ${esc(base.meals[(d.day-1)%7][2])} · ${esc(base.meals[(d.day-1)%7][4])}</p><small>${hi ? 'गतिविधि' : 'Activity'}: ${esc(d.activity)}</small></section>`).join('')}</div>
      <h4>${hi ? 'साप्ताहिक समीक्षा' : 'Weekly review'}</h4><p>${hi ? 'भोजन की पसंद, उपलब्ध सामग्री, आराम और दिनचर्या की सुविधा पर विचार करें।' : 'Review food preferences, available ingredients, comfort and routine practicality.'}</p>`;
  }

  function render() {
    const host = document.getElementById('dietPage');
    if (!host) return;
    let root = document.getElementById('nrPlanLibrary');
    if (!root) { root = document.createElement('section'); root.id = 'nrPlanLibrary'; root.className = 'nrPlanLibrary'; host.insertBefore(root, host.firstChild); }
    const hi = isHindi();
    root.innerHTML = `<div class="nrPlanLibraryHead"><div><span>${hi ? 'प्लान लाइब्रेरी' : 'PLAN LIBRARY'}</span><h2>${hi ? 'अपना प्लान चुनें' : 'Choose your plan'}</h2><p>${hi ? '3 मुफ्त प्लान और एक 30-दिन का प्रीमियम प्लान।' : '3 free plans plus a 30-day premium plan.'}</p></div></div>
      <div class="nrPlanLibraryGrid">${plans.map(p => cardMarkup(p,false)).join('')}${cardMarkup({title:'30-Day Balanced Routine',hi:'30 दिन का संतुलित रूटीन',subtitle:'Meal variety, grocery guidance and gentle activity ideas.',hiSubtitle:'भोजन में विविधता, किराना गाइड और हल्की गतिविधि के सुझाव।'},true)}</div>
      <p class="nrPlanLibrarySafety">${hi ? 'ये सामान्य भोजन और गतिविधि के विचार हैं, चिकित्सा सलाह या वजन बदलने का प्लान नहीं। अपनी भूख, पसंद, एलर्जी और परिवार की भोजन परंपराओं का ध्यान रखें।' : 'General meal and activity ideas only—not medical advice or a weight-change plan. Consider appetite, preferences, allergies and family food practices.'}</p>`;
  }

  const style = document.createElement('style');
  style.textContent = `
  #nrPlanLibrary{margin:16px 0 22px;padding:16px;border:1px solid var(--border,#dce8df);border-radius:20px;background:var(--card,#fff);color:var(--text,#26372b)}
  #nrPlanLibrary .nrPlanLibraryHead span{font-size:10px;font-weight:800;letter-spacing:1.2px;color:var(--muted,#718078)}
  #nrPlanLibrary .nrPlanLibraryHead h2{font-size:21px;margin:5px 0 3px}#nrPlanLibrary .nrPlanLibraryHead p{font-size:13px;color:var(--muted,#718078);margin:0 0 14px}
  #nrPlanLibrary .nrPlanLibraryGrid{display:grid;grid-template-columns:1fr;gap:11px}
  #nrPlanLibrary .nrPlanLibraryCard{border:1px solid var(--border,#dce8df);border-radius:15px;padding:13px;background:var(--surface,#fff)}
  #nrPlanLibrary .nrPlanLibraryPremium{background:linear-gradient(135deg,#fffaf0,#f4f8ed);border-color:#d9cb91}
  #nrPlanLibrary .nrPlanLibraryTop{display:flex;justify-content:space-between;align-items:center;gap:8px}
  #nrPlanLibrary .nrPlanLibraryTag{font-size:10px;font-weight:800;letter-spacing:.7px;color:#168653}
  #nrPlanLibrary .nrPlanLibraryPrice{font-size:12px;font-weight:800;color:#5b4b16}
  #nrPlanLibrary h3{font-size:16px;margin:8px 0 4px}#nrPlanLibrary .nrPlanLibraryCard>p{font-size:12px;line-height:1.5;color:var(--muted,#718078);margin:0 0 10px}
  #nrPlanLibrary details{border-top:1px solid var(--border,#e3e9e4);padding-top:9px}#nrPlanLibrary summary{font-weight:750;font-size:13px;cursor:pointer;padding:5px 0}
  #nrPlanLibrary .nrPlanLibraryWeek{display:grid;gap:8px;margin-top:10px}#nrPlanLibrary .nrPlanLibraryWeek section{padding:10px;border-radius:11px;background:var(--soft,#f3f8f4)}
  #nrPlanLibrary .nrPlanLibraryWeek h4{font-size:13px;margin:0 0 6px}#nrPlanLibrary .nrPlanLibraryWeek ul{padding-left:18px;margin:0}#nrPlanLibrary .nrPlanLibraryWeek li,#nrPlanLibrary .nrPlanLibraryWeek p{font-size:12px;line-height:1.5;margin:4px 0}
  #nrPlanLibrary .nrPlanLibraryWeek small{font-size:11px;color:var(--muted,#718078)}#nrPlanLibrary .nrPlanLibraryNote{margin-top:8px!important}
  #nrPlanLibrary .nrPlanLibrarySafety{font-size:11px;line-height:1.5;color:var(--muted,#718078);margin:13px 0 0}
  @media(min-width:700px){#nrPlanLibrary .nrPlanLibraryGrid{grid-template-columns:repeat(2,minmax(0,1fr))}#nrPlanLibrary .nrPlanLibraryWeek{grid-template-columns:repeat(2,minmax(0,1fr))}}
  body.dark #nrPlanLibrary .nrPlanLibraryPremium{background:#302d20;border-color:#665c35}
  `;
  document.head.appendChild(style);
  render();
  document.addEventListener('rise-language-change', render);
  window.addEventListener('storage', e => { if (e.key === 'language') render(); });
})();
