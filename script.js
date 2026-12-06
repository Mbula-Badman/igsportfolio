const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const year = document.querySelector("#current-year");
const navWrap = document.querySelector(".nav-wrap");
let backLink = document.querySelector(".back-link");

if (!backLink && navWrap) {
  backLink = document.createElement("a");
  backLink.className = "back-link";
  backLink.href = "index.html#deliverables";
  backLink.setAttribute("aria-label", "Go back");
  backLink.title = "Go back";

  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "←";
  backLink.appendChild(arrow);

  const brand = navWrap.querySelector(".brand");
  navWrap.insertBefore(backLink, brand || navWrap.firstChild);
}

document.documentElement.classList.add("js-ready");
year.textContent = new Date().getFullYear();

if (backLink) {
  const referrer = document.referrer;
  if (referrer && new URL(referrer).origin === window.location.origin) {
    backLink.href = referrer;
  }

  backLink.addEventListener("click", (event) => {
    if (window.history.length > 1 && referrer && new URL(referrer).origin === window.location.origin) {
      event.preventDefault();
      window.history.back();
    }
  });
}

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
