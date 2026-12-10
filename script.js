const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function closeMenu() {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Abrir menu");
  siteNav?.classList.remove("is-open");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menu" : "Fechar menu");
  siteNav?.classList.toggle("is-open", !isOpen);
});

siteNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu();
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const portfolioTrack = document.querySelector("#portfolio-track");
document.querySelectorAll(".carousel-button").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.direction === "next" ? 1 : -1;
    const slide = portfolioTrack?.querySelector(".portfolio-slide");
    if (!portfolioTrack || !slide) return;
    const gap = Number.parseFloat(getComputedStyle(portfolioTrack).columnGap) || 0;
    portfolioTrack.scrollBy({ left: direction * (slide.getBoundingClientRect().width + gap), behavior: "smooth" });
  });
});

const heroCarousel = document.querySelector("#hero-carousel");
const heroSlides = Array.from(heroCarousel?.querySelectorAll(".hero-slide") ?? []);
const heroArrows = heroCarousel?.querySelectorAll("[data-hero-direction]") ?? [];
const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
let activeHeroSlide = 0;
let heroAutoplayTimer;
let heroRequestId = 0;
let heroImagesReady = false;

const heroImagesPromise = Promise.all(heroSlides.map((slide) => {
  const image = slide.querySelector("img");
  if (!image) return Promise.resolve();

  const loaded = image.complete
    ? Promise.resolve()
    : new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });

  return loaded.then(() => image.decode?.().catch(() => undefined));
})).then(() => {
  heroImagesReady = true;
  startHeroAutoplay();
});

function stopHeroAutoplay() {
  window.clearInterval(heroAutoplayTimer);
  heroAutoplayTimer = undefined;
}

function startHeroAutoplay() {
  stopHeroAutoplay();
  if (!heroCarousel || heroSlides.length < 2 || !heroImagesReady || reducedMotion || document.hidden) return;
  if (heroCarousel.matches(":hover") || heroCarousel.contains(document.activeElement)) return;
  heroAutoplayTimer = window.setInterval(() => showHeroSlide(activeHeroSlide + 1), 6500);
}

function activateHeroSlide(index) {
  activeHeroSlide = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, slideIndex) => {
    const isActive = slideIndex === activeHeroSlide;
    slide.classList.toggle("is-active", isActive);
    slide.setAttribute("aria-hidden", String(!isActive));
  });
  startHeroAutoplay();
}

function showHeroSlide(index) {
  if (!heroSlides.length) return;
  const nextIndex = (index + heroSlides.length) % heroSlides.length;
  const requestId = ++heroRequestId;
  stopHeroAutoplay();
  heroImagesPromise.then(() => {
    if (requestId === heroRequestId) activateHeroSlide(nextIndex);
  });
}

heroArrows.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.heroDirection === "next" ? 1 : -1;
    showHeroSlide(activeHeroSlide + direction);
  });
});

heroCarousel?.addEventListener("mouseenter", stopHeroAutoplay);
heroCarousel?.addEventListener("mouseleave", startHeroAutoplay);
heroCarousel?.addEventListener("focusin", stopHeroAutoplay);
heroCarousel?.addEventListener("focusout", () => window.setTimeout(startHeroAutoplay, 0));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopHeroAutoplay();
  else startHeroAutoplay();
});
startHeroAutoplay();

document.querySelector("#year").textContent = new Date().getFullYear();
