/**
 * search: lists matching dishes while typing. Choosing one, or pressing Enter,
 * shows the matches in the menu.
 */

(function () {

  const form = document.querySelector("[data-search]");
  const toggle = document.querySelector("[data-search-btn]");
  if (!form || !toggle) return;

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

  /** Every word has to match. Dishes with the words in their name come first. */
  function find(query) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const inName = (dish) => words.every((word) => dish.title.includes(word));
    return dishes
      .filter((dish) => words.every((word) => dish.words.includes(word)))
      .sort((a, b) => inName(b) - inName(a));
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
    const found = find(query);
    panel.hidden = !query;
    status.textContent = found.length
      ? `${found.length} ${found.length === 1 ? "dish" : "dishes"}`
      : `No dish matches “${query}”. Try burger, pizza or mint.`;
    results.replaceChildren(...found.map(row));
  }

  function setOpen(open) {
    form.classList.toggle("hidden", !open);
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
    const found = find(query);
    if (found.length) showInMenu(`Results for “${query}”`, found.map((dish) => dish.id));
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
