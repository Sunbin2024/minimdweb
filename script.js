const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

const hero = document.querySelector("[data-parallax-root]");
const heroMedia = document.querySelector(".hero-media");
const gallery = document.querySelector("[data-gallery]");

function clamp(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

function updateScrollMotion() {
  if (prefersReduced) return;

  if (hero && heroMedia) {
    const rect = hero.getBoundingClientRect();
    const progress = clamp((0 - rect.top) / Math.max(rect.height, 1), 0, 1);
    heroMedia.style.setProperty("--scroll-shift", progress.toFixed(3));
  }

  if (gallery) {
    const rect = gallery.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const progress = clamp((viewport - rect.top) / (viewport + rect.height), 0, 1);
    const spread = 1 - Math.sin(progress * Math.PI);
    gallery.style.setProperty("--spread", spread.toFixed(3));
  }
}

updateScrollMotion();
window.addEventListener("scroll", updateScrollMotion, { passive: true });
window.addEventListener("resize", updateScrollMotion);

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothScrollTo(targetY, duration = 1100) {
  if (prefersReduced) {
    window.scrollTo(0, targetY);
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  function step(now) {
    const elapsed = now - startTime;
    const progress = clamp(elapsed / duration, 0, 1);
    window.scrollTo(0, startY + distance * easeInOutCubic(progress));
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;
    const target = document.querySelector(hash);
    if (!target) return;

    event.preventDefault();
    const header = document.querySelector(".site-header");
    const offset = (header?.getBoundingClientRect().height || 0) + 22;
    const targetY = target.getBoundingClientRect().top + window.scrollY - offset;
    smoothScrollTo(Math.max(0, targetY));
    history.pushState(null, "", hash);
  });
});

document.querySelectorAll(".magnetic").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    if (prefersReduced || window.innerWidth < 760) return;
    const rect = button.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    button.style.setProperty("--mx", `${x * 0.08}px`);
    button.style.setProperty("--my", `${y * 0.12}px`);
  });

  button.addEventListener("pointerleave", () => {
    button.style.setProperty("--mx", "0px");
    button.style.setProperty("--my", "0px");
  });

  button.addEventListener("click", (event) => {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.appendChild(ripple);
    ripple.addEventListener("animationend", () => ripple.remove());
  });
});

document.querySelectorAll(".tilt-card, .lift-on-hover, .plain-media").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (prefersReduced || window.innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--tilt-y", `${x * 3.5}deg`);
    card.style.setProperty("--tilt-x", `${y * -3.5}deg`);
  });

  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--tilt-y", "0deg");
    card.style.setProperty("--tilt-x", "0deg");
  });
});
