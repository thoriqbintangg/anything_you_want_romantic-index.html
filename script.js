
const discoverBtn = document.getElementById("discoverBtn");

discoverBtn.addEventListener("click", () => {
  document.getElementById("letter").scrollIntoView({
    behavior: "smooth"
  });
});

const song = document.getElementById("song");
const playButton = document.getElementById("play");
const progress = document.getElementById("audioProgress");
const audioTrack = document.getElementById("audioTrack");
const timeLabel = document.getElementById("audioTime");
const audioNote = document.getElementById("audioNote");
const secretButton = document.getElementById("secretButton");
const secretMessage = document.getElementById("secretMessage");
const floatingHearts = document.getElementById("floatingHearts");

song.src = "anything.MP3";
song.load();

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${mins}:${secs}`;
}

playButton.addEventListener("click", () => {
  if (song.paused) {
    song.play().catch(() => {
      audioNote.textContent = "Lagu tidak dapat diputar.";
    });
  } else {
    song.pause();
  }
});

function seekFromPointer(event) {
  if (!Number.isFinite(song.duration)) return;

  const bounds = audioTrack.getBoundingClientRect();
  const position = (event.clientX - bounds.left) / bounds.width;
  song.currentTime = Math.min(Math.max(position, 0), 1) * song.duration;
}

audioTrack.addEventListener("click", seekFromPointer);

audioTrack.addEventListener("keydown", (event) => {
  if (!Number.isFinite(song.duration)) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  const direction = event.key === "ArrowRight" ? 1 : -1;
  song.currentTime = Math.min(
    Math.max(song.currentTime + direction * 5, 0),
    song.duration
  );
});

song.addEventListener("timeupdate", () => {
  const percent = song.duration
    ? (song.currentTime / song.duration) * 100
    : 0;

  progress.style.width = `${percent}%`;
  timeLabel.textContent =
    `${formatTime(song.currentTime)} / ${formatTime(song.duration)}`;
  audioTrack.setAttribute("aria-valuenow", String(Math.round(percent)));
});

song.addEventListener("loadedmetadata", () => {
  audioNote.textContent = "Anything You Want — Reality Club";
  timeLabel.textContent = `0:00 / ${formatTime(song.duration)}`;
  audioTrack.setAttribute("aria-valuemax", String(Math.round(song.duration)));
});

song.addEventListener("error", () => {
  audioNote.textContent = "File lagu tidak ditemukan.";
});

song.addEventListener("play", () => {
  playButton.textContent = "Ⅱ";
  playButton.setAttribute("aria-label", "Jeda lagu");
  playButton.setAttribute("aria-pressed", "true");
});

song.addEventListener("pause", () => {
  playButton.textContent = "▶";
  playButton.setAttribute("aria-label", "Putar lagu");
  playButton.setAttribute("aria-pressed", "false");
});

song.addEventListener("ended", () => {
  playButton.textContent = "▶";
});

secretButton.addEventListener("click", () => {
  const isOpen = secretButton.getAttribute("aria-expanded") === "true";
  secretButton.setAttribute("aria-expanded", String(!isOpen));
  secretMessage.classList.toggle("is-visible", !isOpen);
  secretButton.classList.toggle("is-open", !isOpen);

  if (!isOpen) {
    secretMessage.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
});

function createHeart() {
  const heart = document.createElement("span");
  heart.textContent = Math.random() > 0.5 ? "♡" : "♥";
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.animationDuration = `${4 + Math.random() * 3}s`;
  heart.style.fontSize = `${12 + Math.random() * 14}px`;
  floatingHearts.appendChild(heart);

  window.setTimeout(() => heart.remove(), 7000);
}

setInterval(createHeart, 2600);

const revealItems = document.querySelectorAll(
  ".letter, .memory-card, .music-card, .ending"
);

revealItems.forEach((item) => item.classList.add("reveal"));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const canvas = document.getElementById("sparkleCanvas");
const context = canvas.getContext("2d");
const particles = [];
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;
let pointerActive = false;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function addSparkles(x, y, count = 10) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 2.2;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.5,
      size: 1 + Math.random() * 3,
      life: 1,
      decay: 0.018 + Math.random() * 0.018
    });
  }
}

window.addEventListener("pointermove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
  pointerActive = event.pointerType !== "touch";

  if (pointerActive && Math.random() > 0.94) {
    addSparkles(pointerX, pointerY, 1);
  }
});

window.addEventListener("pointerdown", (event) => {
  addSparkles(event.clientX, event.clientY, 16);
});

function animateSparkles() {
  context.clearRect(0, 0, window.innerWidth, window.innerHeight);

  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.025;
    particle.life -= particle.decay;

    if (particle.life <= 0) {
      particles.splice(index, 1);
      continue;
    }

    context.save();
    context.translate(particle.x, particle.y);
    context.globalAlpha = particle.life;
    context.fillStyle = "#f3bed5";
    context.shadowBlur = 8;
    context.shadowColor = "#e9a9c7";
    context.beginPath();
    context.arc(0, 0, particle.size, 0, Math.PI * 2);
    context.fill();
    context.restore();
  }

  requestAnimationFrame(animateSparkles);
}

animateSparkles();

window.addEventListener("scroll", () => {
  const offset = Math.min(window.scrollY * 0.12, 80);
  document.documentElement.style.setProperty("--scroll-glow", `${offset}px`);
}, { passive: true });

