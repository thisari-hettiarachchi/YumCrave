/**
 * delivery: the rider comes in when the section shows up, waves and waits.
 * Choosing another area sends him off again.
 */

(function () {

  const rider = document.querySelector("[data-rider]");
  const picker = document.querySelector(".area-picker");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Without this the still shows him already waiting.
  if (!rider || !picker || reduceMotion.matches || !("IntersectionObserver" in window)) return;

  let arrived = false;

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

  const seen = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    arrived = true;
    ride();
  }, { threshold: 0.45 });

  near.observe(rider);
  seen.observe(rider);

  picker.addEventListener("change", (event) => {
    // Pickup needs no rider, so he stays where he is.
    if (!arrived || event.target.value === "pickup") return;
    rider.classList.add("is-away");
    setTimeout(ride, 250);
  });

})();
