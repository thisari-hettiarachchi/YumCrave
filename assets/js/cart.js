/**
 * cart: remembers dishes on this device. Choosing a branch and placing the
 * order is a demo: it shows how it would look, but sends nothing.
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
  const hint = cart.querySelector("[data-cart-hint]");
  const title = cart.querySelector("[data-cart-title]");
  const done = cart.querySelector("[data-cart-done]");
  const rider = done.querySelector("video");

  // Names, prices and pictures always come from the page, never from storage.
  const dishes = new Map([...document.querySelectorAll("[data-id][data-price]")].map((el) => [el.dataset.id, {
    name: el.querySelector(".item-name").textContent,
    price: Number(el.dataset.price),
    category: el.dataset.category || "burgers", // gives the row its colour
    image: el.querySelector("img").getAttribute("src")
  }]));

  // Times and charges come from the Order & Delivery tickets.
  const ticket = (name) => {
    const el = document.querySelector(`.ticket-${name}`);
    return {
      time: el.querySelector(".ticket-time").lastChild.data.trim(),
      charge: Number(el.querySelector("strong").textContent.replace(/\D/g, "")) // "Free" is 0
    };
  };

  const money = (amount) => `Rs. ${amount.toLocaleString("en-US")}`;
  const lines = new Map();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let ordered = false; // the panel is showing a placed order
  let inAir = 0; // dishes still on their way to the cart button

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

  // The number on the button only counts dishes that have landed.
  function showCount() {
    const pieces = [...lines.values()].reduce((sum, amount) => sum + amount, 0);
    const landed = Math.max(0, pieces - inAir);
    count.hidden = landed === 0;
    count.textContent = landed;
  }

  function render() {
    let pieces = 0;
    let sum = 0;
    lines.forEach((amount, id) => {
      pieces += amount;
      sum += amount * dishes.get(id).price;
    });

    list.replaceChildren(...[...lines].map(([id, amount]) => row(id, amount)));
    title.textContent = ordered ? "Thank You!" : "Your Cart";
    done.hidden = !ordered;
    empty.hidden = pieces > 0 || ordered;
    foot.hidden = pieces === 0;
    list.hidden = pieces === 0;
    const branch = foot.elements.branch.value;
    const pickup = foot.elements.way.value === "pickup";
    const { time, charge } = ticket(pickup ? "pickup" : branch || "colombo");
    if (branch || pickup) sum += charge;
    if (pickup) hint.textContent = `Free, ready in ${time}`;
    else hint.textContent = branch ? `Delivery ${money(charge)}, ${time}` : "Delivery charge depends on the branch";
    total.textContent = money(sum);
    showCount();
    openButton.setAttribute("aria-label", pieces ? `Open cart, ${pieces} ${pieces === 1 ? "item" : "items"}` : "Open cart, empty");
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(lines)));
    } catch (error) {
      // The cart still works until the page is closed.
    }
  }

  function openCart() {
    if (cart.open) return;
    if (ordered) {
      ordered = false;
      render();
    }
    cart.showModal();
  }

  function change(id, step) {
    const amount = Math.min(MAX, (lines.get(id) || 0) + step);
    if (amount > 0) lines.set(id, amount);
    else lines.delete(id);
    save();
    render();
    status.textContent = `${dishes.get(id).name}: ${Math.max(0, amount)} in cart`;
  }

  document.addEventListener("click", (event) => {
    const add = event.target.closest("[data-add]");
    if (!add) return;
    const dish = add.closest("[data-id]");
    const { id } = dish.dataset;
    if (lines.get(id) >= MAX) {
      say(add, `Max ${MAX}`);
      return;
    }

    const flight = fly(dish);
    change(id, 1);
    say(add, "Added", "is-added");
    flight.then(() => {
      if (dish.matches(".special")) openCart();
    });
  });

  // Shows a word on the button for a moment, without changing its width.
  const words = new WeakMap();
  function say(button, word, state) {
    const text = button.firstChild;
    const before = words.get(button);
    if (before) clearTimeout(before.timer);
    else button.style.minWidth = `${button.offsetWidth}px`;
    const label = before ? before.label : text.data;
    text.data = `${word} `;
    button.classList.toggle("is-added", state === "is-added");
    words.set(button, {
      label,
      timer: setTimeout(() => {
        text.data = label;
        button.style.minWidth = "";
        button.classList.remove("is-added");
        words.delete(button);
      }, 1500)
    });
  }

  // Throws a copy of the dish into the cart button. Resolves when it lands.
  async function fly(dish) {
    if (reduceMotion.matches || !dish.animate) return;
    inAir += 1;
    const color = getComputedStyle(dish).getPropertyValue("--card") || getComputedStyle(dish).backgroundColor;
    const pictures = [...dish.querySelectorAll("img")];
    try {
      await Promise.all(pictures.map((picture, i) => throwPicture(picture, i * 110)));
    } catch (error) {
      // The flight was cut short; the dish is in the cart all the same.
    }
    inAir -= 1;
    showCount();
    openButton.style.setProperty("--ring", color);
    openButton.classList.remove("is-catching");
    void openButton.offsetWidth; // restarts the animation
    openButton.classList.add("is-catching");
  }

  function throwPicture(picture, delay) {
    const from = picture.getBoundingClientRect();
    const to = openButton.getBoundingClientRect();
    const x = to.left + to.width / 2 - from.left - from.width / 2;
    const y = to.top + to.height / 2 - from.top - from.height / 2;
    const small = 36 / Math.max(from.width, from.height);
    const lift = Math.min(90, from.height * 0.4);
    const spin = x < 0 ? -1 : 1;

    // The outer box moves sideways and the picture up, each at its own pace.
    // Together that makes a curve.
    const box = document.createElement("div");
    const copy = picture.cloneNode();
    box.className = "cart-flight";
    box.setAttribute("aria-hidden", "true");
    copy.removeAttribute("loading");
    Object.assign(box.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
    box.append(copy);
    document.body.append(box);

    const timing = { duration: 850, delay, fill: "both" };
    box.animate([
      { transform: "none", easing: "cubic-bezier(0.5, 0, 0.75, 0.6)" },
      { transform: `translateX(${x}px)` }
    ], timing);
    const flight = copy.animate([
      { transform: "none", easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
      { offset: 0.3, transform: `translateY(${-lift}px) rotate(${spin * -14}deg) scale(0.86)`, easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
      { transform: `translateY(${y}px) rotate(${spin * 50}deg) scale(${small})` }
    ], timing);

    // A fresh one is served in its place.
    picture.animate([{ opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1 }], {
      duration: 600, delay: delay + 350, fill: "backwards", easing: "cubic-bezier(0.16, 1, 0.3, 1)"
    });

    return flight.finished.finally(() => box.remove());
  }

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

  foot.addEventListener("change", render);

  foot.addEventListener("submit", (event) => {
    event.preventDefault();
    const branch = foot.elements.branch.value;
    if (!branch) {
      hint.textContent = "Choose a branch first.";
      foot.elements.branch[0].focus();
      return;
    }

    const pickup = foot.elements.way.value === "pickup";
    const name = document.querySelector(`.branch-${branch} .branch-city`).textContent;
    const pieces = [...lines.values()].reduce((sum, amount) => sum + amount, 0);
    const fill = (key, text) => { done.querySelector(`[data-done-${key}]`).textContent = text; };

    fill("number", `Demo order YC-${Math.floor(1000 + Math.random() * 9000)}`);
    fill("where", pickup ? `Pickup in ${name}` : `Delivery in ${name}`);
    fill("time", ticket(pickup ? "pickup" : branch).time);
    fill("items", `${pieces} ${pieces === 1 ? "item" : "items"}`);
    fill("total", total.textContent);
    done.dataset.branch = branch;
    done.classList.toggle("is-pickup", pickup);

    lines.clear();
    save();
    ordered = true;
    render();
    title.focus();
    status.textContent = "Demo order placed";
    if (!pickup && !reduceMotion.matches) {
      rider.currentTime = 0;
      rider.play().catch(() => {}); // the still shows the rider too
    }
  });

  openButton.addEventListener("click", openCart);
  cart.addEventListener("click", (event) => {
    if (event.target === cart) {
      const { left, right, top, bottom } = cart.getBoundingClientRect();
      const inside = event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
      if (!inside) cart.close();
    } else if (event.target.closest("[data-cart-close]")) cart.close();
  });

  render();

})();
