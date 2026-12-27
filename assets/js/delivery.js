/**
 * delivery: the rider comes in every time the section shows up, waves and waits.
 * Choosing another area sends him off again.
 */

(function () {

  const rider = document.querySelector("[data-rider]");
  const picker = document.querySelector(".area-picker");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Without this the still shows him already waiting.
  if (!rider || !picker || reduceMotion.matches || !("IntersectionObserver" in window)) return;

  let here = false;

  function ride() {
    rider.currentTime = 0;
    // Where the browser refuses to play, go back to the still.
    rider.play().catch((error) => {
      if (error.name === "NotAllowedError") rider.load();
    }).finally(() => rider.classList.remove("is-away"));
  }

  // Fetch the clip shortly before it is needed, and hide the still meanwhile.
  const near = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    near.disconnect();
    rider.classList.add("is-away");
    rider.preload = "auto";
    rider.addEventListener("error", () => rider.classList.remove("is-away"), { once: true });
  }, { rootMargin: "100% 0px" });

  // He rides in once enough of him would show, and leaves when fully off screen,
  // so small scrolls back and forth do not restart him.
  const seen = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    if (!entry.isIntersecting) {
      here = false;
      rider.pause();
      rider.currentTime = 0;
      rider.classList.add("is-away");
    } else if (!here && entry.intersectionRatio >= 0.45) {
      here = true;
      ride();
    }
  }, { threshold: [0, 0.45] });

  near.observe(rider);
  seen.observe(rider);

  picker.addEventListener("change", (event) => {
    // Pickup needs no rider, so he stays where he is.
    if (!here || event.target.value === "pickup") return;
    rider.classList.add("is-away");
    setTimeout(() => here && ride(), 250);
  });

})();
