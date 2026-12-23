const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-menu");
const year = document.querySelector("#current-year");
const themeButton = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const savedTheme = localStorage.getItem("portfolio-theme");
const initialTheme = savedTheme === "light" ? "light" : "dark";

year.textContent = new Date().getFullYear();

function applyTheme(theme, savePreference = false) {
  document.documentElement.dataset.theme = theme;
  const nextTheme = theme === "dark" ? "light" : "dark";
  themeButton.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
  themeButton.title = `Switch to ${nextTheme} theme`;
  themeColor.content = theme === "light" ? "#f6f7f2" : "#0b0d12";

  if (savePreference) {
    localStorage.setItem("portfolio-theme", theme);
  }
}

applyTheme(initialTheme);

themeButton.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme, true);
});

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  menuButton.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
    navigation.classList.remove("is-open");
  }
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("reveal-pending");
        entry.target.classList.add("reveal-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  document.querySelectorAll("[data-reveal]").forEach((element) => {
    element.classList.add("reveal-pending");
    revealObserver.observe(element);
  });
}

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

if (finePointer.matches && !reducedMotion.matches) {
  const profileCard = document.querySelector("[data-tilt-card]");

  function resetTilt() {
    profileCard.classList.remove("is-tilting");
    profileCard.style.removeProperty("--tilt-x");
    profileCard.style.removeProperty("--tilt-y");
  }

  profileCard.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") {
      return;
    }

    const bounds = profileCard.getBoundingClientRect();
    const horizontalPosition = (event.clientX - bounds.left) / bounds.width;
    const verticalPosition = (event.clientY - bounds.top) / bounds.height;
    const rotateX = (0.5 - verticalPosition) * 10;
    const rotateY = (horizontalPosition - 0.5) * 12;

    profileCard.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
    profileCard.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
    profileCard.classList.add("is-tilting");
  });

  profileCard.addEventListener("pointerleave", resetTilt);
  profileCard.addEventListener("pointercancel", resetTilt);

  const cursor = document.querySelector(".custom-cursor");
  let cursorX = 0;
  let cursorY = 0;
  let targetX = 0;
  let targetY = 0;
  let cursorFrame = 0;

  document.body.classList.add("has-custom-cursor");

  function animateCursor() {
    cursorX += (targetX - cursorX) * 0.22;
    cursorY += (targetY - cursorY) * 0.22;
    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;

    if (Math.abs(targetX - cursorX) > 0.1 || Math.abs(targetY - cursorY) > 0.1) {
      cursorFrame = requestAnimationFrame(animateCursor);
    } else {
      cursorFrame = 0;
    }
  }

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") {
      return;
    }

    targetX = event.clientX;
    targetY = event.clientY;
    cursor.classList.add("is-visible");
    const interactiveTarget = event.target instanceof Element && event.target.closest("a, button, [role='button']");
    cursor.classList.toggle("is-hovering", Boolean(interactiveTarget));

    if (!cursorFrame) {
      cursorFrame = requestAnimationFrame(animateCursor);
    }
  });

  document.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) {
      cursor.classList.remove("is-visible", "is-hovering");
    }
  });

  window.addEventListener("blur", () => {
    cursor.classList.remove("is-visible", "is-hovering");
  });
}
