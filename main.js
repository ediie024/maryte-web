// Mar y Té — comportamiento

// Número de WhatsApp con código de país y sin símbolos.
// Si queda vacío, todos los botones de consulta abren un mensaje directo de Instagram.
const WHATSAPP = "51965369110";
const INSTAGRAM_DM = "https://ig.me/m/maryte_arte";

document.querySelectorAll("[data-consulta]").forEach((a) => {
  a.href = WHATSAPP
    ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.consulta)}`
    : INSTAGRAM_DM;
  a.target = "_blank";
  a.rel = "noopener";
});
if (WHATSAPP) {
  document.querySelectorAll("[data-cta-label]").forEach((a) => (a.textContent = "Escribir por WhatsApp"));
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (x) => x * x * (3 - 2 * x);

const bar = document.querySelector(".bar");
const ribbon = document.querySelector(".ribbon");
const pars = [...document.querySelectorAll(".par")];
let waterTop = Infinity;
let waterBottom = Infinity;
let ticking = false;
let redrawWater = () => {};

function frame() {
  ticking = false;
  const vh = window.innerHeight;

  // la cinta marca la línea de agua: océano profundo arriba, marfil abajo
  const rr = ribbon.getBoundingClientRect();
  waterTop = rr.top;
  waterBottom = rr.bottom;
  bar.classList.toggle("is-scrolled", window.scrollY > 40);
  bar.classList.toggle("on-dark", rr.top > bar.offsetHeight);

  if (!reduceMotion) {
    for (const p of pars) {
      const r = p.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const t = (r.top + r.height / 2 - vh / 2) / vh;
      const y = clamp(t, -1, 1) * -r.height * 0.07;
      p.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    }
  }
  redrawWater();
}
function onScroll() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(frame);
  }
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
frame();

// Revelado al hacer scroll
const targets = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  targets.forEach((t) => io.observe(t));
} else {
  targets.forEach((t) => t.classList.add("is-in"));
}

// Portada: las fotos siguen al puntero con distinta profundidad (solo con ratón)
const collage = document.querySelector("[data-collage]");
if (collage && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const layers = [...collage.querySelectorAll("[data-depth]")];
  const hero = collage.closest(".hero");
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    layers.forEach((l) => {
      const d = Number(l.dataset.depth);
      l.style.transform = `translate3d(${(x * d).toFixed(1)}px, ${(y * d).toFixed(1)}px, 0)`;
    });
  });
  hero.addEventListener("pointerleave", () => layers.forEach((l) => (l.style.transform = "")));
}

// Fondo de agua: océano profundo en la portada que emerge a marfil; reacciona al puntero
const canvas = document.querySelector(".water");
if (canvas) {
  const ctx = canvas.getContext("2d");
  const SCALE = 0.5; // resolución baja: más suave y más ligero
  let W = 0, H = 0, running = true, last = 0;
  const rings = [];
  const ptr = { x: -999, y: -999, glow: 0, lx: -999, ly: -999 };

  const mix = (a, b, t) => a + (b - a) * t;
  const mixRgb = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));
  const BG_TOP = [[9, 38, 37], [246, 242, 234]];
  const BG_BOT = [[18, 72, 68], [227, 236, 231]];
  const FILL = [[135, 210, 198], [27, 99, 96]];
  const CREST = [[175, 232, 222], [255, 255, 255]];
  const RING = [[190, 240, 230], [27, 99, 96]];

  function size() {
    W = canvas.width = Math.ceil(window.innerWidth * SCALE);
    H = canvas.height = Math.ceil(window.innerHeight * SCALE);
  }
  size();
  window.addEventListener("resize", size);

  function addRing(x, y, a = 0.5) {
    rings.push({ x: x * SCALE, y: y * SCALE, r: 4, a });
    if (rings.length > 14) rings.shift();
  }

  if (!reduceMotion) {
    window.addEventListener("pointermove", (e) => {
      ptr.x = e.clientX * SCALE;
      ptr.y = e.clientY * SCALE;
      ptr.glow = 1;
      if (Math.hypot(e.clientX - ptr.lx, e.clientY - ptr.ly) > 70) {
        ptr.lx = e.clientX; ptr.ly = e.clientY;
        addRing(e.clientX, e.clientY, 0.42);
      }
    }, { passive: true });
    window.addEventListener("pointerdown", (e) => {
      addRing(e.clientX, e.clientY, 0.6);
      setTimeout(() => addRing(e.clientX, e.clientY, 0.45), 140);
      setTimeout(() => addRing(e.clientX, e.clientY, 0.3), 280);
    }, { passive: true });
  }

  function scene(tone, t) {
    const s = t / 1000;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, `rgb(${mixRgb(BG_TOP[0], BG_TOP[1], tone)})`);
    bg.addColorStop(1, `rgb(${mixRgb(BG_BOT[0], BG_BOT[1], tone)})`);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const fill = mixRgb(FILL[0], FILL[1], tone).join(",");
    const crest = mixRgb(CREST[0], CREST[1], tone).join(",");
    const narrow = window.innerWidth < 700; // en pantallas pequeñas, líneas más tenues
    const fillA = mix(0.075, narrow ? 0.02 : 0.026, tone);
    const crestA = mix(0.26, narrow ? 0.28 : 0.4, tone);
    const bands = 7;
    const sigma2 = 2 * 46 * 46;

    for (let i = 0; i < bands; i++) {
      const base = H * (0.12 + (i / bands) * 0.9);
      const amp = H * (0.025 + 0.012 * (i % 3));
      const k = 0.0045 + i * 0.0009;
      const sp = 0.16 + i * 0.035;
      const pts = [];
      for (let x = 0; x <= W; x += 6) {
        let y = base + Math.sin(x * k + s * sp + i * 1.7) * amp + Math.sin(x * k * 2.3 - s * sp * 0.7 + i) * amp * 0.45;
        if (ptr.glow > 0.01) {
          const dx = x - ptr.x;
          const near = Math.exp(-(dx * dx) / sigma2) * Math.exp(-Math.abs(base - ptr.y) / (H * 0.18));
          y += near * ptr.glow * amp * 2.6 * Math.sin(dx * 0.07 - s * 5);
        }
        pts.push(y);
      }
      ctx.beginPath();
      ctx.moveTo(0, H);
      pts.forEach((y, n) => ctx.lineTo(n * 6, y));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = `rgba(${fill}, ${fillA + (i % 2) * fillA * 0.45})`;
      ctx.fill();
      ctx.beginPath();
      pts.forEach((y, n) => (n === 0 ? ctx.moveTo(0, y) : ctx.lineTo(n * 6, y)));
      ctx.strokeStyle = `rgba(${crest}, ${crestA})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // resplandor suave bajo el puntero y anillos de agua
    if (ptr.glow > 0.01) {
      const g = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, H * 0.28);
      g.addColorStop(0, `rgba(${mixRgb(RING[0], [255, 255, 255], tone).join(",")}, ${0.16 * ptr.glow})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    const ringRgb = mixRgb(RING[0], RING[1], tone).join(",");
    for (const r of rings) {
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${ringRgb}, ${r.a * mix(0.75, 0.5, tone)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }


  function draw(t) {
    // avanzar el estado de los anillos y del resplandor una sola vez por cuadro
    ptr.glow *= 0.94;
    for (let n = rings.length - 1; n >= 0; n--) {
      rings[n].r += 1.7;
      rings[n].a *= 0.965;
      if (rings[n].a < 0.02) rings.splice(n, 1);
    }
    const yTop = clamp(waterTop * SCALE, 0, H);
    const yBot = clamp(waterBottom * SCALE, 0, H);
    if (yTop > 0) { // océano profundo por encima de la cinta
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, yTop); ctx.clip(); scene(0, t); ctx.restore();
    }
    if (yBot < H) { // marfil por debajo
      ctx.save(); ctx.beginPath(); ctx.rect(0, yBot, W, H - yBot); ctx.clip(); scene(1, t); ctx.restore();
    }
  }

  function loop(t) {
    if (!running) return;
    if (t - last > 33) { last = t; draw(t); } // ~30 fps
    requestAnimationFrame(loop);
  }

  if (reduceMotion) {
    redrawWater = () => draw(0);
    draw(0);
  } else {
    requestAnimationFrame(loop);
    document.addEventListener("visibilitychange", () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
  }
}

// Carrusel de detalles: desplazamiento libre, flechas y arrastre con el ratón
const car = document.querySelector("[data-carousel]");
if (car) {
  const scroller = car.querySelector(".strip-pin");
  const prev = car.querySelector("[data-prev]");
  const next = car.querySelector("[data-next]");
  const count = car.querySelector("[data-count]");
  const bar = car.querySelector("[data-bar]");
  const step = () => {
    const cards = scroller.querySelectorAll(".detail");
    return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : scroller.clientWidth * 0.7;
  };
  const update = () => {
    prev.disabled = scroller.scrollLeft < 8;
    next.disabled = scroller.scrollLeft > scroller.scrollWidth - scroller.clientWidth - 8;
    const cards = [...scroller.querySelectorAll(".detail")];
    const edge = scroller.scrollLeft + scroller.clientWidth * 0.5;
    let cur = 0;
    cards.forEach((c, n) => { if (c.offsetLeft - scroller.offsetLeft <= edge) cur = n; });
    if (next.disabled) cur = cards.length - 1;
    count.textContent = `${cur + 1} / ${cards.length}`;
    bar.style.transform = `scaleX(${Math.min(1, (scroller.scrollLeft + scroller.clientWidth) / scroller.scrollWidth).toFixed(3)})`;
  };
  prev.addEventListener("click", () => scroller.scrollBy({ left: -step(), behavior: reduceMotion ? "auto" : "smooth" }));
  next.addEventListener("click", () => scroller.scrollBy({ left: step(), behavior: reduceMotion ? "auto" : "smooth" }));
  scroller.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();

  // arrastrar con el ratón (el tacto ya desplaza de forma nativa)
  let down = false, sx = 0, sl = 0, moved = false;
  scroller.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; sx = e.clientX; sl = scroller.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (Math.abs(dx) > 4) { moved = true; scroller.classList.add("is-drag"); }
    scroller.scrollLeft = sl - dx;
  });
  window.addEventListener("pointerup", () => { down = false; scroller.classList.remove("is-drag"); });
}

// Menú en celular
const menuBtn = document.querySelector(".bar-menu");
if (menuBtn) {
  const nav = document.querySelector(".bar-nav");
  const setMenu = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.querySelector(".bar-menu-label").textContent = open ? "Cerrar" : "Menú";
    bar.classList.toggle("is-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    document.querySelectorAll("main, .foot").forEach((el) => (el.inert = open));
  };
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bar.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });
  window.matchMedia("(min-width: 62rem)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });
}

// Visor: los marcos recortan la foto; al tocarla se ve completa
const viewer = document.querySelector(".viewer");
if (viewer && viewer.showModal) {
  const vImg = new Image();
  viewer.querySelector(".viewer-close").after(vImg);
  document.querySelectorAll(".piece").forEach((piece) => {
    const img = piece.querySelector("img");
    const name = piece.querySelector(".name").textContent;
    const open = document.createElement("button");
    open.type = "button";
    open.className = "frame-open";
    open.setAttribute("aria-label", `Ver la foto completa: ${name}`);
    open.addEventListener("click", () => {
      vImg.src = img.src;
      vImg.alt = img.alt;
      viewer.querySelector(".name").textContent = name;
      viewer.querySelector(".meta").textContent = piece.querySelector(".meta").textContent;
      viewer.querySelector(".btn").href = piece.querySelector(".ask").href;
      viewer.showModal();
      document.documentElement.style.overflow = "hidden";
    });
    piece.querySelector(".frame").append(open);
  });
  viewer.querySelector(".viewer-close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", (e) => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", () => (document.documentElement.style.overflow = ""));
}
