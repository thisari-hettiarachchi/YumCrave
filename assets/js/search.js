/**
 * search: lists matching dishes while typing. Choosing one, or pressing Enter,
 * shows the matches in the menu.
 */

(function () {

  const form = document.querySelector("[data-search]");
  const toggle = document.querySelector("[data-search-btn]");
  if (!form || !toggle) return;

  const header = form.closest("[data-header]");
  const icon = toggle.querySelector("ion-icon");
  const input = form.querySelector("[data-search-input]");
  const panel = form.querySelector("[data-search-panel]");
  const status = form.querySelector("[data-search-status]");
  const results = form.querySelector("[data-search-results]");

  const dishes = [...document.querySelectorAll("[data-items] [data-id]")].map((item) => {
    const name = item.querySelector(".item-name").textContent;
    return {
      id: item.dataset.id,
      name,
      price: item.querySelector(".item-price").textContent.trim(),
      image: item.querySelector("img").getAttribute("src"),
      title: name.toLowerCase(),
      words: `${name} ${item.querySelector(".item-text").textContent} ${item.dataset.category}`.toLowerCase()
    };
  });

  /** Spellings that sound the same count as the same: kookie, cookie. */
  const simplify = (text) => text.replace(/ph/g, "f").replace(/k/g, "c");

  /**
   * Counts the typing mistakes between a typed word and a menu word: a wrong,
   * missing or extra letter, or two letters swapped. Longer words may still be
   * unfinished, so they are compared with the start of the menu word.
   */
  function mistakes(typed, word) {
    let before = [];
    let last = Array.from({ length: word.length + 1 }, (_, i) => i);
    for (let i = 1; i <= typed.length; i++) {
      const row = [i];
      for (let j = 1; j <= word.length; j++) {
        const same = typed[i - 1] === word[j - 1];
        row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (same ? 0 : 1));
        const swapped = i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1];
        if (swapped) row[j] = Math.min(row[j], before[j - 2] + 1);
      }
      before = last;
      last = row;
    }
    return typed.length > 4 ? Math.min(...last) : last[word.length];
  }

  /** 0 for a match, 1 or 2 for a near miss, Infinity for no match. */
  function distance(typed, dish) {
    if (dish.words.includes(typed)) return 0;
    if (typed.length < 4) return Infinity; // too short to guess
    const allowed = typed.length < 7 ? 1 : 2;
    const simple = simplify(typed);
    const closest = Math.min(...dish.words.match(/[a-z]+/g).map(simplify)
      .filter((word) => word[0] === simple[0])
      // Four letters with one wrong is usually another word: rice is not rich.
      .filter((word) => simple.length > 4 || word.length !== simple.length)
      .map((word) => mistakes(simple, word)));
    return closest <= allowed ? Math.max(1, closest) : Infinity;
  }

  /**
   * Every word has to match. Only the closest dishes are kept, so near misses
   * show up only when nothing matches exactly. Matches in the name come first.
   */
  function find(query) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return { found: [], exact: true };

    const scored = dishes.map((dish) => ({
      dish,
      score: words.reduce((sum, word) => sum + distance(word, dish), 0)
    }));
    const best = Math.min(...scored.map(({ score }) => score));
    // "late" is inside "chocolate", but may well be a mistyped "latte".
    const startsWord = (dish) => words.every((word) => ` ${dish.words}`.includes(` ${word}`));
    const limit = best === 0 && !dishes.some(startsWord) ? 1 : best;
    const inName = (dish) => words.every((word) => distance(word, { words: dish.title }) < Infinity);

    // A search for "latte" should list the latte before the platter.
    const rank = (dish) => inName(dish) + (inName(dish) && startsWord(dish));

    return {
      found: best === Infinity ? [] : scored
        .filter(({ score }) => score <= limit)
        .map(({ dish }) => dish)
        .sort((a, b) => rank(b) - rank(a)),
      exact: best === 0
    };
  }

  function row(dish) {
    const item = document.createElement("li");
    item.className = "search-result";
    item.dataset.id = dish.id;
    item.innerHTML = `<button type="button" class="search-dish"><img alt=""><strong></strong><span></span></button>
      <button type="button" class="search-add" data-add>+</button>`;
    item.querySelector("img").src = dish.image;
    item.querySelector("strong").textContent = dish.name;
    item.querySelector("span").textContent = dish.price;
    item.querySelector(".search-add").setAttribute("aria-label", `Add ${dish.name} to cart`);
    return item;
  }

  function render() {
    const query = input.value.trim();
    const { found, exact } = find(query);
    const total = `${found.length} ${found.length === 1 ? "dish" : "dishes"}`;
    panel.hidden = !query;
    status.textContent = found.length
      ? `${exact ? "" : "Closest match: "}${total}`
      : `No dish matches “${query}”. Try burger, pizza or mint.`;
    results.replaceChildren(...found.map(row));
  }

  function setOpen(open) {
    // The full-screen menu would cover the results. It closes first, because
    // its click would count as one outside an open search box.
    if (open) document.querySelector("[data-menu-toggle-btn].active")?.click();
    form.classList.toggle("hidden", !open);
    header.classList.toggle("searching", open);
    icon.setAttribute("name", open ? "close-outline" : "search-outline");
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      input.focus();
      return;
    }
    input.value = "";
    render();
  }

  function showInMenu(name, ids) {
    setOpen(false);
    document.dispatchEvent(new CustomEvent("menu:show", { detail: { name, ids } }));
  }

  toggle.addEventListener("click", () => setOpen(form.classList.contains("hidden")));
  input.addEventListener("input", render);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = input.value.trim();
    const { found, exact } = find(query);
    if (found.length) showInMenu(`${exact ? "Results for" : "Closest to"} “${query}”`, found.map((dish) => dish.id));
  });

  results.addEventListener("click", (event) => {
    const button = event.target.closest(".search-dish");
    if (!button) return;
    const { id } = button.closest("[data-id]").dataset;
    showInMenu(dishes.find((dish) => dish.id === id).name, [id]);
  });

  form.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    setOpen(false);
    toggle.focus();
  });

  document.addEventListener("click", (event) => {
    if (form.classList.contains("hidden")) return;
    if (!form.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });

})();
