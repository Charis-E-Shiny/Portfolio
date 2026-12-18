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
  drawArcade();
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

const canvas = document.querySelector("#arcade-canvas");
const context = canvas?.getContext("2d");
const locationLabel = document.querySelector("#arcade-location");
const arcadePrompt = document.querySelector("#arcade-prompt");
const zoneButtons = document.querySelectorAll("[data-zone]");
const zones = [
  { id: "ai", name: "AI LAB", title: "CADVoice · CAMOT-Sign", x: 210, y: 120, color: "#d3d3d3" },
  { id: "fintech", name: "FINTECH CAFE", title: "CredChain · MoneySplit", x: 690, y: 120, color: "#8e8e8e" },
  { id: "mobility", name: "MOBILITY BAY", title: "BusGo · Bengaluru", x: 210, y: 330, color: "#b5b5b5" },
  { id: "accessibility", name: "ACCESSIBILITY STUDIO", title: "CAMOT-Sign · inclusive tech", x: 690, y: 330, color: "#a0a0a0" },
];
const player = { x: 450, y: 220 };
let activeZone = null;
const world = { width: 900, height: 440 };

function arcadePalette() {
  const isLight = document.body.dataset.theme === "light";
  return {
    background: isLight ? "#dedede" : "#171717",
    grid: isLight ? "rgba(35, 35, 35, .08)" : "rgba(210, 210, 210, .07)",
    path: isLight ? "rgba(73, 73, 73, .24)" : "rgba(195, 195, 195, .18)",
    text: isLight ? "#262626" : "#e4e4e4",
    muted: isLight ? "#666666" : "#858585",
  };
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function drawArcade() {
  if (!canvas || !context) return;
  const palette = arcadePalette();
  const pixelRatio = window.devicePixelRatio || 1;
  const displayWidth = Math.max(1, canvas.clientWidth);
  const displayHeight = displayWidth * world.height / world.width;
  canvas.style.height = `${displayHeight}px`;
  canvas.width = Math.round(displayWidth * pixelRatio);
  canvas.height = Math.round(displayHeight * pixelRatio);
  context.setTransform(canvas.width / world.width, 0, 0, canvas.height / world.height, 0, 0);
  context.fillStyle = palette.background;
  context.fillRect(0, 0, world.width, world.height);

  context.strokeStyle = palette.grid;
  context.lineWidth = 1;
  for (let x = 20; x < world.width; x += 32) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, world.height);
    context.stroke();
  }
  for (let y = 16; y < world.height; y += 32) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(world.width, y);
    context.stroke();
  }

  context.strokeStyle = palette.path;
  context.lineWidth = 2;
  context.setLineDash([6, 8]);
  context.beginPath();
  context.moveTo(450, 220);
  context.lineTo(210, 120);
  context.moveTo(450, 220);
  context.lineTo(690, 120);
  context.moveTo(450, 220);
  context.lineTo(210, 330);
  context.moveTo(450, 220);
  context.lineTo(690, 330);
  context.stroke();
  context.setLineDash([]);

  zones.forEach((zone) => {
    const selected = activeZone?.id === zone.id;
    context.globalAlpha = selected ? 0.22 : 0.12;
    context.fillStyle = zone.color;
    context.beginPath();
    context.arc(zone.x, zone.y, selected ? 62 : 54, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;
    context.strokeStyle = zone.color;
    context.lineWidth = selected ? 2 : 1;
    context.beginPath();
    context.arc(zone.x, zone.y, selected ? 39 : 33, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = zone.color;
    context.beginPath();
    context.arc(zone.x, zone.y, 3, 0, Math.PI * 2);
    context.fill();
    context.textAlign = "center";
    context.fillStyle = palette.text;
    context.font = "500 11px Arial, sans-serif";
    context.fillText(zone.name, zone.x, zone.y + 61);
    context.fillStyle = palette.muted;
    context.font = "9px Arial, sans-serif";
    context.fillText(zone.title, zone.x, zone.y + 77);
  });

  context.save();
  context.translate(player.x, player.y);
  context.fillStyle = "rgba(0, 0, 0, .24)";
  roundedRect(context, -12, -9, 26, 28, 4);
  context.fill();
  context.fillStyle = "#d3d3d3";
  roundedRect(context, -11, -11, 22, 23, 4);
  context.fill();
  context.fillStyle = "#282828";
  context.font = "600 10px Arial, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText("C", 0, 0);
  context.fillStyle = palette.text;
  context.font = "8px Arial, sans-serif";
  context.fillText("YOU", 0, 22);
  context.restore();

  if (!activeZone) {
    context.fillStyle = palette.muted;
    context.textAlign = "center";
    context.font = "9px Arial, sans-serif";
    context.fillText("THE LOBBY", 450, 260);
  }
}

function updateArcadeLocation() {
  const nearest = zones.find((zone) => Math.hypot(player.x - zone.x, player.y - zone.y) < 70) || null;
  activeZone = nearest;
  const location = nearest ? nearest.name : "THE LOBBY";
  if (locationLabel) locationLabel.textContent = `YOU ARE AT: ${location}`;
  if (arcadePrompt) {
    arcadePrompt.innerHTML = nearest
      ? `<strong>${nearest.name}</strong> · ${nearest.title} <span>— PICK ANOTHER DESTINATION ↓</span>`
      : "MOVE WITH ARROW KEYS / WASD <span>OR PICK A DESTINATION BELOW ↓</span>";
  }
  zoneButtons.forEach((button) => button.classList.toggle("is-active", button.dataset.zone === nearest?.id));
  drawArcade();
}

function movePlayer(dx, dy) {
  player.x = Math.max(35, Math.min(world.width - 35, player.x + dx));
  player.y = Math.max(32, Math.min(world.height - 40, player.y + dy));
  updateArcadeLocation();
}

const arcadeMoves = {
  ArrowUp: [0, -22],
  w: [0, -22],
  W: [0, -22],
  ArrowDown: [0, 22],
  s: [0, 22],
  S: [0, 22],
  ArrowLeft: [-22, 0],
  a: [-22, 0],
  A: [-22, 0],
  ArrowRight: [22, 0],
  d: [22, 0],
  D: [22, 0],
};

canvas?.addEventListener("keydown", (event) => {
  const direction = arcadeMoves[event.key];
  if (!direction) return;
  event.preventDefault();
  movePlayer(direction[0], direction[1]);
});

document.querySelectorAll("[data-move]").forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.move;
    const steps = {
      up: [0, -38],
      down: [0, 38],
      left: [-38, 0],
      right: [38, 0],
    };
    const [dx, dy] = steps[direction];
    movePlayer(dx, dy);
    canvas?.focus();
  });
});

zoneButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const zone = zones.find((item) => item.id === button.dataset.zone);
    if (!zone) return;
    player.x = zone.x;
    player.y = zone.y;
    updateArcadeLocation();
    canvas?.focus();
  });
});

canvas?.addEventListener("click", (event) => {
  const bounds = canvas.getBoundingClientRect();
  player.x = (event.clientX - bounds.left) / bounds.width * world.width;
  player.y = (event.clientY - bounds.top) / bounds.height * world.height;
  updateArcadeLocation();
  canvas.focus();
});

window.addEventListener("resize", drawArcade);
updateArcadeLocation();

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());
