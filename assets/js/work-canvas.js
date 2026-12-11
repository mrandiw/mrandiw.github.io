// Interactive Draggable / Scrollable / Keyboard-Navigable WorkCanvas (/work)
import { PROJECTS } from "./data.js";

export function mountWorkCanvas(viewport, stage, onSelect) {
  const isMobile = () => window.innerWidth < 768;
  const cols = isMobile() ? 2 : 4;
  const cellW = isMobile() ? 330 : 460;
  const cellH = isMobile() ? 290 : 360;

  // Deterministic organic scatter matching Framer WorkCanvas feel
  const offsets = [
    [-24, -18], [32, 46], [-18, -32], [28, 22],
    [36, -12], [-30, 38], [22, -26], [-26, 30],
    [-16, 20], [34, -22], [-28, 34], [20, -16],
    [16, 26], [-24, -14],
  ];

  const cards = PROJECTS.map((project, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const [ox, oy] = offsets[i % offsets.length];
    const x = col * cellW + ox + 120;
    const y = row * cellH + oy + 120;

    const el = document.createElement("article");
    el.className = "canvas-card";
    el.dataset.filter = project.filter;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.innerHTML = `
      <div class="canvas-card-img">
        <img src="${project.thumb}" alt="${project.title}" loading="lazy" />
      </div>
      <div class="canvas-card-meta">
        <div>
          <strong>${project.title}</strong>
          <span>${project.category} &middot; ${project.year}</span>
        </div>
        <span class="canvas-card-arrow" aria-hidden="true">&nearr;</span>
      </div>
    `;
    el.addEventListener("click", () => {
      if (dragDistance < 8) onSelect(project);
    });
    stage.appendChild(el);
    return { el, project, x, y };
  });

  const totalW = cols * cellW + 280;
  const totalH = Math.ceil(PROJECTS.length / cols) * cellH + 280;

  // Camera state with smooth inertia
  let x = (window.innerWidth - totalW) * 0.35;
  let y = 36;
  let tx = x;
  let ty = y;
  let vx = 0;
  let vy = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let dragDistance = 0;

  const clampTarget = () => {
    const padX = Math.max(120, window.innerWidth * 0.25);
    const padY = Math.max(120, window.innerHeight * 0.25);
    const minX = window.innerWidth - totalW - padX;
    const maxX = padX;
    const minY = window.innerHeight - totalH - padY;
    const maxY = padY;
    tx = Math.max(minX, Math.min(maxX, tx));
    ty = Math.max(minY, Math.min(maxY, ty));
  };

  clampTarget();
  x = tx;
  y = ty;

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    dragging = true;
    dragDistance = 0;
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    vx = vy = 0;
    viewport.classList.add("is-dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragDistance += Math.hypot(dx, dy);
    tx += dx;
    ty += dy;
    vx = dx;
    vy = dy;
    clampTarget();
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove("is-dragging");
    tx += vx * 8;
    ty += vy * 8;
    clampTarget();
  };
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      tx -= e.deltaX * 1.1;
      ty -= e.deltaY * 1.1;
      clampTarget();
    },
    { passive: false }
  );

  window.addEventListener("keydown", (e) => {
    const step = 180;
    if (e.key === "ArrowLeft") tx += step;
    else if (e.key === "ArrowRight") tx -= step;
    else if (e.key === "ArrowUp") ty += step;
    else if (e.key === "ArrowDown") ty -= step;
    else return;
    clampTarget();
  });

  function tick() {
    x += (tx - x) * 0.11;
    y += (ty - y) * 0.11;
    stage.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    setFilter(filter) {
      cards.forEach(({ el, project }) => {
        const match = filter === "all" || project.filter === filter;
        el.classList.toggle("is-dimmed", !match);
      });
    },
    resetView() {
      tx = (window.innerWidth - totalW) * 0.35;
      ty = 36;
      clampTarget();
    },
  };
}
