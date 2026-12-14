// Заставка при открытии алгоритма. Одна для всех, меняются только цвет и название.
// Сфера-граф вращается -> точки собираются в название -> взрыв, и волна открывает страницу.
// Любой клик, клавиша или прокрутка сразу переходят к открытию страницы.

// Моменты времени в миллисекундах от начала.
const MORPH = 750;
const HOLD = 1600;
const REVEAL = 2150;
const END = 3100;

const BACKGROUND = "#0a0d12";
const PAGE_PARTS = ".algorithm-page > .intro > *, #algorithm-nav, .workspace > .panel, .about-section, #ai-toggle";

const clamp = value => Math.max(0, Math.min(1, value));
const progress = (time, from, to) => clamp((time - from) / (to - from));
const easeInOut = t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = t => 1 - (1 - t) ** 4;
const mix = (a, b, t) => a + (b - a) * t;

function parseHex(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
}

const rgba = ([r, g, b], alpha) => `rgba(${r}, ${g}, ${b}, ${alpha})`;

// Светящаяся точка рисуется один раз, дальше только копируется: так тысяча точек не тормозит.
function createGlow(color) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const ctx = sprite.getContext("2d");
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(.18, rgba(color, 1));
  gradient.addColorStop(.45, rgba(color, .22));
  gradient.addColorStop(1, rgba(color, 0));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return sprite;
}

export class AlgorithmIntro {
  constructor() {
    this.canvas = null;
    this.skip = event => {
      if (!event.repeat) this.skipped = true;
    };
    this.stop = this.stop.bind(this);
  }

  async play({ label, name, accent }) {
    this.stop();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.className = "algorithm-intro";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    this.canvas = canvas;
    this.skipped = false;
    this.revealed = false;
    ["pointerdown", "keydown", "wheel"].forEach(type => window.addEventListener(type, this.skip, { passive: true }));
    window.addEventListener("resize", this.stop);

    // Название рисуется шрифтом сайта; если он грузится долго, не ждём.
    await Promise.race([
      document.fonts.load("800 100px Manrope", label).catch(() => {}),
      new Promise(resolve => setTimeout(resolve, 400))
    ]);
    if (this.canvas !== canvas) return;

    this.prepare(label, name, parseHex(accent));
    let start = null;
    const frame = now => {
      if (this.canvas !== canvas) return;
      start ??= now; // во вкладке, открытой в фоне, отсчёт начнётся, когда её увидят
      if (this.skipped && now - start < REVEAL) start = now - REVEAL;
      const time = now - start;
      if (time >= END) {
        this.stop();
        return;
      }
      if (time >= REVEAL && !this.revealed) this.revealPage();
      this.draw(time);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  stop() {
    this.canvas?.remove();
    this.canvas = null;
    this.scene = null;
    ["pointerdown", "keydown", "wheel"].forEach(type => window.removeEventListener(type, this.skip));
    window.removeEventListener("resize", this.stop);
  }

  prepare(label, name, color) {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = width * ratio;
    this.canvas.height = height * ratio;
    const ctx = this.canvas.getContext("2d");
    ctx.scale(ratio, ratio);

    const center = { x: width / 2, y: height / 2 };
    const text = this.sampleText(label, width, height);
    const count = width < 720 ? 750 : 1400;
    const particles = Array.from({ length: count }, (_, index) => {
      // Точки равномерно лежат на сфере (спираль Фибоначчи).
      const y = 1 - (2 * (index + .5)) / count;
      const ring = Math.sqrt(1 - y * y);
      const angle = index * Math.PI * (3 - Math.sqrt(5));
      const target = text.points[Math.floor(Math.random() * text.points.length)];
      const direction = Math.atan2(target.y, target.x) + (Math.random() - .5) * .9;
      return {
        x: Math.cos(angle) * ring, y, z: Math.sin(angle) * ring,
        target,
        delay: ((target.x / text.width) + .5) * 260 + Math.random() * 90,
        swirl: (Math.random() - .5) * 220,
        size: 3.5 + Math.random() * 4.5,
        burstX: Math.cos(direction), burstY: Math.sin(direction),
        burst: (.25 + Math.random() ** 2) * Math.max(width, height) * .75
      };
    });

    // Рёбра графа: соединяем близкие точки из случайной выборки.
    const hubs = particles.filter(() => Math.random() < 170 / count);
    const edges = [];
    hubs.forEach((a, i) => hubs.slice(i + 1).forEach(b => {
      if (Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z) < .36) edges.push([a, b]);
    }));

    this.scene = {
      ctx, width, height, center, text, label, name, color, particles, edges,
      radius: Math.min(width, height) * .26,
      reach: Math.hypot(width, height) / 2,
      glow: createGlow(color)
    };
  }

  // Точки внутри букв, координаты относительно центра экрана.
  sampleText(label, width, height) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.font = "800 100px Manrope, sans-serif";
    const fit = Math.min(width * .82, 1050) / ctx.measureText(label).width;
    const size = Math.floor(Math.min(100 * fit, height * .3, 230));
    const font = `800 ${size}px Manrope, sans-serif`;
    ctx.font = font;
    canvas.width = Math.ceil(ctx.measureText(label).width) + 4;
    canvas.height = Math.ceil(size * 1.3);
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, canvas.width / 2, canvas.height / 2);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const points = [];
    for (let y = 0; y < canvas.height; y += 2) {
      for (let x = 0; x < canvas.width; x += 2) {
        if (data[(y * canvas.width + x) * 4 + 3] > 128) points.push({ x: x - canvas.width / 2, y: y - canvas.height / 2 });
      }
    }
    return { points, font, size, width: canvas.width };
  }

  // Блоки страницы по очереди выплывают вслед за волной.
  revealPage() {
    this.revealed = true;
    this.canvas.style.pointerEvents = "none";
    this.canvas.style.background = "none"; // дальше фон рисует сам canvas, с вырезом под волну
    document.querySelectorAll(PAGE_PARTS).forEach((part, index) => {
      if (part.hidden) return;
      part.animate(
        [{ opacity: 0, transform: "translateY(60px) scale(.96)" }, { opacity: 1, transform: "none" }],
        { duration: 850, delay: 60 + index * 65, easing: "cubic-bezier(.16, 1, .3, 1)", fill: "backwards" }
      );
    });
  }

  draw(time) {
    const { ctx, width, height, center, color, reach } = this.scene;
    const burst = progress(time, REVEAL, END);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = BACKGROUND;
    ctx.fillRect(0, 0, width, height);

    const pulse = progress(time, 0, 700) * .16 + progress(time, HOLD - 150, REVEAL) * .16;
    const halo = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, reach);
    halo.addColorStop(0, rgba(color, pulse));
    halo.addColorStop(.6, rgba(color, pulse * .15));
    halo.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, width, height);

    const wave = easeInOut(clamp(burst * 1.25)) * reach * 1.25;
    if (burst > 0) this.cutHole(wave);

    this.drawParticles(time, burst);
    if (burst < .3) this.drawTitle(time, burst);
    if (burst > 0) this.drawWave(wave, burst);
  }

  // Вырезаем в заставке круг с мягким краем — сквозь него видно страницу.
  cutHole(radius) {
    const { ctx, width, height, center } = this.scene;
    const hole = ctx.createRadialGradient(center.x, center.y, radius * .72, center.x, center.y, radius + 1);
    hole.addColorStop(0, "rgba(0, 0, 0, 1)");
    hole.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = hole;
    ctx.fillRect(0, 0, width, height);
  }

  // Насколько проявились сплошные буквы поверх точек.
  titleOpacity(time, burst) {
    return progress(time, HOLD - 250, HOLD + 50) * (1 - clamp(burst / .18));
  }

  drawParticles(time, burst) {
    const { ctx, center, particles, edges, radius, glow, color } = this.scene;
    const appear = easeOut(progress(time, 0, 800));
    const spin = time * .0016 + (1 - appear) * 2.5;
    const cos = Math.cos(spin);
    const sin = Math.sin(spin);
    const dim = 1 - this.titleOpacity(time, burst) * .8; // под готовым названием точки гаснут, чтобы буквы были чёткими
    ctx.globalCompositeOperation = "lighter";

    particles.forEach(particle => {
      // Сфера: поворот, наклон и перспектива.
      const x = particle.x * cos - particle.z * sin;
      const depth = particle.x * sin + particle.z * cos;
      const y = particle.y * .94 - depth * .34;
      const z = particle.y * .34 + depth * .94;
      const scale = 2.6 / (2.6 - z);
      const spread = radius * (2.6 - 1.6 * appear) * scale;

      const morph = easeInOut(progress(time, MORPH + particle.delay, MORPH + particle.delay + 500));
      const arc = Math.sin(morph * Math.PI) * particle.swirl;
      const flight = easeOut(burst) * particle.burst;
      particle.px = center.x + mix(x * spread, particle.target.x, morph) + arc * .6 + particle.burstX * flight;
      particle.py = center.y + mix(y * spread, particle.target.y, morph) + arc + particle.burstY * flight;
      particle.alpha = appear * mix(.25 + (z + 1) * .375, .85, morph) * (1 - burst) ** 1.5 * dim;

      const size = particle.size * mix(scale, 1, morph) * (1 + burst * 1.6);
      ctx.globalAlpha = particle.alpha;
      ctx.drawImage(glow, particle.px - size, particle.py - size, size * 2, size * 2);
    });

    const links = appear * (1 - progress(time, MORPH, MORPH + 420));
    if (links > 0) {
      ctx.lineWidth = .8;
      ctx.strokeStyle = rgba(color, 1);
      edges.forEach(([a, b]) => {
        ctx.globalAlpha = links * Math.min(a.alpha, b.alpha) * .55;
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
      });
    }
  }

  drawTitle(time, burst) {
    const { ctx, center, text, label, name, color } = this.scene;
    const solid = this.titleOpacity(time, burst);
    if (solid <= 0) return;
    const half = text.width / 2;

    // Блик пробегает по буквам слева направо.
    const sweep = mix(-.35, 1.35, easeInOut(progress(time, HOLD - 150, REVEAL)));
    const fill = ctx.createLinearGradient(center.x - half, center.y - text.size * .3, center.x + half, center.y + text.size * .3);
    fill.addColorStop(0, rgba(color, 1));
    [[-.16, rgba(color, 1)], [0, "#fff"], [.16, rgba(color, 1)]].forEach(([offset, stop]) => fill.addColorStop(clamp(sweep + offset), stop));
    fill.addColorStop(1, rgba(color, 1));

    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.scale(1 + burst * .8, 1 + burst * .8);
    ctx.translate(-center.x, -center.y);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = solid;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = text.font;
    ctx.shadowColor = rgba(color, .7);
    ctx.shadowBlur = 38;
    ctx.fillStyle = fill;
    ctx.fillText(label, center.x, center.y);
    ctx.shadowBlur = 0;

    const open = easeOut(progress(time, HOLD - 200, HOLD + 300));
    const lineY = center.y + text.size * .62;
    const line = Math.min(half, 190) * open;
    ctx.fillStyle = rgba(color, .8);
    ctx.fillRect(center.x - line, lineY, line * 2, 1);
    ctx.fillStyle = "#c9d0d8";
    ctx.font = '12px "DM Mono", Consolas, monospace';
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${mix(10, 3, open)}px`;
    ctx.globalAlpha = solid * open;
    ctx.fillText(name.toUpperCase(), center.x, lineY + 26, this.scene.width * .9);
    ctx.restore();
  }

  drawWave(radius, burst) {
    const { ctx, width, height, center, color } = this.scene;
    const strength = (1 - burst) ** 1.2;
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = strength;
    ctx.strokeStyle = rgba(color, .9);
    [[1, 3], [.9, 1.2], [.78, .6]].forEach(([scale, line]) => {
      ctx.lineWidth = line;
      ctx.beginPath();
      ctx.arc(center.x, center.y, radius * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

    const flash = (1 - progress(burst, 0, .28)) * .55;
    if (flash > 0) {
      const light = ctx.createRadialGradient(center.x, center.y, 0, center.x, center.y, Math.max(width, height) * .5);
      light.addColorStop(0, `rgba(255, 255, 255, ${flash})`);
      light.addColorStop(.25, rgba(color, flash * .6));
      light.addColorStop(1, rgba(color, 0));
      ctx.globalAlpha = 1;
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, width, height);
    }
  }
}
