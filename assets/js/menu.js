/**
 * menu cards: filter by category, deal them out on scroll, tilt under the mouse
 */

(function () {

  const list = document.querySelector("[data-items]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!list) return;

  const items = [...list.children];
  const filters = document.querySelector("[data-filters]");
  let deal = () => {};

  const title = document.querySelector("[data-list-title]");
  const showAll = document.querySelector("[data-show-all]");

  const matches = (item, category) => {
    if (category === "all") return true;
    if (category === "popular") return "popular" in item.dataset;
    return item.dataset.category === category;
  };

  function show(category) {
    let name = "Full Menu";

    [...filters.children].forEach((button) => {
      const chosen = button.dataset.filter === category;
      button.setAttribute("aria-pressed", String(chosen));
      if (!chosen) return;
      name = button.querySelector(".category-name").textContent;
      // On phones the tiles scroll sideways, so bring the chosen one into view.
      const left = button.offsetLeft - (filters.clientWidth - button.offsetWidth) / 2;
      filters.scrollTo({ left, behavior: reduceMotion.matches ? "auto" : "smooth" });
    });

    title.textContent = category === "popular" ? "Popular Picks" : name;
    showAll.hidden = category === "all";
    items.forEach((item) => { item.hidden = !matches(item, category); });
    deal();
  }

  function goToList() {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "start" });
  }

  // search.js asks for a list of dishes instead of a category.
  document.addEventListener("menu:show", (event) => {
    const { name, ids } = event.detail;
    [...filters.children].forEach((button) => button.setAttribute("aria-pressed", "false"));
    title.textContent = name;
    showAll.hidden = false;
    items.forEach((item) => { item.hidden = !ids.includes(item.dataset.id); });
    deal();
    goToList();
  });

  [...filters.children].forEach((button) => {
    const total = items.filter((item) => matches(item, button.dataset.filter)).length;
    button.querySelector("[data-count]").textContent = `${total} ${total === 1 ? "item" : "items"}`;
  });

  filters.hidden = false;
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button && button.getAttribute("aria-pressed") !== "true") show(button.dataset.filter);
  });

  showAll.addEventListener("click", () => {
    show("all");
    goToList();
  });

  // Links elsewhere on the page can open one category.
  document.querySelectorAll("[data-show]").forEach((link) => {
    link.addEventListener("click", () => show(link.dataset.show));
  });

  show("popular");

  if (reduceMotion.matches || !("IntersectionObserver" in window)) return;

  const TILT = 9; // degrees at the edge of a card

  /** Works out where the pile is, as seen from each card. */
  function measure() {
    const middle = list.clientWidth / 2;
    let row = -1;
    let turn = 0;

    let place = 0;

    items.filter((item) => !item.hidden).forEach((item) => {
      item.style.setProperty("--i", place++);
      turn = item.offsetTop === row ? turn + 1 : 0;
      row = item.offsetTop;

      const fromX = middle - (item.offsetLeft - list.offsetLeft + item.offsetWidth / 2);
      item.style.setProperty("--turn", turn);
      item.style.setProperty("--from-x", `${Math.round(fromX)}px`);
      item.style.setProperty("--from-r", `${(turn - 1) * 7}deg`);
    });
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.2 });

  /** Puts the visible cards back on the pile and deals them again. */
  deal = () => {
    items.forEach((item) => {
      observer.unobserve(item);
      item.classList.remove("is-in");
    });
    measure();
    items.filter((item) => !item.hidden).forEach((item) => observer.observe(item));
  };

  list.classList.add("is-ready");
  deal();
  window.addEventListener("resize", measure);

  if (!window.matchMedia("(hover: hover)").matches) return;

  list.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".item-deal");
    if (!card) return;

    // Measured on the wrapper, which does not tilt, so the card never jitters.
    const rect = card.getBoundingClientRect();
    const x = Math.min(0.5, Math.max(-0.5, (event.clientX - rect.left) / rect.width - 0.5));
    const y = Math.min(0.5, Math.max(-0.5, (event.clientY - rect.top) / rect.height - 0.5));
    const tilt = card.offsetWidth > 700 ? TILT / 3 : TILT;
    card.style.setProperty("--tilt-x", `${(-y * 2 * tilt).toFixed(2)}deg`);
    card.style.setProperty("--tilt-y", `${(x * 2 * tilt).toFixed(2)}deg`);
  });

  items.forEach((item) => {
    item.addEventListener("pointerleave", () => {
      const card = item.querySelector(".item-deal");
      card.style.removeProperty("--tilt-x");
      card.style.removeProperty("--tilt-y");
    });
  });

})();
