(() => {
  // emojis Apple fournis par Baptiste (assets/emoji/*.webp)
  const EMOJIS = ["money-bag", "dollar", "money-wings", "money-mouth", "brain", "chart", "rocket", "gem", "fire", "crown", "trophy", "zap", "mind-blown", "cheers", "robot", "gift", "money-bag", "dollar", "chart"];
  const src = (n) => `assets/emoji/${n}.${n === "gift" ? "png" : "webp"}`; // le cadeau (Neo Parrainages) est en png
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = matchMedia("(max-width: 600px)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const body = document.body;
  const $ = (id) => document.getElementById(id);
  const intro = $("intro"), logo = $("introLogo");
  $("y").textContent = new Date().getFullYear();

  /* ---------------- BANDEAU ---------------- */
  const words = [["Concevoir", "brain"], ["Lancer", "rocket"], ["Monétiser", "money-bag"], ["Scaler", "chart"], ["Recommencer", "gem"]];
  const row = words.map(([w, e]) => `<span>${w}<img src="assets/emoji/${e}.webp" alt=""></span>`).join("");
  $("track").innerHTML = row.repeat(4);

  /* ---------------- PLUIE D'EMOJIS (canvas) ---------------- */
  const cv = $("rain"), ctx = cv.getContext("2d");
  let W = 0, H = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize(); addEventListener("resize", resize);

  const sprites = {};
  for (const n of new Set(EMOJIS)) { const im = new Image(); im.decoding = "async"; im.src = src(n); sprites[n] = im; }
  const pick = (list = EMOJIS) => list[(Math.random() * list.length) | 0];
  const scale = small ? 0.8 : 1;

  let parts = [], running = false, rainUntil = 0, last = 0, acc = 0;
  const add = (p) => parts.push(Object.assign({ r: (Math.random() - 0.5) * 1.2, vr: (Math.random() - 0.5) * 0.12, life: 0 }, p));
  const burst = (x, y, n, list) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (5 + Math.random() * 11) * (small ? 0.8 : 1);
      add({ e: pick(list), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 7, size: (34 + Math.random() * 30) * scale });
    }
  };
  const drop = () => add({ e: pick(), x: Math.random() * W, y: -50, vx: (Math.random() - 0.5) * 1.5, vy: 3 + Math.random() * 4, size: (28 + Math.random() * 26) * scale });

  const loop = (t) => {
    const dt = Math.min((t - (last || t)) / 16.67, 3); last = t;
    ctx.clearRect(0, 0, W, H);
    if (t < rainUntil) { acc += dt * (small ? 0.35 : 0.55); while (acc >= 1) { drop(); acc--; } }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 0.36 * dt; p.vx *= 0.985;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life += dt;
      if (p.y > H + 70 || p.x < -100 || p.x > W + 100) { parts.splice(i, 1); continue; }
      const im = sprites[p.e]; if (!im.complete || !im.naturalWidth) continue;
      const s = p.size * Math.min(1, 0.4 + p.life / 10);
      const dpr = cv.width / W;
      ctx.setTransform(dpr * Math.cos(p.r), dpr * Math.sin(p.r), -dpr * Math.sin(p.r), dpr * Math.cos(p.r), p.x * dpr, p.y * dpr);
      ctx.drawImage(im, -s / 2, -s / 2, s, s);
    }
    ctx.setTransform(cv.width / W, 0, 0, cv.width / W, 0, 0);
    if (parts.length || t < rainUntil) requestAnimationFrame(loop);
    else { running = false; last = 0; ctx.clearRect(0, 0, W, H); }
  };
  const rain = (ms, bx, by, n, list) => {
    rainUntil = performance.now() + ms;
    if (bx != null) burst(bx, by, n, list);
    if (!running) { running = true; requestAnimationFrame(loop); }
  };

  /* ---------------- INTRO ---------------- */
  // 0–0,8 s : le N apparaît, un reflet le balaie
  // 0,7–2,3 s : il tremble de plus en plus fort, l'énergie converge vers lui
  // 2,15 s : il se contracte une fraction de seconde… 2,3 s : il explose
  let done = false, exploded = false; const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const T_SHAKE = 700, T_SQUASH = 2150, T_BOOM = 2300, T_ENTER = 2750;
  const shakeEl = $("shake"), glow = $("glow"), ring = $("ring");
  let t0 = 0, sx = 0, sy = 0, sr = 0;

  const tremble = (t) => {
    if (exploded) return;
    if (!t0) t0 = t;
    const el = t - t0;
    if (el > T_SHAKE) {
      const k = Math.min(1, (el - T_SHAKE) / (T_SQUASH - T_SHAKE)) ** 2.2;   // montée progressive
      const amp = (0.6 + 9 * k) * (logo.offsetWidth / 220);
      // bruit lissé : le N vibre sans saccader
      sx += ((Math.random() * 2 - 1) * amp - sx) * 0.55;
      sy += ((Math.random() * 2 - 1) * amp - sy) * 0.55;
      sr += ((Math.random() * 2 - 1) * (0.4 + 4.5 * k) - sr) * 0.55;
      let sc = 1 + 0.1 * k;
      if (el > T_SQUASH) sc = 1.1 - 0.22 * Math.min(1, (el - T_SQUASH) / (T_BOOM - T_SQUASH)); // anticipation
      shakeEl.style.transform = `translate3d(${sx.toFixed(2)}px,${sy.toFixed(2)}px,0) rotate(${sr.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      glow.style.opacity = (0.5 + 0.5 * k).toFixed(2);
    }
    requestAnimationFrame(tremble);
  };

  // particules de lumière aspirées vers le N
  const charge = () => {
    ring.animate([{ transform: "scale(1.5)", opacity: 0 }, { opacity: 0.8, offset: 0.6 }, { transform: "scale(.25)", opacity: 0 }],
      { duration: T_BOOM - 800, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" });
    const n = small ? 16 : 26, span = T_SQUASH - 800;
    for (let i = 0; i < n; i++) later(() => {
      const d = document.createElement("i"); d.className = "dot-c";
      const a = Math.random() * Math.PI * 2, R = Math.min(innerWidth, innerHeight) * (0.32 + Math.random() * 0.18);
      intro.appendChild(d);
      d.animate([
        { transform: `translate(${Math.cos(a) * R}px,${Math.sin(a) * R}px) scale(.4)`, opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: "translate(0,0) scale(1.2)", opacity: 0 },
      ], { duration: 520, easing: "cubic-bezier(.55,0,.9,.5)", fill: "forwards" }).onfinish = () => d.remove();
    }, 800 + (i / n) * span);
  };

  const explode = (tap) => {
    if (exploded) return; exploded = true;
    const r = logo.getBoundingClientRect();
    const cols = 5, rows = 6, w = r.width / cols, h = r.height / rows;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const j = () => (20 + Math.random() * 60).toFixed(0) + "%";
    const frag = document.createDocumentFragment();
    for (let i = 0; i < cols; i++) for (let k = 0; k < rows; k++) for (let half = 0; half < 2; half++) {
      const s = document.createElement("div");
      s.className = "shard";
      s.style.cssText = `left:${r.left + i * w}px;top:${r.top + k * h}px;width:${w + 1}px;height:${h + 1}px;background-size:${r.width}px ${r.height}px;background-position:${-i * w}px ${-k * h}px;clip-path:${half ? `polygon(0 0,100% 0,${j()} ${j()},0 100%)` : `polygon(100% 0,100% 100%,0 100%,${j()} ${j()})`}`;
      frag.appendChild(s);
      const dx = r.left + i * w + w / 2 - cx, dy = r.top + k * h + h / 2 - cy, d = Math.hypot(dx, dy) || 1, f = 350 + Math.random() * 800;
      s.animate([
        { transform: "translate3d(0,0,0) rotate(0)", opacity: 1, filter: "brightness(2)" },
        { transform: `translate3d(${(dx / d) * f * 0.25}px,${(dy / d) * f * 0.25}px,0) rotate(${(Math.random() - 0.5) * 200}deg)`, opacity: 1, offset: 0.12 },
        { transform: `translate3d(${(dx / d) * f}px,${(dy / d) * f + 250}px,0) rotate(${(Math.random() - 0.5) * 900}deg) scale(${0.2 + Math.random() * 0.8})`, opacity: 0, filter: "brightness(1)" },
      ], { duration: 900 + Math.random() * 700, easing: "cubic-bezier(.15,.7,.3,1)", fill: "forwards" });
    }
    intro.appendChild(frag);
    logo.classList.add("boom"); ring.remove();
    glow.style.opacity = "0";
    $("shock").classList.add("go"); $("shock2").classList.add("go"); $("flash").classList.add("go");
    // secousse de l'écran
    intro.animate([
      { transform: "translate(0,0)" }, { transform: "translate(-9px,6px)" }, { transform: "translate(8px,-7px)" },
      { transform: "translate(-5px,-4px)" }, { transform: "translate(3px,3px)" }, { transform: "translate(0,0)" },
    ], { duration: 380, easing: "ease-out" });
    if (tap && navigator.vibrate) try { navigator.vibrate([25, 30, 70]); } catch (e) {}
    rain(small ? 500 : 700, cx, cy, small ? 22 : 34);
  };

  const enter = () => {
    if (done) return; done = true;
    intro.classList.add("gone");
    body.classList.remove("is-intro"); body.classList.add("ready");
    countUp();
    setTimeout(() => spinEarn(false), 550);
    setTimeout(() => intro.remove(), 1200);
  };
  const skip = () => { if (done) return; timers.forEach(clearTimeout); explode(true); setTimeout(enter, 300); };

  /* gagné ce mois-ci : chaque chiffre défile sur un rouleau puis se cale */
  const odo = $("odo"), earn = $("earn");
  const earnText = Number(earn.dataset.value).toLocaleString("fr-FR").replace(/\s/g, " ");
  const DIGITS = "0123456789".repeat(3).split("").map((d) => `<span>${d}</span>`).join("");
  odo.innerHTML = [...earnText].map((c) => (c === " " ? '<span class="sep"></span>' : `<span class="dg" data-d="${c}"><span class="strip">${DIGITS}</span></span>`)).join("");
  const spinEarn = (instant) => {
    const cols = odo.querySelectorAll(".dg");
    cols.forEach((col, i) => {
      const strip = col.firstChild;
      if (instant) strip.style.transition = "none";
      else strip.style.transitionDelay = i * 140 + "ms";
      strip.style.transform = `translateY(-${20 + +col.dataset.d}em)`; // 2 tours complets puis le bon chiffre
    });
    if (instant) return;
    odo.classList.add("spinning");
    setTimeout(() => {
      earn.classList.add("landed");
      // petite gerbe d'argent quand le montant se cale
      const r = odo.getBoundingClientRect();
      rain(0, r.left + r.width / 2, r.top + r.height / 2, small ? 10 : 16, ["money-bag", "dollar", "money-wings", "money-mouth", "gem"]);
    }, 2400 + (cols.length - 1) * 140);
  };

  /* compteurs */
  const countUp = () => document.querySelectorAll("[data-n]").forEach((el, i) => {
    const n = +el.dataset.n, t0 = performance.now() + 450 + i * 120;
    const tick = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 700)); el.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });

  if (reduce) {
    intro.remove(); body.classList.remove("is-intro"); body.classList.add("ready"); done = true;
    document.querySelectorAll("[data-n]").forEach((el) => (el.textContent = el.dataset.n));
    spinEarn(true);
  } else {
    requestAnimationFrame(tremble);
    charge();
    later(explode, T_BOOM);
    later(enter, T_ENTER);
    $("skip").addEventListener("click", skip);
    addEventListener("keydown", (e) => { if (["Enter", " ", "Escape"].includes(e.key)) skip(); });
  }

  /* ---------------- INTERACTIONS ---------------- */
  $("mark").addEventListener("click", (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    rain(300, r.left + r.width / 2, r.top + r.height / 2, small ? 14 : 22);
  });

  // projecteur qui suit la souris (transform seulement, une fois par image)
  const spot = $("spot");
  if (finePointer) {
    let mx = innerWidth / 2, my = innerHeight * 0.4, queued = false;
    addEventListener("pointermove", (e) => {
      mx = e.clientX; my = e.clientY;
      if (!queued) { queued = true; requestAnimationFrame(() => { spot.style.transform = `translate3d(${mx}px,${my}px,0)`; queued = false; }); }
    }, { passive: true });
  }

  // halo + inclinaison 3D des cartes
  document.querySelectorAll(".card").forEach((c) => {
    let raf = 0;
    const move = (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--x", x + "px"); c.style.setProperty("--y", y + "px");
        if (!reduce && e.pointerType === "mouse") c.style.transform = `perspective(700px) rotateX(${(y / r.height - 0.5) * -9}deg) rotateY(${(x / r.width - 0.5) * 9}deg) translateY(-4px)`;
      });
    };
    c.addEventListener("pointermove", move, { passive: true });
    c.addEventListener("pointerdown", (e) => { move(e); if (e.pointerType !== "mouse") c.classList.add("touch"); }, { passive: true });
    const off = () => { c.style.transform = ""; c.classList.remove("touch"); };
    c.addEventListener("pointerleave", off);
    c.addEventListener("pointerup", () => setTimeout(() => c.classList.remove("touch"), 350));
    c.addEventListener("pointercancel", off);
    if (c.classList.contains("soon")) c.addEventListener("click", (e) => { if (!reduce) rain(0, e.clientX, e.clientY, 10); });
  });

})();
