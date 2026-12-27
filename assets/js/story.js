/**
 * food story: scroll position drives each clip
 */

(function () {

  const story = document.querySelector("[data-story]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = navigator.connection && navigator.connection.saveData;

  // The static page already shows every finished dish, so leave it alone.
  if (!story || reduceMotion.matches || saveData) return;

  const BUILD_END = 0.78; // share of the scene used to build the dish
  const CATCH_UP = 11;    // how fast the clip catches up with the scroll, per second
  const CLEAR_END = 0.07; // share of the opening scene used to clear the plate
  const FADE = 0.6;       // scene dissolve in screens, same as --fade in story.css

  const clamp = (value) => Math.min(1, Math.max(0, value));

  const railLinks = [...story.querySelectorAll("[data-rail] a")];

  const scenes = [...story.querySelectorAll("[data-scene]")].map((el, i, all) => {
    const video = el.querySelector("video");
    video.poster = video.dataset.startPoster;

    return {
      el,
      video,
      stage: el.querySelector(".scene-stage"),
      link: railLinks[i],
      fadeIn: i > 0 ? FADE : 0,
      fadeOut: i < all.length - 1 ? FADE : 0,
      intro: el.querySelector("[data-intro]"),
      served: el.querySelector("[data-served]"),
      stepList: el.querySelector("[data-steps]"),
      steps: [...el.querySelectorAll("[data-at]")],
      details: el.querySelector("[data-details]"),
      time: 0,
      requested: false
    };
  });

  story.classList.add("is-live");

  /**
   * Fetching the whole clip keeps seeking instant, even on servers without
   * range requests. Pages opened from disk cannot fetch, so they use the file.
   */
  async function loadClip(scene) {
    if (scene.requested) return;
    scene.requested = true;

    const src = scene.video.dataset.src;
    let url = src;

    if (location.protocol !== "file:") {
      try {
        const response = await fetch(src);
        if (response.ok) url = URL.createObjectURL(await response.blob());
      } catch (error) {
        // Fall through and let the video element load the file itself.
      }
    }

    scene.video.addEventListener("loadeddata", start, { once: true });
    scene.video.addEventListener("seeked", start);
    scene.video.addEventListener("error", start);
    scene.video.preload = "auto";
    scene.video.src = url;
    scene.video.load();
  }

  const loader = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      loader.unobserve(entry.target);
      loadClip(scenes.find((scene) => scene.el === entry.target));
    });
  }, { rootMargin: "150% 0px" });

  scenes.forEach((scene) => loader.observe(scene.el));

  function updateWords(scene, progress, time, opacity, built) {
    const introOn = Boolean(scene.intro) && progress < 0.1;
    // The name sinks back behind the table before the next dish fades in.
    const leaving = scene.fadeOut > 0 && progress >= 1;
    const detailsOn = progress >= BUILD_END && !leaving;

    let current = -1;
    scene.steps.forEach((step, i) => {
      if (time >= Number(step.dataset.at)) current = i;
    });

    if (scene.intro) scene.intro.classList.toggle("is-on", introOn);
    scene.details.classList.toggle("is-on", detailsOn);
    scene.stage.classList.toggle("is-served", detailsOn && built);
    scene.stepList.classList.toggle("is-on", !introOn && !detailsOn && !leaving && opacity > 0.95);
    scene.steps.forEach((step, i) => {
      step.classList.toggle("is-on", i === current);
      step.classList.toggle("is-past", i < current);
    });
  }

  /** Returns true while the clip is still catching up. */
  function updateScene(scene, ease) {
    const rect = scene.el.getBoundingClientRect();
    const screen = window.innerHeight;
    const travel = rect.height - screen * (1 + scene.fadeIn + scene.fadeOut);
    const progress = clamp((-rect.top - screen * scene.fadeIn) / travel);

    scene.link.style.setProperty("--progress", progress.toFixed(3));
    // Each scene waits, invisible, until it is pinned over the previous one.
    const opacity = scene.fadeIn ? clamp(-rect.top / (screen * scene.fadeIn)) : 1;
    scene.stage.style.opacity = opacity;

    const current = opacity > 0.95 && (progress < 1 || !scene.fadeOut);
    if (current) scene.link.setAttribute("aria-current", "true");
    else scene.link.removeAttribute("aria-current");

    scene.stage.style.visibility = opacity > 0 ? "visible" : "hidden";

    if (rect.bottom < 0 || rect.top > screen) return false;

    // The finished burger fades with the scroll, before the clip starts to build.
    if (scene.served) {
      const lift = clamp(progress / CLEAR_END);
      scene.served.style.setProperty("--lift", lift.toFixed(3));
      scene.served.hidden = lift === 1;
    }

    const buildStart = scene.intro ? 0.08 : 0;
    const build = clamp((progress - buildStart) / (BUILD_END - buildStart));

    const duration = scene.video.duration || 4.2;
    const target = build * (duration - 0.05);

    scene.time += (target - scene.time) * ease;
    if (Math.abs(target - scene.time) < 0.01) scene.time = target;

    // The cut-out only matches the last frame, so wait for the clip to get there.
    const shown = scene.video.readyState > 1 && !scene.video.seeking && scene.video.currentTime > duration - 0.12;
    const built = shown || Boolean(scene.video.error);
    updateWords(scene, progress, scene.time, opacity, built);

    if (scene.video.readyState < 1) return scene.time !== target;

    // One seek at a time: overlapping seeks make the clip stutter.
    if (!scene.video.seeking && Math.abs(scene.video.currentTime - scene.time) > 0.015) {
      scene.video.currentTime = scene.time;
    }

    return scene.time !== target || Math.abs(scene.video.currentTime - target) > 0.015;
  }

  let running = false;
  let lastTick = 0;

  function tick(now) {
    // Based on elapsed time, so slow phones and 120Hz screens feel the same.
    const seconds = Math.min(0.5, Math.max(0, now - lastTick) / 1000);
    const ease = 1 - Math.exp(-CATCH_UP * seconds);
    lastTick = now;

    const inStory = story.getBoundingClientRect().bottom > window.innerHeight * 0.9;
    document.body.classList.toggle("in-story", inStory);
    // The dish rail stays away until the visitor starts to scroll.
    story.classList.toggle("is-started", window.scrollY > 10);

    const busy = scenes.map((scene) => updateScene(scene, ease)).some(Boolean);
    if (busy) requestAnimationFrame(tick);
    else running = false;
  }

  function start() {
    if (running) return;
    running = true;
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }

  window.addEventListener("scroll", start, { passive: true });
  window.addEventListener("resize", start);
  start();

})();
