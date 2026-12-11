// Interactive WebGL2 3D Lanyard Engine (ported from Framer Lanyard template)
// Zero-dependency Position-Based Dynamics + PBR WebGL2 shaders

const DEFAULTS = {
  background: "Image",
  backgroundColor: "#040A18",
  backgroundColor2: "#00215B",
  backgroundImage: { src: "assets/img/lanyard-bg.jpg" },
  imageOverlay: 0.14,
  showPhoto: true,
  photo: { src: "assets/img/andi-lanyard-photo.jpg" },
  fallbackPhoto: "assets/img/andi-original.jpg",
  photoStyle: "Color",
  name: "Andi",
  role: "Senior Backend Engineer",
  tag: "Open for Projects",
  company: "Andi Portfolio",
  topRight: "2026",
  footer: "GITHUB/MRANDIW",
  backText: "Senior Backend Engineer · Go · PHP · Cloud · AI. Drag, spin & explore.",
  textColor: "#FFFFFF",
  accentColor: "#1E56C5",
  tagTextColor: "#FFFFFF",
  nameFont: { fontFamily: "Geist, Inter, system-ui, sans-serif", fontWeight: 500 },
  labelFont: { fontFamily: "'Geist Mono', ui-monospace, monospace", fontWeight: 400 },
  edgeColor: "#1A2B4C",
  strapColor: "#0A327A",
  strapText: "ANDI  WIBOWO",
  strapTextColor: "#FFFFFF",
  clipFinish: "Black",
  cardSize: 50,
  cardPosition: 49,
  anchorX: 50,
  gravity: 1,
  damping: 0.32,
  pullRange: 0.65,
  idleMotion: true,
  dropIn: true,
  lightAngle: -32,
  lightIntensity: 1.05,
  gloss: 0.72,
  cardTone: "Natural",
  shadow: true,
  shadowOpacity: 0.42,
};

// World constants (1 unit = card height)
const CARD_W = 0.72;
const CARD_H = 1;
const CARD_T = 0.016;
const CARD_R = 0.05;
const HOLE_Y = CARD_H / 2 - 0.062;
const HOLE_R = 0.026;
const RING_R = 0.06;
const RING_WIRE = 0.0075;
const CRIMP_EYE = 0.064;
const EDGE_MARGIN = 0.035;
const CLIP_LEN = CRIMP_EYE + RING_R * 2 + HOLE_R - RING_WIRE;
const STRAP_W = 0.1;
const ROPE_NODES = 14;
const FOV = (30 * Math.PI) / 180;
const STEP = 1 / 180;
const ITER = 14;
const TEX_W = 1024;
const TEX_H = Math.round(TEX_W / CARD_W);

function textureScale() {
  if (typeof window === "undefined") return 2;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  return coarse ? 1.5 : 2;
}

// Vector helpers
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

function rotateAround(v, axis, ang) {
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  const k = axis;
  const kxv = cross(k, v);
  const kdv = dot(k, v);
  return [
    v[0] * c + kxv[0] * s + k[0] * kdv * (1 - c),
    v[1] * c + kxv[1] * s + k[1] * kdv * (1 - c),
    v[2] * c + kxv[2] * s + k[2] * kdv * (1 - c),
  ];
}

function frameMatrix(x, y, z, o, s = 1) {
  return new Float32Array([
    x[0] * s, x[1] * s, x[2] * s, 0,
    y[0] * s, y[1] * s, y[2] * s, 0,
    z[0] * s, z[1] * s, z[2] * s, 0,
    o[0], o[1], o[2], 1,
  ]);
}

let colorCtx = null;
function parseColor(c, fallback = [0.5, 0.5, 0.5]) {
  if (typeof document === "undefined") return fallback;
  if (!colorCtx) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 1;
    colorCtx = cv.getContext("2d", { willReadFrequently: true });
  }
  if (!colorCtx) return fallback;
  colorCtx.clearRect(0, 0, 1, 1);
  colorCtx.fillStyle = "#000";
  colorCtx.fillStyle = c;
  colorCtx.fillRect(0, 0, 1, 1);
  const d = colorCtx.getImageData(0, 0, 1, 1).data;
  return [d[0] / 255, d[1] / 255, d[2] / 255];
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src || typeof Image === "undefined") return resolve(null);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function fontString(f, size, fallbackFamily, fallbackWeight) {
  const family = f?.fontFamily || fallbackFamily;
  const weight = f?.fontWeight || fallbackWeight;
  const style = f?.fontStyle === "italic" ? "italic " : "";
  return `${style}${weight} ${size}px ${family}`;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawCover(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * s;
  const ih = img.naturalHeight * s;
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}

function setSpacing(ctx, em, size) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${em * size}px`;
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function drawBarcode(ctx, seed, x, y, w, h, color) {
  let s = hash(seed) || 1;
  const rnd = () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1000) / 1000;
  };
  ctx.fillStyle = color;
  let cx = x;
  while (cx < x + w) {
    const bw = 2 + Math.floor(rnd() * 3) * 2;
    if (rnd() > 0.35) ctx.fillRect(cx, y, Math.min(bw, x + w - cx), h);
    cx += bw + 2 + Math.floor(rnd() * 2) * 2;
  }
}

let grainCanvas = null;
function getGrain() {
  if (grainCanvas) return grainCanvas;
  const c = document.createElement("canvas");
  c.width = c.height = 160;
  const ctx = c.getContext("2d");
  const d = ctx.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.random() * 255;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
    d.data[i + 3] = 255;
  }
  ctx.putImageData(d, 0, 0);
  grainCanvas = c;
  return c;
}

function wrapLines(ctx, text, maxW) {
  const out = [];
  for (const para of text.split(/\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    let line = "";
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) {
        out.push(line);
        line = w;
      } else line = t;
    }
    if (line) out.push(line);
  }
  return out;
}

const PHOTO_RECT = [76, 176, TEX_W - 152, 640];
const PHOTO_RADIUS = 30;

function paintBackground(ctx, p, a) {
  const W = TEX_W;
  const H = TEX_H;
  ctx.fillStyle = p.backgroundColor;
  ctx.fillRect(0, 0, W, H);
  if (p.background === "Image" && a.bg) {
    drawCover(ctx, a.bg, 0, 0, W, H);
    if (p.imageOverlay > 0) {
      ctx.fillStyle = `rgba(0,0,0,${p.imageOverlay})`;
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    // Rich procedural royal-blue light-trail fallback matching the Archipelago navy theme
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#040A18");
    g.addColorStop(0.42, "#001742");
    g.addColorStop(0.72, "#1A4BB8");
    g.addColorStop(1, "#040A18");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const glow1 = ctx.createRadialGradient(W * 0.78, H * 0.62, 30, W * 0.65, H * 0.64, W * 0.78);
    glow1.addColorStop(0, "rgba(79, 140, 255, 0.72)");
    glow1.addColorStop(0.45, "rgba(0, 33, 91, 0.45)");
    glow1.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2 = ctx.createRadialGradient(W * 0.25, H * 0.75, 20, W * 0.3, H * 0.75, W * 0.6);
    glow2.addColorStop(0, "rgba(125, 211, 252, 0.38)");
    glow2.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);
  }
  ctx.save();
  ctx.globalAlpha = 0.045;
  ctx.globalCompositeOperation = "overlay";
  ctx.fillStyle = ctx.createPattern(getGrain(), "repeat");
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawFront(ctx, p, a) {
  const W = TEX_W;
  const H = TEX_H;
  const pad = 76;
  paintBackground(ctx, p, a);
  const labelFamily = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
  const nameFamily = "Geist, Inter, system-ui, -apple-system, sans-serif";

  // Top row
  ctx.textBaseline = "alphabetic";
  if (a.logo) {
    const lh = 58;
    const lw = (a.logo.naturalWidth / a.logo.naturalHeight) * lh;
    ctx.drawImage(a.logo, pad, 66, Math.min(lw, 300), lh);
  } else if (p.company) {
    ctx.fillStyle = p.textColor;
    ctx.font = fontString(p.nameFont, 40, nameFamily, 500);
    setSpacing(ctx, -0.02, 40);
    ctx.fillText(p.company, pad, 112);
  }
  if (p.topRight) {
    ctx.font = fontString(p.labelFont, 26, labelFamily, 400);
    setSpacing(ctx, 0.08, 26);
    ctx.fillStyle = p.textColor;
    ctx.globalAlpha = 0.85;
    ctx.textAlign = "right";
    ctx.fillText(p.topRight.toUpperCase(), W - pad, 110);
    ctx.textAlign = "left";
    ctx.globalAlpha = 1;
  }

  // Photo
  const hasPhoto = p.showPhoto && !!a.photo;
  let y = 360;
  if (hasPhoto) {
    const [px, py, pw, ph] = PHOTO_RECT;
    ctx.save();
    roundRectPath(ctx, px, py, pw, ph, PHOTO_RADIUS);
    ctx.clip();
    if (p.photoStyle === "Mono") ctx.filter = "grayscale(1) contrast(1.08)";
    drawCover(ctx, a.photo, px, py, pw, ph);
    ctx.filter = "none";
    const shade = ctx.createLinearGradient(0, py + ph * 0.55, 0, py + ph);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,0.42)");
    ctx.fillStyle = shade;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();
    y = py + ph + 64;
  } else {
    y = 640;
  }

  // Tag pill
  if (p.tag) {
    const size = 25;
    ctx.font = fontString(p.labelFont, size, labelFamily, 500);
    setSpacing(ctx, 0.1, size);
    const t = p.tag.toUpperCase();
    const tw = ctx.measureText(t).width;
    const bh = 48;
    roundRectPath(ctx, pad, y, tw + 44, bh, bh / 2);
    ctx.fillStyle = p.accentColor;
    ctx.fill();
    ctx.fillStyle = p.tagTextColor || "#FFFFFF";
    ctx.fillText(t, pad + 22, y + 33);
    y += bh + 34;
  }

  // Name
  let size = 114;
  const maxW = W - pad * 2;
  let lines = [];
  for (; size >= 64; size -= 4) {
    ctx.font = fontString(p.nameFont, size, nameFamily, 500);
    setSpacing(ctx, -0.035, size);
    lines = wrapLines(ctx, p.name || "", maxW);
    if (lines.length <= 2 && lines.every((l) => ctx.measureText(l).width <= maxW)) break;
  }
  ctx.fillStyle = p.textColor;
  lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, pad, y + size * 0.86 + i * size * 0.98));
  y += size * 0.98 * Math.min(lines.length, 2) + 26;

  // Role
  if (p.role) {
    const rs = 28;
    ctx.font = fontString(p.labelFont, rs, labelFamily, 400);
    setSpacing(ctx, 0.14, rs);
    ctx.globalAlpha = 0.78;
    ctx.fillText(p.role.toUpperCase(), pad, y + rs);
    ctx.globalAlpha = 1;
  }

  // Footer
  const fy = H - 128;
  ctx.save();
  ctx.strokeStyle = p.textColor;
  ctx.globalAlpha = 0.28;
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, fy - 34);
  ctx.lineTo(W - pad, fy - 34);
  ctx.stroke();
  ctx.restore();
  if (p.footer) {
    ctx.font = fontString(p.labelFont, 25, labelFamily, 400);
    setSpacing(ctx, 0.1, 25);
    ctx.fillStyle = p.textColor;
    ctx.globalAlpha = 0.82;
    ctx.fillText(p.footer.toUpperCase(), pad, fy + 30);
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.85;
  drawBarcode(ctx, p.name + p.company, W - pad - 230, fy - 2, 230, 44, p.textColor);
  ctx.globalAlpha = 1;
}

function drawBack(ctx, p, a) {
  const W = TEX_W;
  const H = TEX_H;
  paintBackground(ctx, p, a);
  const labelFamily = "'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
  const nameFamily = "Geist, Inter, system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = p.textColor;
  if (a.logo) {
    const lh = 120;
    const lw = Math.min((a.logo.naturalWidth / a.logo.naturalHeight) * lh, 600);
    ctx.drawImage(a.logo, (W - lw) / 2, 560, lw, lh);
  } else if (p.company) {
    ctx.font = fontString(p.nameFont, 88, nameFamily, 600);
    setSpacing(ctx, -0.035, 88);
    ctx.fillText(p.company, W / 2, 650);
  }
  if (p.backText) {
    ctx.font = fontString(p.labelFont, 26, labelFamily, 400);
    setSpacing(ctx, 0.06, 26);
    ctx.globalAlpha = 0.72;
    wrapLines(ctx, p.backText.toUpperCase(), 660).forEach((l, i) =>
      ctx.fillText(l, W / 2, 750 + i * 42)
    );
    ctx.globalAlpha = 1;
  }
  ctx.globalAlpha = 0.82;
  drawBarcode(ctx, p.company + p.footer, W / 2 - 180, H - 250, 360, 60, p.textColor);
  ctx.globalAlpha = 1;
  if (p.footer) {
    ctx.font = fontString(p.labelFont, 24, labelFamily, 400);
    setSpacing(ctx, 0.1, 24);
    ctx.globalAlpha = 0.75;
    ctx.fillText(p.footer.toUpperCase(), W / 2, H - 140);
    ctx.globalAlpha = 1;
  }
  ctx.textAlign = "left";
}

const STRAP_TEX_W = 512;
function drawStrap(p) {
  const W = STRAP_TEX_W;
  const text = (p.strapText || "").toUpperCase();
  const gap = 420;
  const measure = document.createElement("canvas").getContext("2d");
  let fs = 188;
  let font = fontString(p.labelFont, fs, "'Geist Mono', ui-monospace, monospace", 600);
  measure.font = font;
  setSpacing(measure, 0.04, fs);
  let tw = text ? measure.measureText(text).width : 0;
  if (tw + gap > 4000) {
    fs = Math.max(80, Math.floor(fs * ((4000 - gap) / tw)));
    font = fontString(p.labelFont, fs, "'Geist Mono', ui-monospace, monospace", 600);
    measure.font = font;
    setSpacing(measure, 0.04, fs);
    tw = measure.measureText(text).width;
  }
  const weft = 14;
  const tile = Math.ceil(Math.max(1024, Math.min(4096, tw + gap)) / (weft * 2)) * (weft * 2);

  const mask = document.createElement("canvas");
  mask.width = W;
  mask.height = tile;
  const mctx = mask.getContext("2d");
  if (text) {
    mctx.save();
    mctx.translate(W / 2, gap / 2);
    mctx.rotate(Math.PI / 2);
    mctx.font = font;
    setSpacing(mctx, 0.04, fs);
    mctx.fillStyle = "#fff";
    mctx.textBaseline = "middle";
    mctx.fillText(text, 0, 6);
    mctx.restore();
  }
  const ink = mctx.getImageData(0, 0, W, tile).data;
  const base = parseColor(p.strapColor);
  const inkC = parseColor(p.strapTextColor);
  const color = document.createElement("canvas");
  color.width = W;
  color.height = tile;
  const height = document.createElement("canvas");
  height.width = W;
  height.height = tile;
  const cctx = color.getContext("2d");
  const hctx = height.getContext("2d");
  const cd = cctx.createImageData(W, tile);
  const hd = hctx.createImageData(W, tile);
  const rib = 30;
  let seed = 1234567;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const colNoise = new Float32Array(W);
  for (let x = 0; x < W; x++) colNoise[x] = rnd() - 0.5;
  for (let y = 0; y < tile; y++) {
    for (let x = 0; x < W; x++) {
      const edge = Math.min(x, W - 1 - x);
      const selvage = edge < 30;
      const period = selvage ? 12 : rib;
      const ribIndex = Math.floor(x / period);
      const r = 0.5 + 0.5 * Math.cos((2 * Math.PI * x) / period);
      const ribH = Math.pow(r, 0.45);
      const off = ribIndex % 2 ? weft / 2 : 0;
      const wf = 0.5 + 0.5 * Math.cos((2 * Math.PI * (y + off)) / weft);
      const fibre = (rnd() - 0.5) * 0.18 + colNoise[x] * 0.25;
      let h = 0.66 * ribH + 0.28 * wf * ribH + 0.04 + fibre * 0.45;
      if (selvage) h = h * 0.9 + 0.12;
      if (edge < 4) h *= 0.6;
      h = Math.max(0, Math.min(1, h));
      const shade = 0.52 + 0.62 * h + fibre * 0.1;
      const k = (y * W + x) * 4;
      const ia = (ink[k + 3] / 255) * (0.82 + 0.3 * h);
      const edgeDark = 0.7 + 0.3 * Math.min(1, edge / 10);
      for (let c = 0; c < 3; c++) {
        const fabric = base[c] * shade + 0.075 * h * h;
        const printed = inkC[c] * (0.9 + 0.12 * h);
        const v = (fabric * (1 - ia) + printed * ia) * edgeDark;
        cd.data[k + c] = Math.max(0, Math.min(255, Math.round(v * 255)));
      }
      cd.data[k + 3] = 255;
      const hv = Math.round(h * 255);
      hd.data[k] = hd.data[k + 1] = hd.data[k + 2] = hv;
      hd.data[k + 3] = 255;
    }
  }
  cctx.putImageData(cd, 0, 0);
  hctx.putImageData(hd, 0, 0);
  return { color, height, tile };
}

// Geometry builders
function cardOutline() {
  const pts = [];
  const hw = CARD_W / 2 - CARD_R;
  const hh = CARD_H / 2 - CARD_R;
  const corners = [
    [hw, hh, 0],
    [-hw, hh, Math.PI / 2],
    [-hw, -hh, Math.PI],
    [hw, -hh, (3 * Math.PI) / 2],
  ];
  const seg = 10;
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= seg; i++) {
      const a = a0 + (i / seg) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * CARD_R, cy + Math.sin(a) * CARD_R, Math.cos(a), Math.sin(a)]);
    }
  }
  return pts;
}

function buildCardMeshes() {
  const o = cardOutline();
  const face = [];
  for (let i = 0; i < o.length; i++) {
    const a = o[i];
    const b = o[(i + 1) % o.length];
    face.push(0, 0, 0, 0, 0, a[0], a[1], 0, 0, 0, b[0], b[1], 0, 0, 0);
  }
  const side = [];
  for (let i = 0; i <= o.length; i++) {
    const a = o[i % o.length];
    side.push(a[0], a[1], 1, a[2], a[3], a[0], a[1], -1, a[2], a[3]);
  }
  return { face: new Float32Array(face), side: new Float32Array(side), sideCount: (o.length + 1) * 2 };
}

function tubeMesh(path, radius, radial, out, capEnd = true) {
  const n = path.length;
  const T = [];
  for (let i = 0; i < n; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(n - 1, i + 1)];
    T.push(norm(sub(b, a)));
  }
  let N = Math.abs(T[0][0]) < 0.9 ? norm(cross(T[0], [1, 0, 0])) : norm(cross(T[0], [0, 1, 0]));
  const rings = [];
  for (let i = 0; i < n; i++) {
    N = norm(sub(N, mul(T[i], dot(N, T[i]))));
    const B = cross(T[i], N);
    const ring = [];
    for (let k = 0; k <= radial; k++) {
      const a = (k / radial) * Math.PI * 2;
      const nn = add(mul(N, Math.cos(a)), mul(B, Math.sin(a)));
      ring.push({ p: add(path[i], mul(nn, radius)), n: nn });
    }
    rings.push(ring);
  }
  const push = (v) => out.push(v.p[0], v.p[1], v.p[2], v.n[0], v.n[1], v.n[2]);
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < radial; k++) {
      const a = rings[i][k];
      const b = rings[i][k + 1];
      const c = rings[i + 1][k];
      const d = rings[i + 1][k + 1];
      push(a); push(c); push(b);
      push(b); push(c); push(d);
    }
  }
  if (capEnd) {
    for (const [idx, dir] of [[0, -1], [n - 1, 1]]) {
      const center = path[idx];
      const cn = mul(T[idx], dir);
      for (let k = 0; k < radial; k++) {
        const a = rings[idx][k];
        const b = rings[idx][k + 1];
        out.push(center[0], center[1], center[2], cn[0], cn[1], cn[2]);
        out.push(a.p[0], a.p[1], a.p[2], cn[0], cn[1], cn[2]);
        out.push(b.p[0], b.p[1], b.p[2], cn[0], cn[1], cn[2]);
      }
    }
  }
}

function boxMesh(min, max, out) {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const faces = [
    [[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]],
    [[-1, 0, 0], [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]]],
    [[0, 1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]],
    [[0, -1, 0], [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]]],
    [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]],
    [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]],
  ];
  for (const [n, q] of faces) {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      out.push(q[i][0], q[i][1], q[i][2], n[0], n[1], n[2]);
    }
  }
}

function circlePath(center, r, plane, seg = 48) {
  const pts = [];
  for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(
      plane === "xy"
        ? [center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r, center[2]]
        : [center[0], center[1] + Math.cos(a) * r, center[2] + Math.sin(a) * r]
    );
  }
  return pts;
}

function buildRingMesh() {
  const out = [];
  tubeMesh(circlePath([-RING_WIRE * 0.95, 0, 0], RING_R, "yz", 56), RING_WIRE, 12, out, false);
  tubeMesh(circlePath([RING_WIRE * 0.95, 0, 0], RING_R, "yz", 56), RING_WIRE, 12, out, false);
  return new Float32Array(out);
}

function buildCrimpMesh() {
  const out = [];
  const hw = STRAP_W * 0.55;
  const h = 0.046;
  const t = 0.0065;
  boxMesh([-hw, 0.004, -t], [hw, h - 0.004, t], out);
  tubeMesh([[-hw, 0.004, 0], [hw, 0.004, 0]], t, 12, out);
  tubeMesh([[-hw, h - 0.004, 0], [hw, h - 0.004, 0]], t, 12, out);
  for (const y of [0.016, 0.03]) {
    tubeMesh([[-hw * 0.96, y, -t], [hw * 0.96, y, -t]], 0.0022, 8, out);
  }
  tubeMesh(circlePath([0, CRIMP_EYE, 0], 0.013, "xy", 32), 0.0048, 10, out, false);
  tubeMesh([[0, h - 0.004, 0], [0, CRIMP_EYE - 0.012, 0]], 0.005, 10, out);
  return new Float32Array(out);
}

function buildGrommetMesh() {
  const out = [];
  const r = HOLE_R + 0.0045;
  for (const z of [CARD_T / 2 + 0.0015, -CARD_T / 2 - 0.0015]) {
    tubeMesh(circlePath([0, HOLE_Y, z], r, "xy", 48), 0.0055, 10, out, false);
  }
  const barrel = [];
  const seg = 40;
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2;
    const a1 = ((i + 1) / seg) * Math.PI * 2;
    const p = (a, z) => [Math.cos(a) * HOLE_R, HOLE_Y + Math.sin(a) * HOLE_R, z, -Math.cos(a), -Math.sin(a), 0];
    const zt = CARD_T / 2 + 0.0015;
    const q = [p(a0, zt), p(a1, zt), p(a1, -zt), p(a0, zt), p(a1, -zt), p(a0, -zt)];
    for (const v of q) barrel.push(...v);
  }
  return new Float32Array([...out, ...barrel]);
}

function catmull(points, subSteps) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    for (let s = 0; s < subSteps; s++) {
      const t = s / subSteps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k) =>
        0.5 * (
          2 * p1[k] +
          (-p0[k] + p2[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 +
          (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3
        );
      out.push([f(0), f(1), f(2)]);
    }
  }
  out.push(points[n - 1]);
  return out;
}

// Shaders
const LIGHTING = `
uniform vec3 uKeyDir;
uniform vec3 uKeyPos;
uniform vec3 uKeyCol;
uniform float uAmbient;
uniform float uExposure;
uniform vec3 uBoxC[2];
uniform vec3 uBoxU[2];
uniform vec3 uBoxV[2];
uniform vec3 uBoxN[2];
uniform vec2 uBoxS[2];
uniform float uBoxI[2];
float softbox(int i, vec3 P, vec3 R, float rough) {
  float dn = dot(R, uBoxN[i]);
  if (dn > -0.0001) return 0.0;
  float t = dot(uBoxC[i] - P, uBoxN[i]) / dn;
  if (t < 0.0) return 0.0;
  vec3 Q = P + R * t;
  vec2 q = abs(vec2(dot(Q - uBoxC[i], uBoxU[i]), dot(Q - uBoxC[i], uBoxV[i]))) - uBoxS[i];
  float soft = (0.04 + rough * 0.9) * (0.4 + t * 0.12);
  return (1.0 - smoothstep(-soft, soft, q.x)) * (1.0 - smoothstep(-soft, soft, q.y));
}
vec3 envMap(vec3 P, vec3 r, float rough) {
  float s = mix(1.0, 4.0, rough);
  vec3 base = mix(vec3(0.010, 0.010, 0.012), vec3(0.075, 0.075, 0.085), smoothstep(-0.4, 1.0, r.y));
  vec3 rimDir = normalize(vec3(-uKeyDir.x * 1.3, 0.1, 0.45));
  float rim = smoothstep(1.0 - 0.05 * s, 1.0 - 0.008 * s, dot(r, rimDir));
  vec3 c = base + vec3(0.82, 0.88, 1.0) * rim * 0.9;
  c += uKeyCol * softbox(0, P, r, rough) * uBoxI[0];
  c += vec3(0.95, 0.97, 1.0) * softbox(1, P, r, rough) * uBoxI[1];
  return c;
}
vec3 keyLight(vec3 P) { return normalize(uKeyPos - P); }
float keyAtten(vec3 P) { float d = length(uKeyPos - P); float d0 = length(uKeyPos); return clamp((d0 * d0 * 0.25 + 1.0) / (d * d * 0.25 + 1.0), 0.0, 2.0); }
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
vec3 finish(vec3 c) { return pow(aces(c * uExposure), vec3(1.0 / 2.2)); }
`;

const CARD_VS = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec2 aNrm;
uniform mat4 uVP;
uniform mat4 uModel;
uniform float uZ;
uniform int uMode;
uniform float uThick;
uniform vec2 uSize;
out vec2 vUV;
out vec3 vW;
out vec3 vN;
out vec2 vP;
void main() {
  vec3 l;
  vec3 n;
  if (uMode == 2) { l = vec3(aPos.xy, aPos.z * uThick * 0.5); n = vec3(aNrm, 0.0); }
  else { l = vec3(aPos.xy, uZ); n = vec3(0.0, 0.0, uMode == 0 ? 1.0 : -1.0); }
  vec4 w = uModel * vec4(l, 1.0);
  vW = w.xyz;
  vN = mat3(uModel) * n;
  vP = aPos.xy;
  vUV = aPos.xy / uSize + 0.5;
  gl_Position = uVP * w;
}`;

const CARD_FS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUV;
in vec3 vW;
in vec3 vN;
in vec2 vP;
uniform sampler2D uFront;
uniform sampler2D uBack;
uniform int uMode;
uniform vec3 uEdge;
uniform vec3 uCam;
uniform vec2 uHoleC;
uniform vec2 uHoleS;
uniform float uGloss;
uniform int uTone;
uniform float uNatGain;
out vec4 o;
${LIGHTING}
vec3 neutralTone(vec3 c) {
  float x = min(c.r, min(c.g, c.b));
  float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  c -= off;
  float peak = max(c.r, max(c.g, c.b));
  const float start = 0.76;
  if (peak < start) return c;
  const float d = 1.0 - start;
  float np = 1.0 - d * d / (peak + d - start);
  c *= np / peak;
  float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
  return mix(c, vec3(np), g);
}
void main() {
  if (uMode != 2) {
    if (length(vP - uHoleC) < uHoleS.x) discard;
  }
  vec3 albedo;
  if (uMode == 0) {
    vec2 tc = vec2(vUV.x, 1.0 - vUV.y);
    albedo = texture(uFront, tc, -0.4).rgb;
  } else if (uMode == 1) {
    vec2 tc = vec2(1.0 - vUV.x, 1.0 - vUV.y);
    albedo = texture(uBack, tc, -0.4).rgb;
  } else albedo = uEdge;
  albedo = pow(albedo, vec3(2.2));
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  float ndv = dot(N, V);
  if (ndv < 0.0) { N = -N; ndv = -ndv; }
  vec3 L = keyLight(vW);
  float att = keyAtten(vW);
  float wrap = max((dot(N, L) + 0.35) / 1.35, 0.0);
  vec3 diffuse = albedo * (uAmbient * (0.55 + 0.45 * N.y) + wrap * uKeyCol * 0.95 * att);
  vec3 H = normalize(L + V);
  float shin = mix(18.0, 260.0, uGloss);
  float spec = pow(max(dot(N, H), 0.0), shin) * (shin + 8.0) / 60.0 * uGloss * att;
  float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
  vec3 R = reflect(-V, N);
  vec3 refl = envMap(vW, R, mix(0.6, 0.05, uGloss)) * (F * 0.85 + 0.035 * uGloss);
  float edgeDark = uMode == 2 ? 0.85 : 1.0;
  vec3 c = diffuse * edgeDark + refl + uKeyCol * spec;
  o = vec4(uTone == 1 ? finish(c) : pow(clamp(neutralTone(c * uNatGain), 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

const METAL_VS = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec3 aNrm;
uniform mat4 uVP;
uniform mat4 uModel;
out vec3 vW;
out vec3 vN;
void main() {
  vec4 w = uModel * vec4(aPos, 1.0);
  vW = w.xyz;
  vN = mat3(uModel) * aNrm;
  gl_Position = uVP * w;
}`;

const METAL_FS = `#version 300 es
precision highp float;
precision highp int;
in vec3 vW;
in vec3 vN;
uniform vec3 uCam;
uniform vec3 uBase;
uniform float uRough;
out vec4 o;
${LIGHTING}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(uCam - vW);
  if (dot(N, V) < 0.0) N = -N;
  float ndv = max(dot(N, V), 0.0);
  vec3 F = uBase + (1.0 - uBase) * pow(1.0 - ndv, 5.0);
  vec3 R = reflect(-V, N);
  vec3 e = envMap(vW, R, uRough);
  vec3 H = normalize(keyLight(vW) + V);
  float sp = pow(max(dot(N, H), 0.0), mix(260.0, 40.0, uRough)) * 2.2;
  vec3 c = e * F * 1.15 + uKeyCol * sp * F + uBase * uAmbient * 0.12;
  o = vec4(finish(c), 1.0);
}`;

const STRAP_VS = `#version 300 es
precision highp float;
precision highp int;
in vec3 aPos;
in vec3 aNrm;
in vec2 aUV;
in vec3 aWid;
uniform mat4 uVP;
out vec3 vW;
out vec3 vN;
out vec2 vUV;
out vec3 vWid;
void main() {
  vW = aPos;
  vN = aNrm;
  vUV = aUV;
  vWid = aWid;
  gl_Position = uVP * vec4(aPos, 1.0);
}`;

const STRAP_FS = `#version 300 es
precision highp float;
precision highp int;
in vec3 vW;
in vec3 vN;
in vec2 vUV;
in vec3 vWid;
uniform sampler2D uTex;
uniform sampler2D uHeight;
uniform vec2 uTexel;
uniform vec3 uCam;
out vec4 o;
${LIGHTING}
void main() {
  vec3 albedo = pow(texture(uTex, vUV, -0.3).rgb, vec3(2.2));
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(uCam - vW);
  if (dot(N, V) < 0.0) N = -N;
  vec3 Wd = normalize(vWid - N * dot(vWid, N));
  vec3 Td = cross(N, Wd);
  vec2 e = max(uTexel, fwidth(vUV) * 0.6);
  float hx = texture(uHeight, vUV + vec2(e.x, 0.0)).r - texture(uHeight, vUV - vec2(e.x, 0.0)).r;
  float hy = texture(uHeight, vUV + vec2(0.0, e.y)).r - texture(uHeight, vUV - vec2(0.0, e.y)).r;
  vec3 Nb = normalize(N - (Wd * hx + Td * hy) * 2.6);
  float h = texture(uHeight, vUV).r;
  vec3 L = keyLight(vW);
  float att = keyAtten(vW);
  float wrap = max((dot(Nb, L) + 0.45) / 1.45, 0.0);
  float ao = 0.5 + 0.5 * h;
  vec3 diffuse = albedo * (uAmbient * (0.55 + 0.45 * Nb.y) + wrap * uKeyCol * att) * ao;
  vec3 H = normalize(L + V);
  float th = dot(Td, H);
  float aniso = pow(sqrt(max(1.0 - th * th, 0.0)), 90.0) * 0.075 * att;
  float ndv = max(dot(Nb, V), 0.0);
  float rim = pow(1.0 - ndv, 3.0) * 0.035;
  vec3 tint = mix(vec3(1.0), albedo / max(max(albedo.r, max(albedo.g, albedo.b)), 0.03), 0.7);
  float roundEdge = 0.8 + 0.2 * sin(vUV.x * 3.14159);
  vec3 c = (diffuse + tint * (uKeyCol * aniso + vec3(rim)) * h * h * 2.2) * roundEdge;
  o = vec4(finish(c), 1.0);
}`;

const SHADOW_VS = `#version 300 es
precision highp float;
precision highp int;
in vec2 aPos;
uniform mat4 uVP;
uniform mat4 uModel;
uniform vec2 uExt;
out vec2 vP;
void main() {
  vP = aPos * uExt;
  gl_Position = uVP * uModel * vec4(vP, 0.0, 1.0);
}`;

const SHADOW_FS = `#version 300 es
precision highp float;
precision highp int;
in vec2 vP;
uniform vec2 uHalf;
uniform float uBlur;
uniform float uOpacity;
out vec4 o;
float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
void main() {
  float d = sdBox(vP, uHalf, 0.05);
  float a = (1.0 - smoothstep(-uBlur, uBlur, d)) * uOpacity;
  o = vec4(0.0, 0.0, 0.0, a);
}`;

function compile(gl, vs, fs) {
  const make = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, make(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, make(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}

// Position Based Dynamics Physics Simulation
const CARD_LOCAL = [
  [-CARD_W / 2, CARD_H / 2, 0],
  [CARD_W / 2, CARD_H / 2, 0],
  [CARD_W / 2, -CARD_H / 2, 0],
  [-CARD_W / 2, -CARD_H / 2, 0],
  [0, HOLE_Y, 0],
  [0, 0, 0.28],
];
const CARD_MASS = [0.22, 0.22, 0.22, 0.22, 0.05, 0.05];
const ROPE_MASS = 0.025;

class Sim {
  constructor() {
    this.n = ROPE_NODES + 1 + CARD_LOCAL.length;
    this.pos = new Float32Array(this.n * 3);
    this.prev = new Float32Array(this.n * 3);
    this.inv = new Float32Array(this.n);
    this.cons = [];
    this.ropeLambda = new Float32Array(ROPE_NODES);
    this.card0 = ROPE_NODES + 1;
    this.hole = ROPE_NODES + 1 + 4;
    this.anchor = [0, 0, 0];
    this.seg = 0.1;
    this.dragging = false;
    this.dragKind = "card";
    this.dragUV = [0.5, 0.5];
    this.dragNode = 1;
    this.dragNodeT = 0;
    this.dragTarget = [0, 0, 0];
    this.smoothTarget = [0, 0, 0];
    this.dragLambda = 0;
    this.time = 0;
    this.yaw = 0;
    this.yawRaw = 0;
    this.base = 1;
    this.feed = 0;
    this.feedVel = 0;
    this.maxFeed = 1.6;
    this.viewHW = 2;
    this.viewHH = 2;
    this.camD = 4;
    this.grabFromEnd = 0;
  }

  get(i) {
    return [this.pos[i * 3], this.pos[i * 3 + 1], this.pos[i * 3 + 2]];
  }
  set(i, v, also = true) {
    this.pos[i * 3] = v[0];
    this.pos[i * 3 + 1] = v[1];
    this.pos[i * 3 + 2] = v[2];
    if (also) {
      this.prev[i * 3] = v[0];
      this.prev[i * 3 + 1] = v[1];
      this.prev[i * 3 + 2] = v[2];
    }
  }
  restSeg(ropeLen) {
    const sagPerSeg = 24 * this.ropeCompliance();
    return Math.max(0.01, ropeLen / ROPE_NODES - sagPerSeg);
  }
  length() {
    return this.base + this.feed;
  }
  init(anchor, ropeLen, restCenter, drop) {
    this.anchor = anchor;
    this.base = ropeLen;
    this.feed = 0;
    this.feedVel = 0;
    this.seg = this.restSeg(ropeLen);
    this.inv[0] = 0;
    for (let i = 1; i <= ROPE_NODES; i++) this.inv[i] = 1 / ROPE_MASS;
    CARD_MASS.forEach((m, k) => (this.inv[this.card0 + k] = 1 / m));
    const ang = drop ? 0.65 : 0;
    const lift = drop ? 1.2 : 0;
    const side = drop ? 0.22 : 0;
    const center = [restCenter[0] + side, restCenter[1] + lift, restCenter[2]];
    CARD_LOCAL.forEach((l, k) => {
      const r = [
        l[0] * Math.cos(ang) + l[2] * Math.sin(ang),
        l[1],
        -l[0] * Math.sin(ang) + l[2] * Math.cos(ang),
      ];
      this.set(this.card0 + k, add(center, r));
    });
    const hole = this.get(this.hole);
    const ropeEnd = add(hole, [0, CLIP_LEN, 0]);
    this.set(0, anchor);
    for (let i = 1; i <= ROPE_NODES; i++) {
      const t = i / ROPE_NODES;
      const p = add(mul(anchor, 1 - t), mul(ropeEnd, t));
      p[0] += Math.sin(t * Math.PI) * (drop ? 0.3 : 0);
      this.set(i, p);
    }
    this.buildConstraints();
    const fr = this.cardFrame();
    this.yawRaw = Math.atan2(fr.z[0], fr.z[2]);
    this.yaw = this.yawRaw;
  }
  buildConstraints() {
    this.cons = [];
    this.cons.push([ROPE_NODES, this.hole, CLIP_LEN]);
    for (let a = 0; a < CARD_LOCAL.length; a++) {
      for (let b = a + 1; b < CARD_LOCAL.length; b++) {
        this.cons.push([this.card0 + a, this.card0 + b, len(sub(CARD_LOCAL[a], CARD_LOCAL[b]))]);
      }
    }
  }
  setRope(anchor, ropeLen) {
    this.anchor = anchor;
    this.set(0, anchor);
    this.base = ropeLen;
    this.seg = this.restSeg(this.length());
  }
  ropeCompliance() {
    return 0.000006;
  }
  grabToHole() {
    const x = (this.dragUV[0] - 0.5) * CARD_W;
    const y = (this.dragUV[1] - 0.5) * CARD_H;
    return Math.hypot(x, y - HOLE_Y);
  }
  grabStrap(node, t) {
    this.dragKind = "strap";
    this.grabFromEnd = this.length() * (1 - (node + t) / ROPE_NODES);
    this.syncStrapGrab();
  }
  syncStrapGrab() {
    const pos = Math.max(0.5, Math.min(ROPE_NODES - 0.02, ROPE_NODES * (1 - this.grabFromEnd / this.length())));
    this.dragNode = Math.min(ROPE_NODES - 1, Math.floor(pos));
    this.dragNodeT = pos - this.dragNode;
  }
  needed() {
    const d = len(sub(this.smoothTarget, this.anchor));
    if (this.dragKind === "strap") return d + this.grabFromEnd;
    return d - CLIP_LEN - this.grabToHole();
  }
  step(dt, g, dampPerSec, idle, torsion = 2.6) {
    this.time += dt;
    const damp = Math.exp(-dampPerSec * dt);
    const dt2 = dt * dt;
    const t = this.time;
    const fr = this.cardFrame();

    const raw = Math.atan2(fr.z[0], fr.z[2]);
    let d = raw - this.yawRaw;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    this.yawRaw = raw;
    this.yaw += d;
    const spin = -torsion * (this.dragging ? 0.35 : 1) * Math.max(-6, Math.min(6, this.yaw));

    if (this.dragging) {
      const k = 1 - Math.exp(-dt * 60);
      this.smoothTarget = add(this.smoothTarget, mul(sub(this.dragTarget, this.smoothTarget), k));
      const reach = this.reach();
      const off = sub(this.smoothTarget, this.anchor);
      const dist = len(off);
      if (dist > reach) this.smoothTarget = add(this.anchor, mul(off, reach / dist));
      this.clampTargetToView();
    }

    const goal = this.dragging ? Math.max(0, Math.min(this.maxFeed, this.needed() - this.base)) : 0;
    const fw = this.dragging ? 24 : 7.5;
    const fz = this.dragging ? 1 : 0.5;
    this.feedVel += (fw * fw * (goal - this.feed) - 2 * fz * fw * this.feedVel) * dt;
    this.feed += this.feedVel * dt;
    if (this.feed < -0.05) {
      this.feed = -0.05;
      this.feedVel = Math.max(0, this.feedVel);
    } else if (this.feed > this.maxFeed) {
      this.feed = this.maxFeed;
      this.feedVel = Math.min(0, this.feedVel);
    }
    this.seg = this.restSeg(this.length());
    if (this.dragging && this.dragKind === "strap") this.syncStrapGrab();

    let cvx = 0, cvy = 0, cvz = 0, cm = 0;
    for (let k = 0; k < CARD_LOCAL.length; k++) {
      const i = (this.card0 + k) * 3;
      const m = 1 / this.inv[this.card0 + k];
      cvx += (this.pos[i] - this.prev[i]) * m;
      cvy += (this.pos[i + 1] - this.prev[i + 1]) * m;
      cvz += (this.pos[i + 2] - this.prev[i + 2]) * m;
      cm += m;
    }
    cvx /= cm; cvy /= cm; cvz /= cm;
    const angDamp = Math.exp(-(this.dragging ? 2.6 : 0.9) * dt);

    for (let i = 1; i < this.n; i++) {
      if (this.inv[i] === 0) continue;
      const k = i * 3;
      let vx = (this.pos[k] - this.prev[k]) * damp;
      let vy = (this.pos[k + 1] - this.prev[k + 1]) * damp;
      let vz = (this.pos[k + 2] - this.prev[k + 2]) * damp;
      const vl = Math.hypot(vx, vy, vz);
      const vmax = 0.1;
      if (vl > vmax) {
        vx *= vmax / vl; vy *= vmax / vl; vz *= vmax / vl;
      }
      const isCard = i >= this.card0;
      if (isCard) {
        vx = cvx * damp + (vx - cvx * damp) * angDamp;
        vy = cvy * damp + (vy - cvy * damp) * angDamp;
        vz = cvz * damp + (vz - cvz * damp) * angDamp;
      }
      this.prev[k] = this.pos[k];
      this.prev[k + 1] = this.pos[k + 1];
      this.prev[k + 2] = this.pos[k + 2];
      let ax = 0, az = 0;
      if (idle > 0 && !this.dragging && isCard) {
        const local = i - this.card0;
        const sideSign = local === 1 || local === 2 ? 1 : local === 0 || local === 3 ? -1 : 0;
        ax = idle * 0.18 * Math.sin(t * 0.55) + idle * 0.07 * Math.sin(t * 1.31);
        az = idle * 0.22 * sideSign * Math.sin(t * 0.42 + 1.2);
      }
      if (spin !== 0 && isCard) {
        const rx = this.pos[k] - fr.center[0];
        const rz = this.pos[k + 2] - fr.center[2];
        ax += spin * rz;
        az += -spin * rx;
      }
      this.pos[k] += vx + ax * dt2;
      this.pos[k + 1] += vy - g * dt2;
      this.pos[k + 2] += vz + az * dt2;
    }

    this.ropeLambda.fill(0);
    this.dragLambda = 0;
    const ropeAlpha = this.ropeCompliance() / dt2;
    const dragAlpha = 0.000018 / dt2;
    for (let it = 0; it < ITER; it++) {
      if (this.dragging) this.solveDrag(dragAlpha);
      for (let s = 0; s < ROPE_NODES; s++) this.solveRope(s, ropeAlpha);
      this.solveBending();
      for (const [a, b, rest] of this.cons) this.solve(a, b, rest);
      if (this.dragging) this.solveEdges();
      this.solveMaxStretch();
    }
    const h = this.get(this.hole);
    const e = this.get(ROPE_NODES);
    const dir = norm(sub(e, h));
    this.set(ROPE_NODES, add(h, mul(dir, CLIP_LEN)), false);
  }
  solveRope(s, alpha) {
    const a = s, b = s + 1;
    const wa = this.inv[a], wb = this.inv[b], w = wa + wb;
    if (w === 0) return;
    const ka = a * 3, kb = b * 3;
    const dx = this.pos[kb] - this.pos[ka];
    const dy = this.pos[kb + 1] - this.pos[ka + 1];
    const dz = this.pos[kb + 2] - this.pos[ka + 2];
    const d = Math.hypot(dx, dy, dz) || 1e-6;
    const C = d - this.seg;
    const comp = C < 0 ? alpha * 0.2 : alpha;
    const nx = dx / d, ny = dy / d, nz = dz / d;
    const relv =
      nx * (this.pos[kb] - this.prev[kb] - (this.pos[ka] - this.prev[ka])) +
      ny * (this.pos[kb + 1] - this.prev[kb + 1] - (this.pos[ka + 1] - this.prev[ka + 1])) +
      nz * (this.pos[kb + 2] - this.prev[kb + 2] - (this.pos[ka + 2] - this.prev[ka + 2]));
    const gamma = relv < 0 ? 1.5 : 0.3;
    const dl = (-C - comp * this.ropeLambda[s] - gamma * relv) / ((1 + gamma) * w + comp);
    this.ropeLambda[s] += dl;
    this.pos[ka] -= nx * wa * dl; this.pos[ka + 1] -= ny * wa * dl; this.pos[ka + 2] -= nz * wa * dl;
    this.pos[kb] += nx * wb * dl; this.pos[kb + 1] += ny * wb * dl; this.pos[kb + 2] += nz * wb * dl;
  }
  solve(a, b, rest) {
    const wa = this.inv[a], wb = this.inv[b], w = wa + wb;
    if (w === 0) return;
    const ka = a * 3, kb = b * 3;
    const dx = this.pos[kb] - this.pos[ka];
    const dy = this.pos[kb + 1] - this.pos[ka + 1];
    const dz = this.pos[kb + 2] - this.pos[ka + 2];
    const d = Math.hypot(dx, dy, dz) || 1e-6;
    const diff = (d - rest) / (d * w);
    this.pos[ka] += dx * wa * diff; this.pos[ka + 1] += dy * wa * diff; this.pos[ka + 2] += dz * wa * diff;
    this.pos[kb] -= dx * wb * diff; this.pos[kb + 1] -= dy * wb * diff; this.pos[kb + 2] -= dz * wb * diff;
  }
  solveBending() {
    const minD = this.seg * 1.75;
    for (let i = 0; i < ROPE_NODES - 1; i++) {
      const a = i, b = i + 2;
      const wa = this.inv[a], wb = this.inv[b], w = wa + wb;
      if (w === 0) continue;
      const ka = a * 3, kb = b * 3;
      const dx = this.pos[kb] - this.pos[ka];
      const dy = this.pos[kb + 1] - this.pos[ka + 1];
      const dz = this.pos[kb + 2] - this.pos[ka + 2];
      const d = Math.hypot(dx, dy, dz) || 1e-6;
      if (d >= minD) continue;
      const diff = ((d - minD) / (d * w)) * 0.35;
      this.pos[ka] += dx * wa * diff; this.pos[ka + 1] += dy * wa * diff; this.pos[ka + 2] += dz * wa * diff;
      this.pos[kb] -= dx * wb * diff; this.pos[kb + 1] -= dy * wb * diff; this.pos[kb + 2] -= dz * wb * diff;
    }
  }
  clampTargetToView() {
    const D = this.camD;
    const t = this.smoothTarget;
    const st = D / (D - t[2]);
    let tx = t[0] * st;
    let ty = t[1] * st;
    const xm = Math.max(0, this.viewHW - EDGE_MARGIN);
    const ym = Math.max(0, this.viewHH - EDGE_MARGIN);
    let eL = 0, eR = 0, eB = 0, eT = 0;
    if (this.dragKind === "card") {
      const g = this.grabPoint();
      const sg = D / (D - g[2]);
      const gx = g[0] * sg;
      const gy = g[1] * sg;
      for (let c = 0; c < 4; c++) {
        const k = (this.card0 + c) * 3;
        const sc = D / (D - this.pos[k + 2]);
        const px = this.pos[k] * sc;
        const py = this.pos[k + 1] * sc;
        eL = Math.max(eL, gx - px);
        eR = Math.max(eR, px - gx);
        eB = Math.max(eB, gy - py);
        eT = Math.max(eT, py - gy);
      }
    }
    const x0 = -xm + eL, x1 = xm - eR;
    tx = x0 <= x1 ? Math.max(x0, Math.min(x1, tx)) : (x0 + x1) / 2;
    const y0 = -ym + eB, y1 = ym - eT;
    ty = y0 <= y1 ? Math.max(y0, Math.min(y1, ty)) : Math.max(y0, ty);
    t[0] = tx / st;
    t[1] = ty / st;
  }
  solveEdges() {
    let left = 0, right = 0, bottom = 0, top = 0;
    for (let c = 0; c < 4; c++) {
      const k = (this.card0 + c) * 3;
      const s = (this.camD - this.pos[k + 2]) / this.camD;
      const xm = (this.viewHW - EDGE_MARGIN) * s;
      const ym = (this.viewHH - EDGE_MARGIN) * s;
      left = Math.min(left, this.pos[k] + xm);
      right = Math.max(right, this.pos[k] - xm);
      bottom = Math.min(bottom, this.pos[k + 1] + ym);
      top = Math.max(top, this.pos[k + 1] - ym);
    }
    const dx = left < 0 && right > 0 ? 0 : left < 0 ? -left : -right;
    const dy = bottom < 0 ? -bottom : top > 0 && this.viewHH - EDGE_MARGIN > CARD_H * 0.55 ? -top : 0;
    if (dx === 0 && dy === 0) return;
    for (let c = 0; c < CARD_LOCAL.length; c++) {
      const k = (this.card0 + c) * 3;
      this.pos[k] += dx;
      this.pos[k + 1] += dy;
    }
  }
  solveMaxStretch() {
    const a = this.anchor;
    for (let i = 1; i <= ROPE_NODES; i++) {
      const max = i * this.seg * 1.012;
      const k = i * 3;
      const dx = this.pos[k] - a[0];
      const dy = this.pos[k + 1] - a[1];
      const dz = this.pos[k + 2] - a[2];
      const d = Math.hypot(dx, dy, dz);
      if (d > max) {
        const s = max / d;
        this.pos[k] = a[0] + dx * s;
        this.pos[k + 1] = a[1] + dy * s;
        this.pos[k + 2] = a[2] + dz * s;
      }
    }
  }
  reach() {
    const rope = (this.base + this.maxFeed) * 0.995;
    if (this.dragKind === "strap") return rope - this.grabFromEnd;
    return rope + CLIP_LEN + this.grabToHole();
  }
  dragWeights() {
    if (this.dragKind === "strap") {
      const t = this.dragNodeT, i = this.dragNode;
      return { idx: [i, i + 1], w: [1 - t, t] };
    }
    const [u, v] = this.dragUV;
    const c = this.card0;
    return { idx: [c, c + 1, c + 2, c + 3], w: [(1 - u) * v, u * v, u * (1 - v), (1 - u) * (1 - v)] };
  }
  grabPoint() {
    const { idx, w } = this.dragWeights();
    let p = [0, 0, 0];
    idx.forEach((i, k) => (p = add(p, mul(this.get(i), w[k]))));
    return p;
  }
  solveDrag(alpha) {
    const { idx, w } = this.dragWeights();
    const p = this.grabPoint();
    const dvec = sub(this.smoothTarget, p);
    const C = len(dvec);
    if (C < 1e-7) return;
    const n = mul(dvec, 1 / C);
    let wsum = 0;
    idx.forEach((i, k) => (wsum += w[k] * w[k] * this.inv[i]));
    if (wsum === 0) return;
    const dl = (C - alpha * this.dragLambda) / (wsum + alpha);
    this.dragLambda += dl;
    idx.forEach((i, k) => {
      const f = w[k] * this.inv[i] * dl;
      this.pos[i * 3] += n[0] * f;
      this.pos[i * 3 + 1] += n[1] * f;
      this.pos[i * 3 + 2] += n[2] * f;
    });
  }
  release(maxSpeed) {
    let vx = 0, vy = 0, vz = 0, m = 0;
    for (let k = 0; k < CARD_LOCAL.length; k++) {
      const i = this.card0 + k;
      const w = 1 / this.inv[i];
      vx += (this.pos[i * 3] - this.prev[i * 3]) * w;
      vy += (this.pos[i * 3 + 1] - this.prev[i * 3 + 1]) * w;
      vz += (this.pos[i * 3 + 2] - this.prev[i * 3 + 2]) * w;
      m += w;
    }
    const v = Math.hypot(vx, vy, vz) / m;
    if (v <= maxSpeed) return;
    const s = maxSpeed / v;
    for (let i = 1; i < this.n; i++) {
      for (let c = 0; c < 3; c++) {
        const k = i * 3 + c;
        this.prev[k] = this.pos[k] - (this.pos[k] - this.prev[k]) * s;
      }
    }
  }
  cardFrame() {
    const c0 = this.get(this.card0);
    const c1 = this.get(this.card0 + 1);
    const c2 = this.get(this.card0 + 2);
    const c3 = this.get(this.card0 + 3);
    const center = mul(add(add(c0, c1), add(c2, c3)), 0.25);
    const x = norm(add(sub(c1, c0), sub(c2, c3)));
    const yT = add(sub(c0, c3), sub(c1, c2));
    const z = norm(cross(x, yT));
    const y = cross(z, x);
    return { center, x, y, z };
  }
  energy() {
    let m = 0;
    for (let i = 1; i < this.n; i++) {
      const k = i * 3;
      m = Math.max(m, Math.hypot(this.pos[k] - this.prev[k], this.pos[k + 1] - this.prev[k + 1], this.pos[k + 2] - this.prev[k + 2]));
    }
    return m;
  }
}

const METALS = {
  Silver: { c: "#D9DBDF", r: 0.18 },
  Gunmetal: { c: "#5A5D63", r: 0.28 },
  Gold: { c: "#E2B866", r: 0.22 },
  Black: { c: "#1E1F22", r: 0.35 },
};

export function createLanyard(canvas, options = {}) {
  const params = { ...DEFAULTS, ...options };
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const sim = new Sim();
  let initialized = false;
  let raf = 0;
  let last = 0;
  let acc = 0;
  let visible = true;
  let still = 0;
  let destroyed = false;
  let aspect = 1;
  let viewH = 2;
  let camD = 4;
  const cam = [0, 0, 4];
  let vp = new Float32Array(16);

  const card = compile(gl, CARD_VS, CARD_FS);
  const metal = compile(gl, METAL_VS, METAL_FS);
  const strap = compile(gl, STRAP_VS, STRAP_FS);
  const shadow = compile(gl, SHADOW_VS, SHADOW_FS);

  const cm = buildCardMeshes();
  const cardVAO = (data) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(card.p, "aPos");
    const ln = gl.getAttribLocation(card.p, "aNrm");
    gl.enableVertexAttribArray(lp);
    gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(ln);
    gl.vertexAttribPointer(ln, 2, gl.FLOAT, false, 20, 12);
    return vao;
  };
  const faceVAO = cardVAO(cm.face);
  const faceCount = cm.face.length / 5;
  const sideVAO = cardVAO(cm.side);

  const metalPart = (data) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(metal.p, "aPos");
    const ln = gl.getAttribLocation(metal.p, "aNrm");
    gl.enableVertexAttribArray(lp);
    gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(ln);
    gl.vertexAttribPointer(ln, 3, gl.FLOAT, false, 24, 12);
    return { vao, count: data.length / 6 };
  };
  const ringPart = metalPart(buildRingMesh());
  const crimpPart = metalPart(buildCrimpMesh());
  const grommetPart = metalPart(buildGrommetMesh());

  const STRAP_MAX = 400;
  const STRAP_STRIDE = 11;
  const strapData = new Float32Array(STRAP_MAX * 2 * STRAP_STRIDE);
  const strapVAO = gl.createVertexArray();
  gl.bindVertexArray(strapVAO);
  const strapBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, strapBuf);
  gl.bufferData(gl.ARRAY_BUFFER, strapData.byteLength, gl.DYNAMIC_DRAW);
  {
    const lp = gl.getAttribLocation(strap.p, "aPos");
    const ln = gl.getAttribLocation(strap.p, "aNrm");
    const lu = gl.getAttribLocation(strap.p, "aUV");
    const lw = gl.getAttribLocation(strap.p, "aWid");
    const st = STRAP_STRIDE * 4;
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, st, 0);
    gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 3, gl.FLOAT, false, st, 12);
    gl.enableVertexAttribArray(lu); gl.vertexAttribPointer(lu, 2, gl.FLOAT, false, st, 24);
    gl.enableVertexAttribArray(lw); gl.vertexAttribPointer(lw, 3, gl.FLOAT, false, st, 32);
  }

  const shadowVAO = gl.createVertexArray();
  gl.bindVertexArray(shadowVAO);
  const sb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, sb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  {
    const lp = gl.getAttribLocation(shadow.p, "aPos");
    gl.enableVertexAttribArray(lp);
    gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 8, 0);
  }
  gl.bindVertexArray(null);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const makeTex = (repeat) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([25, 25, 25, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (aniso) {
      gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }
    return t;
  };
  const frontTex = makeTex(false);
  const backTex = makeTex(false);
  const strapTex = makeTex(true);
  const strapHeightTex = makeTex(true);
  let strapTile = 0.4;
  let strapTexel = [1 / STRAP_TEX_W, 1 / 1024];

  const upload = (t, c) => {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
  };

  const getResponsiveSize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    if (w < 640) return Math.min(params.cardSize, 42);
    if (w < 1024) return Math.min(params.cardSize, 46);
    return params.cardSize;
  };

  const restCenter = () => {
    const cy = viewH / 2 - (params.cardPosition / 100) * viewH;
    const cx = (params.anchorX / 100 - 0.5) * viewH * aspect;
    return [cx, cy, 0];
  };
  const anchorPos = () => [(params.anchorX / 100 - 0.5) * viewH * aspect, viewH / 2 + 0.55, 0];
  const ropeLength = () => {
    const a = anchorPos();
    const holeY = restCenter()[1] + HOLE_Y;
    return Math.max(0.3, a[1] - holeY - CLIP_LEN);
  };

  const maxSide = Math.min(8192, gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 4096);
  function bufferSize() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5, maxSide / w, maxSide / h);
    return { w, h, bw: Math.max(1, Math.round(w * dpr)), bh: Math.max(1, Math.round(h * dpr)) };
  }

  function updatePullLimit() {
    const room = restCenter()[1] - CARD_H / 2 + viewH / 2 - EDGE_MARGIN;
    sim.maxFeed = Math.max(0.04, room * (0.25 + 0.75 * params.pullRange));
  }

  function layout() {
    const { w, h, bw, bh } = bufferSize();
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    aspect = w / h;
    viewH = 1 / Math.max(0.15, getResponsiveSize() / 100);
    camD = viewH / 2 / Math.tan(FOV / 2);
    cam[2] = camD;
    const f = 1 / Math.tan(FOV / 2);
    const near = 0.05;
    const far = camD + 20;
    const nf = 1 / (near - far);
    const P = new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0,
    ]);
    P[14] = P[10] * -camD + P[14];
    P[15] = P[11] * -camD + P[15];
    vp = P;
    sim.viewHW = (viewH * aspect) / 2;
    sim.viewHH = viewH / 2;
    sim.camD = camD;
    updatePullLimit();
    if (!initialized) {
      sim.init(anchorPos(), ropeLength(), restCenter(), params.dropIn);
      initialized = true;
    } else {
      sim.setRope(anchorPos(), ropeLength());
    }
  }

  const gravityValue = () => 22 * params.gravity;
  const dampingValue = () => 0.25 + params.damping * 3.2;

  function ray(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const nx = ((clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((clientY - r.top) / r.height) * 2 - 1);
    const t = Math.tan(FOV / 2);
    const dir = norm([nx * t * aspect, ny * t, -1]);
    return { o: [cam[0], cam[1], cam[2]], d: dir };
  }
  function hitCard(clientX, clientY) {
    const { o, d } = ray(clientX, clientY);
    const f = sim.cardFrame();
    const denom = dot(d, f.z);
    if (Math.abs(denom) < 1e-4) return null;
    const t = dot(sub(f.center, o), f.z) / denom;
    if (t <= 0) return null;
    const p = add(o, mul(d, t));
    const lx = dot(sub(p, f.center), f.x);
    const ly = dot(sub(p, f.center), f.y);
    if (Math.abs(lx) > CARD_W / 2 || Math.abs(ly) > CARD_H / 2) return null;
    return { p, u: lx / CARD_W + 0.5, v: ly / CARD_H + 0.5 };
  }

  let dragZ = 0;
  let pointerId = -1;
  const targetFromPointer = (x, y) => {
    const { o, d } = ray(x, y);
    const t = (dragZ - o[2]) / d[2];
    return add(o, mul(d, t));
  };
  const toScreen = (p) => {
    const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
    const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
    const w = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    const r = canvas.getBoundingClientRect();
    return {
      x: r.left + ((x / w) * 0.5 + 0.5) * r.width,
      y: r.top + (1 - ((y / w) * 0.5 + 0.5)) * r.height,
      w,
    };
  };
  function hitStrap(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const pxPerUnit = r.height / viewH;
    const tol = Math.max(14, STRAP_W * pxPerUnit * 0.75);
    let best = null;
    let prevS = toScreen(sim.get(0));
    for (let i = 0; i < ROPE_NODES; i++) {
      const nextS = toScreen(sim.get(i + 1));
      const ex = nextS.x - prevS.x;
      const ey = nextS.y - prevS.y;
      const l2 = ex * ex + ey * ey || 1;
      const t = Math.max(0, Math.min(1, ((clientX - prevS.x) * ex + (clientY - prevS.y) * ey) / l2));
      const dx = prevS.x + ex * t - clientX;
      const dy = prevS.y + ey * t - clientY;
      const dist = Math.hypot(dx, dy);
      if (dist < tol && (!best || dist < best.dist)) best = { node: i, t, dist };
      prevS = nextS;
    }
    if (!best) return null;
    if (best.node === 0 && best.t < 0.5) best = { node: 0, t: 0.5, dist: best.dist };
    const pa = sim.get(best.node);
    const pb = sim.get(best.node + 1);
    const p = add(mul(pa, 1 - best.t), mul(pb, best.t));
    return { node: best.node, t: best.t, p };
  }

  const rootStyle = document.documentElement.style;
  const bodyStyle = document.body.style;
  let prevUserSelect = "";
  const insideCanvas = (x, y) => {
    const r = canvas.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };
  const interactive = (t) =>
    t instanceof Element &&
    t !== canvas &&
    !!t.closest("a, button, input, select, textarea, label, [role='button'], .menu-drawer, .menu-backdrop.is-open");
  const hits = (x, y) => insideCanvas(x, y) && !!(hitCard(x, y) || hitStrap(x, y));

  const startDrag = (e, z) => {
    e.preventDefault();
    pointerId = e.pointerId;
    prevUserSelect = bodyStyle.userSelect;
    bodyStyle.userSelect = "none";
    dragZ = z;
    sim.dragTarget = targetFromPointer(e.clientX, e.clientY);
    sim.smoothTarget = sim.dragTarget;
    sim.dragging = true;
    rootStyle.cursor = "grabbing";
    wake();
  };

  const onDown = (e) => {
    if (e.button > 0 || sim.dragging) return;
    if (!insideCanvas(e.clientX, e.clientY) || interactive(e.target)) return;
    const h = hitCard(e.clientX, e.clientY);
    if (h) {
      sim.dragKind = "card";
      sim.dragUV = [h.u, h.v];
      startDrag(e, h.p[2]);
      return;
    }
    const s = hitStrap(e.clientX, e.clientY);
    if (s) {
      sim.grabStrap(s.node, s.t);
      startDrag(e, s.p[2]);
    }
  };
  const onMove = (e) => {
    if (sim.dragging && e.pointerId === pointerId) {
      sim.dragTarget = targetFromPointer(e.clientX, e.clientY);
      wake();
    }
  };
  let hoverCursor = false;
  const setHover = (on) => {
    if (on === hoverCursor) return;
    hoverCursor = on;
    rootStyle.cursor = on ? "grab" : "";
  };
  const onHover = (e) => {
    if (sim.dragging || e.pointerType !== "mouse") return;
    setHover(hits(e.clientX, e.clientY) && !interactive(e.target));
  };
  const onUp = (e) => {
    if (e.pointerId !== pointerId) return;
    sim.dragging = false;
    sim.release(8.5 * STEP);
    pointerId = -1;
    rootStyle.cursor = "";
    bodyStyle.userSelect = prevUserSelect;
    hoverCursor = false;
    setHover(e.pointerType === "mouse" && hits(e.clientX, e.clientY));
    wake();
  };
  const onTouchStart = (e) => {
    const t = e.touches[0];
    if (t && !interactive(e.target) && hits(t.clientX, t.clientY)) e.preventDefault();
  };

  window.addEventListener("pointerdown", onDown, true);
  window.addEventListener("pointermove", onHover, { passive: true });
  window.addEventListener("touchstart", onTouchStart, { capture: true, passive: false });
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);

  const ro = new ResizeObserver(() => { layout(); wake(); });
  ro.observe(canvas);
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) wake();
  });
  io.observe(canvas);

  function setLighting(u) {
    const a = (params.lightAngle * Math.PI) / 180;
    const key = norm([Math.sin(a) * 0.75, Math.cos(a) * 0.75, 0.7]);
    const rc = restCenter();
    const kp = add(rc, mul(key, 3.4));
    const I = params.lightIntensity;
    gl.uniform3fv(u.uKeyDir, key);
    gl.uniform3fv(u.uKeyPos, kp);
    gl.uniform3f(u.uKeyCol, 1.0 * I, 0.965 * I, 0.92 * I);
    gl.uniform1f(u.uAmbient, 0.3 * (0.6 + I * 0.4));
    gl.uniform1f(u.uExposure, 1.05);
    gl.uniform3fv(u.uCam, cam);
    const fillDir = norm([-key[0] * 0.4, 0.95, 0.45]);
    const boxes = [
      { c: add(rc, mul(key, 3.6)), n: mul(key, -1), s: [0.95, 0.6], i: 5.2 },
      { c: add(rc, mul(fillDir, 3.4)), n: mul(fillDir, -1), s: [1.8, 0.5], i: 0.9 },
    ];
    const C = [], U = [], Vv = [], Nn = [], S = [], Ii = [];
    for (const b of boxes) {
      const up = Math.abs(b.n[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
      const uu = norm(cross(up, b.n));
      const vv = cross(b.n, uu);
      C.push(...b.c); U.push(...uu); Vv.push(...vv); Nn.push(...b.n); S.push(...b.s); Ii.push(b.i);
    }
    gl.uniform3fv(u["uBoxC[0]"], C);
    gl.uniform3fv(u["uBoxU[0]"], U);
    gl.uniform3fv(u["uBoxV[0]"], Vv);
    gl.uniform3fv(u["uBoxN[0]"], Nn);
    gl.uniform2fv(u["uBoxS[0]"], S);
    gl.uniform1fv(u["uBoxI[0]"], Ii);
  }

  function buildStrap(ringX, ropeEnd, down) {
    const pts = [];
    for (let i = 0; i < ROPE_NODES; i++) pts.push(sim.get(i));
    pts.push(ropeEnd);
    const curve = catmull(pts, 6);
    curve.push(add(ropeEnd, mul(down, 0.012)), add(ropeEnd, mul(down, 0.03)));
    const n = Math.min(curve.length, STRAP_MAX);
    const T = [];
    for (let i = 0; i < n; i++) {
      T.push(norm(sub(curve[Math.min(n - 1, i + 1)], curve[Math.max(0, i - 1)])));
    }
    const W = [];
    let w = norm(sub([1, 0, 0], mul(T[0], dot([1, 0, 0], T[0]))));
    for (let i = 0; i < n; i++) {
      w = norm(sub(w, mul(T[i], dot(w, T[i]))));
      W.push(w);
    }
    const tEnd = T[n - 1];
    const target = norm(sub(ringX, mul(tEnd, dot(ringX, tEnd))));
    let ang = Math.atan2(dot(cross(W[n - 1], target), tEnd), dot(W[n - 1], target));
    const want = -sim.yaw;
    while (ang - want > Math.PI) ang -= Math.PI * 2;
    while (ang - want < -Math.PI) ang += Math.PI * 2;

    let s = 0;
    const lengths = [0];
    for (let i = 1; i < n; i++) {
      s += len(sub(curve[i], curve[i - 1]));
      lengths.push(s);
    }
    const total = s || 1;
    const half = STRAP_W / 2;
    let o = 0;
    for (let i = 0; i < n; i++) {
      const t = lengths[i] / total;
      const wi = rotateAround(W[i], T[i], ang * t * t);
      const nrm = cross(T[i], wi);
      const v = (lengths[i] - total) / strapTile;
      for (const side of [-1, 1]) {
        const p = add(curve[i], mul(wi, half * side));
        strapData[o++] = p[0]; strapData[o++] = p[1]; strapData[o++] = p[2];
        strapData[o++] = nrm[0]; strapData[o++] = nrm[1]; strapData[o++] = nrm[2];
        strapData[o++] = side < 0 ? 0 : 1; strapData[o++] = v;
        strapData[o++] = wi[0]; strapData[o++] = wi[1]; strapData[o++] = wi[2];
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, strapBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, strapData, 0, o);
    return n * 2;
  }

  function render() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const f = sim.cardFrame();
    const hole = sim.get(sim.hole);
    const ringY = norm(sub(hole, sim.get(ROPE_NODES)));
    const ropeEnd = sub(hole, mul(ringY, CLIP_LEN));
    const ringX = norm(sub(f.x, mul(ringY, dot(f.x, ringY))));
    const ringZ = cross(ringX, ringY);
    const ringC = sub(hole, mul(ringY, RING_R + HOLE_R - RING_WIRE));

    if (params.shadow && params.shadowOpacity > 0) {
      const a = (params.lightAngle * Math.PI) / 180;
      const L = norm([Math.sin(a) * 0.75, Math.cos(a) * 0.75, 0.7]);
      const zb = -0.38;
      const proj = (p) => sub(p, mul(L, (p[2] - zb) / L[2]));
      const c = proj(f.center);
      const px = sub(proj(add(f.center, f.x)), c);
      const py = sub(proj(add(f.center, f.y)), c);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(shadow.p);
      gl.uniformMatrix4fv(shadow.u.uVP, false, vp);
      gl.uniformMatrix4fv(shadow.u.uModel, false, frameMatrix(px, py, [0, 0, 1], c));
      const blur = 0.07 + 0.22 * Math.max(0, f.center[2] - zb);
      gl.uniform2f(shadow.u.uExt, CARD_W / 2 + blur * 2, CARD_H / 2 + blur * 2);
      gl.uniform2f(shadow.u.uHalf, CARD_W / 2, CARD_H / 2);
      gl.uniform1f(shadow.u.uBlur, blur);
      gl.uniform1f(shadow.u.uOpacity, params.shadowOpacity * 0.5);
      gl.bindVertexArray(shadowVAO);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);

    const count = buildStrap(ringX, ropeEnd, ringY);
    gl.useProgram(strap.p);
    gl.uniformMatrix4fv(strap.u.uVP, false, vp);
    setLighting(strap.u);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, strapTex); gl.uniform1i(strap.u.uTex, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strapHeightTex); gl.uniform1i(strap.u.uHeight, 1);
    gl.uniform2f(strap.u.uTexel, strapTexel[0], strapTexel[1]);
    gl.bindVertexArray(strapVAO);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, count);

    const m = METALS[params.clipFinish] || METALS.Black;
    gl.useProgram(metal.p);
    gl.uniformMatrix4fv(metal.u.uVP, false, vp);
    setLighting(metal.u);
    gl.uniform3fv(metal.u.uBase, parseColor(m.c).map((v) => Math.pow(v, 2.2)));
    gl.uniform1f(metal.u.uRough, m.r);
    const drawPart = (part, model) => {
      gl.uniformMatrix4fv(metal.u.uModel, false, model);
      gl.bindVertexArray(part.vao);
      gl.drawArrays(gl.TRIANGLES, 0, part.count);
    };
    drawPart(crimpPart, frameMatrix(ringX, ringY, ringZ, ropeEnd));
    drawPart(ringPart, frameMatrix(ringX, ringY, ringZ, ringC));
    drawPart(grommetPart, frameMatrix(f.x, f.y, f.z, f.center));

    gl.useProgram(card.p);
    gl.uniformMatrix4fv(card.u.uVP, false, vp);
    setLighting(card.u);
    gl.uniformMatrix4fv(card.u.uModel, false, frameMatrix(f.x, f.y, f.z, f.center));
    gl.uniform1f(card.u.uThick, CARD_T);
    gl.uniform2f(card.u.uSize, CARD_W, CARD_H);
    gl.uniform2f(card.u.uHoleC, 0, HOLE_Y);
    gl.uniform2f(card.u.uHoleS, HOLE_R, 0);
    gl.uniform1f(card.u.uGloss, params.gloss);
    const I = params.lightIntensity;
    gl.uniform1i(card.u.uTone, params.cardTone === "Filmic" ? 1 : 0);
    gl.uniform1f(card.u.uNatGain, 1 / (0.3 * (0.6 + 0.4 * I) + 0.95 * 0.55 * I));
    gl.uniform3fv(card.u.uEdge, parseColor(params.edgeColor));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, frontTex); gl.uniform1i(card.u.uFront, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, backTex); gl.uniform1i(card.u.uBack, 1);
    gl.bindVertexArray(faceVAO);
    gl.uniform1i(card.u.uMode, 0); gl.uniform1f(card.u.uZ, CARD_T / 2); gl.drawArrays(gl.TRIANGLES, 0, faceCount);
    gl.uniform1i(card.u.uMode, 1); gl.uniform1f(card.u.uZ, -CARD_T / 2); gl.drawArrays(gl.TRIANGLES, 0, faceCount);
    gl.bindVertexArray(sideVAO);
    gl.uniform1i(card.u.uMode, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, cm.sideCount);
    gl.bindVertexArray(null);
  }

  function frame(now) {
    raf = 0;
    if (destroyed) return;
    const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 1 / 60;
    last = now;
    acc += dt;
    let steps = 0;
    const idle = params.idleMotion ? 1 : 0;
    while (acc >= STEP && steps < 10) {
      sim.step(STEP, gravityValue(), dampingValue(), idle);
      acc -= STEP;
      steps++;
    }
    render();
    const e = sim.energy();
    still = e < 0.00004 && !sim.dragging && !params.idleMotion ? still + dt : 0;
    if (visible && still < 1.2) raf = requestAnimationFrame(frame);
    else last = 0;
  }

  function wake() {
    if (destroyed) return;
    still = 0;
    if (!raf && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  async function initDesign() {
    try {
      await document.fonts.ready;
    } catch {}
    let photo = await loadImage(params.photo?.src);
    if (!photo && params.fallbackPhoto) photo = await loadImage(params.fallbackPhoto);
    const bg = params.background === "Image" ? await loadImage(params.backgroundImage?.src) : null;
    if (destroyed) return;
    const S = textureScale();
    const make = () => {
      const c = document.createElement("canvas");
      c.width = Math.round(TEX_W * S);
      c.height = Math.round(TEX_H * S);
      const ctx = c.getContext("2d");
      ctx.scale(S, S);
      ctx.imageSmoothingQuality = "high";
      return { c, ctx };
    };
    const assets = { photo, bg, logo: null };
    const front = make();
    drawFront(front.ctx, params, assets);
    const back = make();
    drawBack(back.ctx, params, assets);
    upload(frontTex, front.c);
    upload(backTex, back.c);

    const s = drawStrap(params);
    upload(strapTex, s.color);
    upload(strapHeightTex, s.height);
    strapTile = (s.tile / STRAP_TEX_W) * STRAP_W;
    strapTexel = [1 / STRAP_TEX_W, 1 / s.tile];
    wake();
  }

  layout();
  initDesign();

  return {
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onHover);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (sim.dragging) bodyStyle.userSelect = prevUserSelect;
      if (hoverCursor || sim.dragging) rootStyle.cursor = "";
    },
  };
}
