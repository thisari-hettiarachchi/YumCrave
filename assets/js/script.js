/**
 * navbar: full-screen menu on small screens, and the link of the section
 * on screen stays marked
 */

const navbar = document.querySelector("[data-navbar]");
const navbarLinks = [...document.querySelectorAll("[data-nav-link]")];
const menuToggleBtn = document.querySelector("[data-menu-toggle-btn]");

function setMenu(open) {
  navbar.classList.toggle("active", open);
  menuToggleBtn.classList.toggle("active", open);
  menuToggleBtn.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("active", open);
  if (open) navbarLinks[0].focus();
}

menuToggleBtn.addEventListener("click", () => setMenu(!navbar.classList.contains("active")));
navbarLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !navbar.classList.contains("active")) return;
  setMenu(false);
  menuToggleBtn.focus();
});

// The links are always in view on wide screens, so the menu has to be closed.
window.matchMedia("(min-width: 992px)").addEventListener("change", () => setMenu(false));

if ("IntersectionObserver" in window) {
  const sections = new Map(navbarLinks.map((link) => {
    const id = link.getAttribute("href").slice(1);
    // Home covers all the food scenes, not just the first one.
    return [id === "home" ? document.querySelector("[data-story]") : document.getElementById(id), link];
  }));

  // A line across the middle of the screen: whatever crosses it is current.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) sections.get(target).setAttribute("aria-current", "true");
      else sections.get(target).removeAttribute("aria-current");
    });
  }, { rootMargin: "-50% 0px -50% 0px" });

  sections.forEach((link, section) => observer.observe(section));
}



/**
 * header sticky & back to top
 */

const header = document.querySelector("[data-header]");
const backTopBtn = document.querySelector("[data-back-top-btn]");

window.addEventListener("scroll", function () {
  if (window.scrollY >= 100) {
    header.classList.add("active");
    backTopBtn.classList.add("active");
  } else {
    header.classList.remove("active");
    backTopBtn.classList.remove("active");
  }
});
