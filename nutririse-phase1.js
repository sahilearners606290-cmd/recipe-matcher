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
