/**
 * about: scrolling down walks along the table
 */

(function () {

  const section = document.querySelector("[data-table]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Without this the table is a strip people can swipe sideways.
  if (!section || reduceMotion.matches) return;

  const stage = section.querySelector("[data-table-stage]");
  const track = section.querySelector("[data-table-track]");
  const CATCH_UP = 9; // how fast the table catches up with the scroll, per second

  let travel = 0;
  let position = 0;
  let running = false;
  let lastTick = 0;

  section.classList.add("is-live");

  function measure() {
    travel = Math.max(0, track.offsetWidth - stage.clientWidth);
    section.style.height = `${stage.offsetHeight + travel}px`;
    start();
  }

  function tick(now) {
    const seconds = Math.min(0.5, Math.max(0, now - lastTick) / 1000);
    lastTick = now;

    const rect = section.getBoundingClientRect();
    const target = Math.min(travel, Math.max(0, -rect.top));
    position += (target - position) * (1 - Math.exp(-CATCH_UP * seconds));
    if (Math.abs(target - position) < 0.3) position = target;

    track.style.transform = `translate3d(${-position}px, 0, 0)`;
    section.style.setProperty("--walk", travel ? (position / travel).toFixed(4) : 0);

    const pinned = rect.top < 60 && rect.bottom > window.innerHeight * 0.5;
    document.body.classList.toggle("in-table", pinned);

    if (position !== target) requestAnimationFrame(tick);
    else running = false;
  }

  function start() {
    if (running) return;
    running = true;
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }

  // Keyboard users can tab to the button at the far end of the table.
  track.addEventListener("focusin", (event) => {
    if (!event.target.matches(":focus-visible")) return;
    window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + travel });
  });

  window.addEventListener("scroll", start, { passive: true });
  window.addEventListener("resize", measure);
  measure();

})();

/**
 * branches: say whether they are open right now, in Sri Lankan time
 */

(function () {

  const status = document.querySelector("[data-open-status]");
  const delivery = document.querySelector("[data-delivery-status]");
  if (!status || !delivery) return;

  function update() {
    // Sri Lanka is UTC+5:30 all year.
    const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
    const hour = now.getUTCHours();
    const sunday = now.getUTCDay() === 0;
    const saturday = now.getUTCDay() === 6;
    const opens = sunday ? 10 : 9;
    const closes = sunday ? 20 : 21;

    let text;
    if (hour < opens) text = `Closed now, opens at ${opens}AM`;
    else if (hour < closes) text = `Open now until ${closes - 12}PM`;
    else text = `Closed now, opens tomorrow at ${saturday ? 10 : 9}AM`;

    status.textContent = text;
    status.hidden = false;

    const open = hour >= opens && hour < closes;
    delivery.textContent = open ? "Delivering now" : text.replace("Closed now, opens", "Delivery starts");
    delivery.classList.toggle("is-open", open);
    delivery.hidden = false;
  }

  update();
  setInterval(update, 60000);

})();
