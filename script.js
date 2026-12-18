const intro = document.querySelector("#intro");
const enterButtons = document.querySelectorAll("[data-enter]");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let introTimer;

function dismissIntro() {
  if (!intro || intro.classList.contains("is-hidden")) return;
  window.clearTimeout(introTimer);
  intro.classList.add("is-hidden");
  intro.setAttribute("aria-hidden", "true");
  window.sessionStorage.setItem("portfolio-intro-seen", "true");
}

if (intro) {
  if (reducedMotion || window.sessionStorage.getItem("portfolio-intro-seen") === "true") {
    intro.classList.add("is-hidden");
    intro.setAttribute("aria-hidden", "true");
  } else {
    introTimer = window.setTimeout(dismissIntro, 3800);
    enterButtons.forEach((button) => button.addEventListener("click", dismissIntro));
  }
}

const cursorOrb = document.querySelector("#cursor-orb");
const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (cursorOrb && hasFinePointer && !reducedMotion) {
  document.body.classList.add("has-custom-cursor");
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    cursorOrb.classList.add("is-visible");
    cursorOrb.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
    const target = event.target instanceof Element ? event.target.closest("a, button, [role='button'], canvas") : null;
    cursorOrb.classList.toggle("is-hovering", Boolean(target));
  });
  document.addEventListener("pointerleave", () => cursorOrb.classList.remove("is-visible", "is-hovering"));
  document.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") return;
    cursorOrb.classList.remove("is-clicking");
    void cursorOrb.offsetWidth;
    cursorOrb.classList.add("is-clicking");
  });
  cursorOrb.addEventListener("animationend", (event) => {
    if (event.animationName === "cursor-ripple") cursorOrb.classList.remove("is-clicking");
  });
}

const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = window.localStorage.getItem("portfolio-theme");

if (savedTheme === "light") document.body.dataset.theme = "light";

function updateThemeControl() {
  const isLight = document.body.dataset.theme === "light";
  if (!themeToggle) return;
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
  themeToggle.title = isLight ? "Switch to dark theme" : "Switch to light theme";
  themeToggle.querySelector(".theme-icon").textContent = isLight ? "☾" : "☼";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isLight ? "#f1f1f1" : "#111111");
}

updateThemeControl();
themeToggle?.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  if (nextTheme === "dark") delete document.body.dataset.theme;
  else document.body.dataset.theme = nextTheme;
  window.localStorage.setItem("portfolio-theme", nextTheme);
  updateThemeControl();
  window.dispatchEvent(new Event("portfolio-theme-change"));
});

const clockTime = document.querySelector("#clock-time");
const clockDate = document.querySelector("#clock-date");
const bengaluruClock = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});
const bengaluruDate = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  weekday: "short",
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function updateClock() {
  const now = new Date();
  if (clockTime) clockTime.textContent = bengaluruClock.format(now);
  if (clockDate) clockDate.textContent = bengaluruDate.format(now).toUpperCase();
}

updateClock();
window.setInterval(updateClock, 1000);

const filters = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll(".project-card");

filters.forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    const activeFilter = filterButton.dataset.filter;
    filters.forEach((button) => {
      const selected = button === filterButton;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    projectCards.forEach((card) => {
      const categories = card.dataset.category.split(" ");
      card.classList.toggle("is-filtered", activeFilter !== "all" && !categories.includes(activeFilter));
    });
  });
});

const mapViewport = document.querySelector("#project-map-viewport");
const mapStations = document.querySelectorAll(".map-station");
const mapFilterButtons = document.querySelectorAll("[data-map-filter]");
const mapProgressFill = document.querySelector("#map-progress-fill");
const mapCount = document.querySelector(".work-count");

function updateMapProgress() {
  if (!mapViewport || !mapProgressFill) return;
  const maxScroll = mapViewport.scrollWidth - mapViewport.clientWidth;
  const progress = maxScroll > 0 ? mapViewport.scrollLeft / maxScroll : 0;
  mapProgressFill.style.width = `${progress * 100}%`;
}

function applyMapFilter(category) {
  if (!mapStations.length || !mapFilterButtons.length) return;
  const validCategory = Array.from(mapFilterButtons).some((button) => button.dataset.mapFilter === category);
  const selectedCategory = validCategory ? category : "all";
  mapFilterButtons.forEach((button) => {
    const selected = button.dataset.mapFilter === selectedCategory;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  mapStations.forEach((station) => {
    const categories = station.dataset.category.split(" ");
    station.hidden = selectedCategory !== "all" && !categories.includes(selectedCategory);
  });
  if (mapCount) {
    const visibleCount = Array.from(mapStations).filter((station) => !station.hidden).length;
    mapCount.textContent = `${String(visibleCount).padStart(2, "0")} DESTINATIONS`;
  }
  updateMapProgress();
}

mapFilterButtons.forEach((button) => {
  button.addEventListener("click", () => applyMapFilter(button.dataset.mapFilter));
});

if (mapFilterButtons.length) {
  const requestedCategory = new URLSearchParams(window.location.search).get("category");
  if (requestedCategory) applyMapFilter(requestedCategory);
}

document.querySelectorAll("[data-pan]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!mapViewport) return;
    mapViewport.scrollBy({
      left: Number(button.dataset.pan) * mapViewport.clientWidth * 0.75,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  });
});

if (mapViewport) {
  let dragStart = null;
  mapViewport.addEventListener("scroll", updateMapProgress, { passive: true });
  mapViewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    dragStart = { x: event.clientX, scroll: mapViewport.scrollLeft, moved: false, pointerId: event.pointerId };
  });
  mapViewport.addEventListener("pointermove", (event) => {
    if (!dragStart) return;
    const delta = event.clientX - dragStart.x;
    if (Math.abs(delta) > 4 && !dragStart.moved) {
      dragStart.moved = true;
      mapViewport.setPointerCapture(dragStart.pointerId);
    }
    if (dragStart.moved) {
      event.preventDefault();
      mapViewport.classList.add("is-dragging");
      mapViewport.scrollLeft = dragStart.scroll - delta;
    }
  });
  const endMapDrag = () => {
    dragStart = null;
    mapViewport.classList.remove("is-dragging");
  };
  mapViewport.addEventListener("pointerup", endMapDrag);
  mapViewport.addEventListener("pointercancel", endMapDrag);
  mapViewport.addEventListener("wheel", (event) => {
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    event.preventDefault();
    mapViewport.scrollLeft += event.deltaY;
  }, { passive: false });
  mapViewport.addEventListener("keydown", (event) => {
    if (event.target !== mapViewport || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    mapViewport.scrollBy({ left: event.key === "ArrowRight" ? 280 : -280, behavior: "smooth" });
  });
  window.addEventListener("resize", updateMapProgress);
  updateMapProgress();
}

const revealElements = document.querySelectorAll(
  ".hero-copy, .portrait-card, .radio-content, .section-heading, .page-intro, .world-heading, .project-card, .map-link-banner, .category-card, .arcade-teaser, .about-grid, .picks-grid, .about-field-notes, .entertainment-item, .world-stage, .project-detail-hero, .project-story, .project-gallery",
);

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-in-view");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });
  revealElements.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("is-in-view"));
}

const scrollProgress = document.querySelector("#scroll-progress") || (() => {
  const element = document.createElement("div");
  element.className = "scroll-progress";
  element.setAttribute("aria-hidden", "true");
  const fill = document.createElement("span");
  element.append(fill);
  document.body.prepend(element);
  return element;
})();
const scrollProgressFill = scrollProgress.querySelector("span");
let scrollUpdatePending = false;

function updateScrollProgress() {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  window.requestAnimationFrame(() => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    if (scrollProgressFill) scrollProgressFill.style.transform = `scaleX(${progress})`;
    scrollUpdatePending = false;
  });
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const worldLoading = document.querySelector("#world-loading");
if (worldLoading) {
  window.setTimeout(() => {
    if (worldLoading.hidden) return;
    worldLoading.classList.add("world-error");
    worldLoading.innerHTML = "<strong>THE WORLD COULD NOT LOAD</strong><span>CHECK WEBGL OR YOUR CONNECTION · USE THE PROJECT MAP BELOW</span>";
  }, 12000);
}

const radioTracks = [
  {
    title: "AI, with a human in the loop",
    label: "01 / AI + GOOD JUDGEMENT",
    text: "The next wave of AI is moving from chat windows into tools that can plan and take action. That makes the human part more important, not less: clear permissions, visible decisions, and a person who can step in when it matters.",
  },
  {
    title: "Money that can show its work",
    label: "02 / OPEN FINANCE + TRUST",
    text: "Digital finance keeps exploring new ways to make credit more portable and auditable. Machine learning can help surface a signal, and cryptographic records can help preserve a trail. Neither replaces consent, careful oversight, or a fair decision.",
  },
  {
    title: "Seeing language differently",
    label: "03 / ACCESSIBILITY + VISION",
    text: "Video models are getting better at recognizing movement, but sign languages are rich, contextual languages — not just a set of gestures. Small research demos can still be useful when they are honest about their vocabulary, data, and limits.",
  },
];
const trackButtons = document.querySelectorAll(".radio-track");
const radioPlay = document.querySelector("#radio-play");
const radioStatus = document.querySelector("#radio-status");
const radioTranscript = document.querySelector("#radio-transcript");
const radioPlayerLabel = document.querySelector("#radio-player-label");
const radioWave = document.querySelector(".radio-wave");
let selectedTrack = 0;
let activeUtterance = null;
let radioIsPlaying = false;

function setRadioPlaying(isPlaying) {
  radioIsPlaying = isPlaying;
  radioPlay?.setAttribute("aria-label", isPlaying ? "Stop selected track" : "Play selected track");
  if (radioPlay) radioPlay.querySelector("span").textContent = isPlaying ? "■" : "▶";
  radioWave?.classList.toggle("is-playing", isPlaying);
}

function stopRadio() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  activeUtterance = null;
  setRadioPlaying(false);
}

function selectTrack(index) {
  selectedTrack = index;
  const track = radioTracks[index];
  trackButtons.forEach((button, buttonIndex) => {
    const selected = index === buttonIndex;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  if (radioPlayerLabel) radioPlayerLabel.textContent = track.label;
  if (radioTranscript) radioTranscript.textContent = track.text;
  if (radioStatus) radioStatus.textContent = "READY WHEN YOU ARE · AUDIO IS OFF BY DEFAULT";
}

trackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    stopRadio();
    selectTrack(Number(button.dataset.track));
  });
});

radioPlay?.addEventListener("click", () => {
  if (radioIsPlaying) {
    stopRadio();
    if (radioStatus) radioStatus.textContent = "PLAYBACK STOPPED · PICK UP ANYTIME";
    return;
  }

  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    if (radioStatus) radioStatus.textContent = "SPOKEN PLAYBACK IS NOT AVAILABLE IN THIS BROWSER";
    return;
  }

  const utterance = new SpeechSynthesisUtterance(radioTracks[selectedTrack].text);
  utterance.lang = "en-IN";
  utterance.rate = 0.94;
  activeUtterance = utterance;
  utterance.onstart = () => {
    setRadioPlaying(true);
    if (radioStatus) radioStatus.textContent = "ON AIR · " + radioTracks[selectedTrack].label;
  };
  utterance.onend = () => {
    if (activeUtterance !== utterance) return;
    activeUtterance = null;
    setRadioPlaying(false);
    if (radioStatus) radioStatus.textContent = "END OF TRACK · PICK ANOTHER FREQUENCY";
  };
  utterance.onerror = () => {
    if (activeUtterance !== utterance) return;
    activeUtterance = null;
    setRadioPlaying(false);
    if (radioStatus) radioStatus.textContent = "AUDIO COULD NOT START · TRY AGAIN";
  };
  window.speechSynthesis.speak(utterance);
});

selectTrack(selectedTrack);

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
