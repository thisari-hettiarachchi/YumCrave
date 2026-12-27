/**
 * why: opens the panel people point at or press. Side by side only one is open;
 * stacked on small screens each one opens and closes by itself, so nothing
 * jumps away from under the finger.
 */

(function () {

  const list = document.querySelector("[data-why]");
  if (!list) return;

  const cards = [...list.children];
  const sideBySide = window.matchMedia("(min-width: 900px)");

  function set(card, open) {
    card.classList.toggle("is-open", open);
    card.querySelector("button").setAttribute("aria-expanded", String(open));
  }

  function showOnly(card) {
    cards.forEach((other) => set(other, other === card));
  }

  cards.forEach((card) => {
    card.querySelector("button").addEventListener("click", () => {
      if (sideBySide.matches) showOnly(card);
      else set(card, !card.classList.contains("is-open"));
    });

    card.addEventListener("pointerenter", (event) => {
      if (event.pointerType === "mouse" && sideBySide.matches) showOnly(card);
    });
  });

  sideBySide.addEventListener("change", () => showOnly(cards.find((card) => card.classList.contains("is-open")) || cards[0]));

  showOnly(cards[0]);
  list.classList.add("is-live");

})();
