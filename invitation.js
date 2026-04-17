/**
 * Легкий паралакс декору та повага до prefers-reduced-motion.
 */
(function () {
  const invitation = document.querySelector(".invitation");
  const decor = document.querySelector(".invitation__decor");

  if (!invitation || !decor) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  const maxShift = 14;

  function tick() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    decor.style.setProperty("--parallax-x", `${currentX.toFixed(2)}px`);
    decor.style.setProperty("--parallax-y", `${currentY.toFixed(2)}px`);

    if (
      Math.abs(targetX - currentX) > 0.05 ||
      Math.abs(targetY - currentY) > 0.05
    ) {
      frame = requestAnimationFrame(tick);
    } else {
      frame = 0;
    }
  }

  function scheduleTick() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  invitation.addEventListener(
    "pointermove",
    (e) => {
      const rect = invitation.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = nx * maxShift;
      targetY = ny * maxShift * 0.65;
      scheduleTick();
    },
    { passive: true }
  );

  invitation.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
    scheduleTick();
  });
})();

/** Фонова музика — той самий трек і логіка, що на головному сайті */
document.addEventListener("DOMContentLoaded", () => {
  const nameField = document.querySelector(".invitation__body .field");
  const rawHref = window.location.href;
  const fileName = window.location.pathname.split("/").pop() || "";

  const extractName = () => {
    const search = window.location.search.replace(/^\?/, "");
    const hash = window.location.hash.replace(/^#/, "");
    const pathTail = window.location.pathname.split("/").filter(Boolean).pop() || "";
    const candidates = [search, hash, pathTail];

    for (const candidate of candidates) {
      if (!candidate) continue;
      const value = candidate.split(/[&#?]/)[0].trim();
      if (!value) continue;
      try {
        return decodeURIComponent(value).replace(/^\/+/, "").trim();
      } catch {
        return value.replace(/^\/+/, "").trim();
      }
    }

    const afterFileName = (() => {
      const idx = rawHref.lastIndexOf(fileName);
      if (idx === -1) return "";
      return rawHref.slice(idx + fileName.length).replace(/^[?#&]/, "");
    })();

    if (!afterFileName) return "";
    const value = afterFileName.split(/[&#?]/)[0].trim();
    try {
      return decodeURIComponent(value).replace(/^\/+/, "").trim();
    } catch {
      return value.replace(/^\/+/, "").trim();
    }
  };

  const cleanName = extractName();

  if (nameField && cleanName) {
    nameField.textContent = cleanName;
  }

  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");

  if (!bgMusic || !musicToggle) return;

  const musicIcon = musicToggle.querySelector("i");
  bgMusic.volume = 0.4;

  function setPlayingUi(playing) {
    musicToggle.classList.toggle("playing", playing);
    if (!musicIcon) return;
    musicIcon.classList.toggle("fa-play", !playing);
    musicIcon.classList.toggle("fa-pause", playing);
  }

  musicToggle.classList.add("visible");

  bgMusic.play().then(() => setPlayingUi(true)).catch(() => {
    setPlayingUi(false);
  });

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      void bgMusic.play().then(() => setPlayingUi(true));
    } else {
      bgMusic.pause();
      setPlayingUi(false);
    }
  });
});
