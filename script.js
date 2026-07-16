const root = document.documentElement;
const topbar = document.querySelector("[data-topbar]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navLinks = document.querySelector("[data-nav-links]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const projectTrack = document.querySelector("[data-project-track]");
const modal = document.querySelector("#pdf-modal");
const modalTitle = document.querySelector("#pdf-modal-title");
const pdfFrame = document.querySelector("#pdf-frame");
const pdfOpenLink = document.querySelector("#pdf-open-link");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const THEME_KEY = "portfolio-theme";

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle?.setAttribute("aria-pressed", String(theme === "dark"));
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    return error;
  }
}

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme) return savedTheme;
  } catch (error) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

setTheme(getInitialTheme());

themeToggle?.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks?.classList.toggle("open") ?? false;
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

let lastScrollY = window.scrollY;

window.addEventListener("scroll", () => {
  const currentScrollY = window.scrollY;
  topbar?.classList.toggle("is-scrolled", currentScrollY > 12);

  if (!navLinks?.classList.contains("open")) {
    const scrollingDown = currentScrollY > lastScrollY + 8;
    const scrollingUp = currentScrollY < lastScrollY - 8;

    if (scrollingDown && currentScrollY > 140) {
      topbar?.classList.add("is-hidden");
    } else if (scrollingUp || currentScrollY < 80) {
      topbar?.classList.remove("is-hidden");
    }
  }

  lastScrollY = Math.max(currentScrollY, 0);
}, { passive: true });

function animateSkill(card) {
  if (card.dataset.animated === "true") return;
  card.dataset.animated = "true";
  const target = Number(card.dataset.level || 0);
  const output = card.querySelector("[data-skill-output]");
  card.style.setProperty("--level", target);

  if (!output) return;
  if (reducedMotion) {
    output.textContent = `${target}%`;
    return;
  }

  const duration = 1000;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    output.textContent = `${Math.round(target * eased)}%`;
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    if (entry.target.classList.contains("skill-card")) {
      animateSkill(entry.target);
    }
  });
}, { threshold: 0.16 });

document.querySelectorAll(".reveal").forEach(item => revealObserver.observe(item));
document.querySelectorAll(".skill-card").forEach(card => {
  card.style.setProperty("--level", card.dataset.level || "0");
});

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    document.querySelectorAll(`[href="#${id}"], [data-section-link="${id}"]`).forEach(link => {
      link.classList.add("is-active");
    });
    document.querySelectorAll(".nav-links a, .side-rail a").forEach(link => {
      const isCurrent = link.getAttribute("href") === `#${id}` || link.dataset.sectionLink === id;
      link.classList.toggle("is-active", isCurrent);
    });
  });
}, { rootMargin: "-42% 0px -50% 0px" });

document.querySelectorAll("[data-section]").forEach(section => sectionObserver.observe(section));

document.querySelectorAll("[data-accordion-group]").forEach(group => {
  group.querySelectorAll("details").forEach(details => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;
      group.querySelectorAll("details").forEach(other => {
        if (other !== details) other.open = false;
      });
    });
  });
});

document.querySelectorAll("[data-project-filter]").forEach(button => {
  button.addEventListener("click", () => {
    const category = button.dataset.projectFilter;
    document.querySelectorAll("[data-project-filter]").forEach(item => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    projectTrack?.querySelectorAll(".project-card").forEach(card => {
      const shouldShow = category === "all" || card.dataset.category === category;
      card.classList.toggle("is-hidden", !shouldShow);
    });

    projectTrack?.scrollTo({ left: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });
});

document.querySelectorAll("[data-project-nav]").forEach(button => {
  button.addEventListener("click", () => {
    if (!projectTrack) return;
    const direction = button.dataset.projectNav === "next" ? 1 : -1;
    const visibleCard = projectTrack.querySelector(".project-card:not(.is-hidden)");
    const distance = visibleCard ? visibleCard.getBoundingClientRect().width + 16 : 376;
    projectTrack.scrollBy({
      left: direction * distance,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  });
});

document.querySelectorAll("[role='tab']").forEach(tab => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;
    document.querySelectorAll("[role='tab']").forEach(item => {
      item.setAttribute("aria-selected", String(item === tab));
    });
    document.querySelectorAll("[data-panel]").forEach(panel => {
      const isActive = panel.dataset.panel === target;
      panel.hidden = !isActive;
      panel.classList.toggle("is-active", isActive);
    });
  });
});

let lastFocusedElement = null;

function openPdf(trigger) {
  if (!modal || !pdfFrame || !modalTitle || !pdfOpenLink) return;
  const pdf = trigger.dataset.pdf;
  const title = trigger.dataset.title || "Xem PDF minh chứng";
  lastFocusedElement = document.activeElement;
  modalTitle.textContent = `Xem PDF minh chứng - ${title}`;
  pdfFrame.src = pdf;
  pdfOpenLink.href = pdf;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  modal.querySelector("[data-modal-close]")?.focus();
}

function closePdf() {
  if (!modal || !pdfFrame) return;
  modal.hidden = true;
  pdfFrame.src = "about:blank";
  document.body.classList.remove("modal-open");
  if (lastFocusedElement instanceof HTMLElement) {
    lastFocusedElement.focus();
  }
}

document.querySelectorAll(".pdf-trigger").forEach(button => {
  button.addEventListener("click", () => openPdf(button));
});

document.querySelectorAll("[data-modal-close]").forEach(control => {
  control.addEventListener("click", closePdf);
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal && !modal.hidden) {
    closePdf();
  }
});
