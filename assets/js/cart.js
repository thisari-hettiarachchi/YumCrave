/**
 * cart: remembers dishes on this device. There is no online checkout, so the
 * panel ends with calling a branch.
 */

(function () {

  const cart = document.querySelector("[data-cart]");
  if (!cart || !cart.showModal) return;

  const KEY = "yumcrave-cart";
  const MAX = 20; // of one dish

  const openButton = document.querySelector("[data-cart-open]");
  const count = document.querySelector("[data-cart-count]");
  const status = document.querySelector("[data-cart-status]");
  const list = cart.querySelector("[data-cart-list]");
  const empty = cart.querySelector("[data-cart-empty]");
  const foot = cart.querySelector("[data-cart-foot]");
  const total = cart.querySelector("[data-cart-total]");

  // Names, prices and pictures always come from the page, never from storage.
  const dishes = new Map([...document.querySelectorAll("[data-id][data-price]")].map((el) => [el.dataset.id, {
    name: el.querySelector(".item-name").textContent,
    price: Number(el.dataset.price),
    category: el.dataset.category || "burgers", // gives the row its colour
    image: el.querySelector("img").getAttribute("src")
  }]));

  const money = (amount) => `Rs. ${amount.toLocaleString("en-US")}`;
  const lines = new Map();

  try {
    Object.entries(JSON.parse(localStorage.getItem(KEY)) || {}).forEach(([id, amount]) => {
      if (dishes.has(id) && Number.isInteger(amount) && amount > 0) lines.set(id, Math.min(MAX, amount));
    });
  } catch (error) {
    // Storage is blocked or damaged: start with an empty cart.
  }

  function row(id, amount) {
    const dish = dishes.get(id);
    const item = document.createElement("li");
    item.className = "cart-item";
    item.dataset.line = id;
    item.dataset.category = dish.category;
    item.innerHTML = `<div class="cart-dish"><img alt=""></div><h3></h3><p></p>
      <div class="cart-qty"><button type="button" data-step="-1"><ion-icon aria-hidden="true"></ion-icon></button><span></span><button type="button" data-step="1"><ion-icon name="add-outline" aria-hidden="true"></ion-icon></button></div>`;
    item.querySelector("img").src = dish.image;
    item.querySelector("h3").textContent = dish.name;
    item.querySelector("span").textContent = amount;
    item.querySelector("p").textContent = money(dish.price * amount);
    const [less, more] = item.querySelectorAll("button");
    less.setAttribute("aria-label", amount > 1 ? `One less ${dish.name}` : `Remove ${dish.name}`);
    less.firstElementChild.setAttribute("name", amount > 1 ? "remove-outline" : "trash-outline");
    more.setAttribute("aria-label", `One more ${dish.name}`);
    more.disabled = amount >= MAX;
    return item;
  }

  function render() {
    let pieces = 0;
    let sum = 0;
    lines.forEach((amount, id) => {
      pieces += amount;
      sum += amount * dishes.get(id).price;
    });

    list.replaceChildren(...[...lines].map(([id, amount]) => row(id, amount)));
    empty.hidden = pieces > 0;
    foot.hidden = pieces === 0;
    list.hidden = pieces === 0;
    total.textContent = money(sum);
    count.hidden = pieces === 0;
    count.textContent = pieces;
    openButton.setAttribute("aria-label", pieces ? `Open cart, ${pieces} ${pieces === 1 ? "item" : "items"}` : "Open cart, empty");
  }

  function change(id, step) {
    const amount = Math.min(MAX, (lines.get(id) || 0) + step);
    if (amount > 0) lines.set(id, amount);
    else lines.delete(id);
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(lines)));
    } catch (error) {
      // The cart still works until the page is closed.
    }
    render();
    status.textContent = `${dishes.get(id).name}: ${Math.max(0, amount)} in cart`;
  }

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (!add) return;
    change(add.closest("[data-id]").dataset.id, 1);
    count.classList.remove("is-bumped");
    void count.offsetWidth; // restarts the animation
    count.classList.add("is-bumped");
    if (add.closest(".special")) cart.showModal();
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button) return;
    const { line } = button.closest("[data-line]").dataset;
    const { step } = button.dataset;
    change(line, Number(step));
    // The rows are new, so put the keyboard back where it was.
    const again = list.querySelector(`[data-line="${line}"] [data-step="${step}"]:not(:disabled)`);
    (again || cart.querySelector("button[data-cart-close]")).focus();
  });

  openButton.addEventListener("click", () => cart.showModal());
  cart.addEventListener("click", (event) => {
    if (event.target === cart) {
      const { left, right, top, bottom } = cart.getBoundingClientRect();
      const inside = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
      if (!inside) cart.close();
    } else if (event.target.closest("[data-cart-close]")) cart.close();
  });

  render();

})();
