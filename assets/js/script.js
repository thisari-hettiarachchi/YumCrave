
/**
 * navbar toggle
 */

const navbar = document.querySelector("[data-navbar]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");
const menuToggleBtn = document.querySelector("[data-menu-toggle-btn]");

menuToggleBtn.addEventListener("click", function () {
  navbar.classList.toggle("active");
  this.classList.toggle("active");
});

for (let i = 0; i < navbarLinks.length; i++) {
  navbarLinks[i].addEventListener("click", function () {
    navbar.classList.toggle("active");
    menuToggleBtn.classList.toggle("active");
  });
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


/**
 * search bar
 */


document.addEventListener("DOMContentLoaded", () => {
  const searchBtn = document.querySelector("[data-search-btn]");
  const searchBar = document.querySelector(".search-bar");
  const searchInput = document.querySelector("[data-search-input]");

  searchBtn.addEventListener("click", () => {
    searchBar.classList.toggle("hidden");
    if (!searchBar.classList.contains("hidden")) {
      searchInput.focus(); 
    }
  });

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      console.log("Search query:", searchInput.value); 
      searchBar.classList.add("hidden");
      searchInput.value = ""; 
    }
  });

  document.addEventListener("click", (event) => {
    if (!searchBar.contains(event.target) && !searchBtn.contains(event.target)) {
      searchBar.classList.add("hidden");
    }
  });
});
