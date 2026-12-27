/**
 * reviews: the cards keep moving to the left. They stop under the mouse, while
 * a finger drags them, off screen, and with the pause button.
 */

(function () {

  const strip = document.querySelector("[data-reviews]");
  const pause = document.querySelector("[data-review-pause]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Without this the cards are a row people can swipe sideways.
  if (!strip || !pause || reduceMotion.matches || !strip.animate || !("IntersectionObserver" in window)) return;

  const SPEED = 45; // pixels per second
  const track = strip.querySelector("[data-review-track]");
  const list = track.firstElementChild;

  // A second round follows the first, so the row never runs out.
  const copy = list.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  track.append(copy);
  strip.classList.add("is-live");
  pause.hidden = false;

  const move = track.animate(
    [{ transform: "none" }, { transform: "translateX(-50%)" }],
    { duration: 40000, iterations: Infinity }
  );

  const stops = { button: false, mouse: false, finger: false, away: true };

  function stop(reason, value) {
    stops[reason] = value;
    if (Object.values(stops).some(Boolean)) move.pause();
    else move.play();
  }

  /** How long one round takes at the current card size. */
  function measure() {
    const before = move.effect.getComputedTiming();
    const duration = (list.offsetWidth / SPEED) * 1000;
    move.effect.updateTiming({ duration });
    move.currentTime = (before.progress || 0) * duration;
  }

  pause.addEventListener("click", () => {
    stop("button", !stops.button);
    pause.setAttribute("aria-label", stops.button ? "Play the reviews" : "Pause the reviews");
    pause.querySelector("ion-icon").setAttribute("name", stops.button ? "play" : "pause");
  });

  strip.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse") stop("mouse", true);
  });
  strip.addEventListener("pointerleave", () => stop("mouse", false));

  let dragX = 0;

  strip.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    dragX = event.clientX;
    stop("finger", true);
  });

  strip.addEventListener("pointermove", (event) => {
    if (!stops.finger) return;
    const { duration } = move.effect.getComputedTiming();
    const time = move.currentTime + ((dragX - event.clientX) / SPEED) * 1000;
    move.currentTime = ((time % duration) + duration) % duration;
    dragX = event.clientX;
  });

  ["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, () => stop("finger", false)));

  new IntersectionObserver(([entry]) => stop("away", !entry.isIntersecting)).observe(strip);

  window.addEventListener("resize", measure);
  measure();

})();
