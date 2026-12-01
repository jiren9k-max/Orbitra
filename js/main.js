/* =========================================================
   ORBITRA — Interactions, i18n (EN/BS), projects & case studies
   ========================================================= */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad = (n) => String(n).padStart(2, "0");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const U = window.Universe;
  const DICT = window.ORBITRA_I18N;
  const DATA = window.ORBITRA_DATA;
  const PROJECTS = DATA.projects;
  const body = document.body;

  /* =========================================================
     LANGUAGE
     ========================================================= */
  const LANGS = ["en", "bs"];
  function initialLang() {
    const q = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(q)) return q;
    try { const s = localStorage.getItem("orbitra-lang"); if (LANGS.includes(s)) return s; } catch (e) {}
    const nav = (navigator.languages || [navigator.language || "en"]).map((l) => l.toLowerCase());
    return nav.some((l) => /^(bs|hr|sr|sh|cnr)\b/.test(l)) ? "bs" : "en";
  }
  let lang = initialLang();
  const t = (key) => {
    const e = DICT[key];
    if (!e) { console.warn("[i18n] missing key:", key); return key; }
    return e[lang === "bs" ? 1 : 0];
  };
  const L = (o) => (o == null ? "" : typeof o === "object" && !Array.isArray(o) ? (o[lang] ?? o.en) : o);
  const projectsLabel = (n) => {
    if (lang === "en") return `${n} ${n === 1 ? "project" : "projects"}`;
    const m10 = n % 10, m100 = n % 100;
    const w = m10 === 1 && m100 !== 11 ? "projekat" : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? "projekta" : "projekata";
    return `${n} ${w}`;
  };
  const industry = (key) => DATA.industries.find((i) => i.key === key);

  /* =========================================================
     TEXT HELPERS
     ========================================================= */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch === " " ? " " : ch;
      s.style.transitionDelay = `${0.15 + i * 0.035}s`;
      el.appendChild(s);
    });
  }

  const st = $("#statementText");
  let words = [];
  function renderStatement() {
    let accent = false;
    st.innerHTML = t("about.text").split(/\s+/).map((w) => {
      let a = accent;
      if (w.startsWith("*")) { a = true; accent = true; w = w.slice(1); }
      if (w.includes("*")) { accent = false; w = w.replace("*", ""); }
      return `<span class="w${a ? " is-accent" : ""}">${w}</span>`;
    }).join(" ");
    words = $$(".w", st);
  }

  /* ---------- capabilities: static list of service words, each links to its service page ---------- */
  const CAP_LINKS = ["web", "web", "seo", "brand", "ads", "brand", "strategy"]; // same order as the "marquee" words
  function renderCapabilities() {
    $("#capCloud").innerHTML = t("marquee").map((w, i) =>
      `<a href="#/services/${CAP_LINKS[i] || "web"}" class="cap${i % 2 ? " is-outline" : ""}">${esc(w)}<span class="cap__arrow">↗</span></a>`
    ).join("<i>✦</i>");
  }

  /* =========================================================
     LOGO — "?" turns into "✓" (plays once; again on hover)
     ========================================================= */
  function playLogo(svg) {
    if (!svg || svg.classList.contains("is-asking")) return;
    svg.classList.add("is-asking");
    svg.querySelector(".lm-ck").addEventListener("animationend", () => svg.classList.remove("is-asking"), { once: true });
  }
  $$(".brand").forEach((b) => b.addEventListener("mouseenter", () => playLogo(b.querySelector(".logo-mark"))));

  /* =========================================================
     PRELOADER
     ========================================================= */
  const preCount = $("#preCount"), preBar = $("#preBar"), pre = $("#preloader");
  let loaded = false, ready = false;
  window.addEventListener("load", () => (loaded = true));
  setTimeout(() => (loaded = true), 3500);
  const t0 = performance.now(), MIN = 1500;
  let pc = 0;
  (function tick(now = performance.now()) {
    const k = clamp((now - t0) / MIN);
    pc = Math.max(pc, (1 - Math.pow(1 - k, 3)) * (loaded ? 100 : 92));
    preCount.textContent = Math.floor(pc);
    preBar.style.width = pc + "%";
    if (k >= 1 && loaded) {
      preCount.textContent = 100;
      setTimeout(() => {
        pre.classList.add("is-done");
        body.classList.remove("is-loading");
        body.classList.add("is-ready");
        ready = true;
        U && U.pulse(0.6);
        routeNow();
        setTimeout(() => playLogo($(".header .logo-mark")), 500);
      }, 250);
      return;
    }
    requestAnimationFrame(tick);
  })();

  /* =========================================================
     CURSOR + MAGNETIC
     ========================================================= */
  const cursor = $("#cursor"), dot = $("#cursorDot"), cLabel = $("#cursorLabel");
  // switched on/off in js/config.js (customCursor)
  if (finePointer && (window.ORBITRA_CONFIG || {}).customCursor) {
    body.classList.add("has-cursor");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px, ${y}px)`; });
    (function loop() {
      cx = lerp(cx, x, 0.18); cy = lerp(cy, y, 0.18);
      cursor.style.transform = `translate(${cx}px, ${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]");
      const hov = e.target.closest("a, button, summary, label, input, textarea, [role=button]");
      if (lab) { cursor.classList.add("is-label"); cursor.classList.remove("is-hover"); cLabel.textContent = t(lab.dataset.cursor); }
      else if (hov) { cursor.classList.add("is-hover"); cursor.classList.remove("is-label"); }
      else cursor.classList.remove("is-hover", "is-label");
    });
  }
  function bindMagnetic(root = document) {
    if (!finePointer) return;
    $$(".magnetic", root).forEach((el) => {
      if (el._mag) return;
      el._mag = true;
      const strength = el.classList.contains("big-orb") ? 0.35 : 0.25;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* =========================================================
     MENU
     ========================================================= */
  const menuToggle = $("#menuToggle"), menu = $("#menu");
  const setMenu = (open) => {
    body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-hidden", !open);
  };
  menuToggle.addEventListener("click", () => setMenu(!body.classList.contains("menu-open")));
  $$(".menu__links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* =========================================================
     WORLDS
     ========================================================= */
  const worlds = $("#worlds");
  const titles = $$("#worldTitles h2");
  const worldNum = $("#worldNum"), worldTags = $("#worldTags");
  const navBtns = $$("#worldNav button");
  let curWorld = 0;
  function setWorld(i) {
    if (i === curWorld) return;
    titles.forEach((el, k) => { el.classList.toggle("is-out", k === curWorld); el.classList.toggle("is-active", k === i); });
    setTimeout(() => titles.forEach((el, k) => k !== i && el.classList.remove("is-out")), 700);
    worldNum.textContent = pad(i + 1);
    worldTags.style.opacity = 0;
    setTimeout(() => { worldTags.textContent = t("worlds.tags")[i]; worldTags.style.opacity = 1; }, 250);
    navBtns.forEach((b, k) => b.classList.toggle("is-active", k === i));
    curWorld = i;
    U && U.pulse(0.12);
  }
  navBtns.forEach((b) => b.addEventListener("click", () => {
    const scrollable = worlds.offsetHeight - innerHeight;
    window.scrollTo({ top: worlds.offsetTop + scrollable * ((+b.dataset.world + 0.5) / 5), behavior: "smooth" });
  }));
  ["#hero", "#worlds"].forEach((s) => $(s).addEventListener("click", (e) => { if (!e.target.closest("a, button")) U && U.pulse(0.45); }));

  /* =========================================================
     SCROLL LOOP
     ========================================================= */
  const header = $("#header"), progressBar = $("#scrollProgress");
  const steps = $("#steps"), stepsFill = $("#stepsFill"), stepEls = $$(".step", steps);
  let lastY = 0, ticking = false;
  function onScroll() {
    const y = scrollY, vh = innerHeight;
    progressBar.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`;
    header.classList.toggle("is-scrolled", y > 40);
    if (!body.classList.contains("menu-open")) header.classList.toggle("is-hidden", y > lastY && y > 700);
    lastY = y;

    if (U) {
      const small = U.isSmall, wTop = worlds.offsetTop, scrollable = worlds.offsetHeight - vh, wEnd = wTop + scrollable;
      U.setScroll(y);
      if (y < wTop) {
        const p = clamp(y / wTop);
        U.setMorph(p);
        U.setCenter(small ? 0.5 : lerp(0.66, 0.62, p), small ? lerp(0.34, 0.36, p) : lerp(0.42, 0.46, p));
        U.setScale(lerp(1, 1.06, p));
        setWorld(0);
      } else {
        const idx = Math.min(4, Math.floor(clamp((y - wTop) / scrollable) * 5));
        U.setMorph(1 + idx);
        setWorld(idx);
        U.setCenter(small ? 0.5 : 0.62, (small ? 0.36 : 0.46) - clamp((y - wEnd) / vh) * 0.8);
        U.setScale(1.06);
      }
      U.setVisible(y < wEnd + vh * 0.9 && !body.classList.contains("case-open"));
    }

    const r = st.getBoundingClientRect();
    const lit = Math.round(clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35)) * words.length);
    words.forEach((w, i) => w.classList.toggle("is-lit", i < lit));

    const sr = steps.getBoundingClientRect();
    const pp = clamp((vh * 0.7 - sr.top) / (sr.height * 0.9));
    const wide = innerWidth > 820;
    stepsFill.style.width = wide ? pp * 100 + "%" : "";
    stepsFill.style.height = wide ? "" : pp * 100 + "%";
    stepEls.forEach((s, i) => s.classList.toggle("is-lit", pp >= i / stepEls.length + (wide ? 0 : 0.02)));
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);

  /* =========================================================
     REVEAL + COUNTERS
     ========================================================= */
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  $$(".reveal").forEach((el) => io.observe(el));

  const cio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, s0 = performance.now();
    (function step(now) {
      const k = clamp((now - s0) / 1800);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 4)));
      if (k < 1) requestAnimationFrame(step);
    })(s0);
    cio.unobserve(el);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => cio.observe(el));

  /* =========================================================
     SERVICES
     ========================================================= */
  const ART = [
    "radial-gradient(80% 90% at 20% 20%, #7c3aed, transparent 60%), radial-gradient(70% 80% at 90% 90%, #22d3ee, transparent 60%), #0f0a1f",
    "radial-gradient(80% 90% at 80% 20%, #c8ff4d, transparent 60%), radial-gradient(70% 80% at 10% 90%, #14b8a6, transparent 60%), #06140b",
    "radial-gradient(80% 90% at 20% 80%, #f59e0b, transparent 60%), radial-gradient(70% 80% at 90% 10%, #ec4899, transparent 60%), #1a0c05",
    "radial-gradient(80% 90% at 50% 10%, #fb7185, transparent 60%), radial-gradient(70% 80% at 50% 100%, #8b5cf6, transparent 60%), #160a1a",
    "conic-gradient(from 90deg at 50% 50%, #38bdf8, #6366f1, #c8ff4d, #38bdf8)",
  ];
  const svcPrev = $("#svcPreview"), svcArt = $(".svc-preview__art", svcPrev), svcLabel = $(".svc-preview__label", svcPrev);
  let pvx = 0, pvy = 0, pcx = 0, pcy = 0;
  $$(".svc").forEach((svc) => {
    const head = $(".svc__head", svc);
    head.addEventListener("click", () => {
      const open = !svc.classList.contains("is-open");
      $$(".svc").forEach((s) => { s.classList.remove("is-open"); $(".svc__head", s).setAttribute("aria-expanded", false); });
      svc.classList.toggle("is-open", open);
      head.setAttribute("aria-expanded", open);
    });
    if (finePointer) {
      svc.addEventListener("pointerenter", () => {
        svcArt.style.background = ART[+svc.dataset.svc];
        svcLabel.innerHTML = $(".svc__title", svc).innerHTML;
        svcPrev.classList.add("is-visible");
      });
      svc.addEventListener("pointerleave", () => svcPrev.classList.remove("is-visible"));
    }
  });
  if (finePointer) {
    addEventListener("pointermove", (e) => { pvx = e.clientX + 40; pvy = e.clientY - 105; });
    (function pvLoop() {
      if (svcPrev.classList.contains("is-visible")) {
        pcx = lerp(pcx, pvx, 0.12); pcy = lerp(pcy, pvy, 0.12);
        svcPrev.style.left = pcx + "px"; svcPrev.style.top = pcy + "px";
      } else { pcx = pvx; pcy = pvy; }
      requestAnimationFrame(pvLoop);
    })();
  }

  /* =========================================================
     WORK — filters, grid, tilt
     ========================================================= */
  const CATS = ["all", "web", "brand", "seo", "ads"];
  const INITIAL = 6;
  const workGrid = $("#workGrid"), workFilters = $("#workFilters"), workMore = $("#workMore");
  let filter = { type: "cat", value: "all" }, expanded = false;

  const filteredProjects = () => PROJECTS.filter((p) =>
    filter.type === "ind" ? p.industry === filter.value : filter.value === "all" || p.cats.includes(filter.value));

  function renderFilters() {
    let html = CATS.map((c) => {
      const active = filter.type === "cat" && filter.value === c;
      const sup = c === "all" ? ` <sup>${pad(PROJECTS.length)}</sup>` : "";
      return `<button class="${active ? "is-active" : ""}" data-filter="${c}">${t("filter." + c)}${sup}</button>`;
    }).join("");
    if (filter.type === "ind") {
      html += `<button class="is-active is-chip" data-filter="all" aria-label="${esc(t("filter.clear"))}">${esc(L(industry(filter.value)))} <b>×</b></button>`;
    }
    workFilters.innerHTML = html;
  }
  workFilters.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    filter = { type: "cat", value: b.dataset.filter };
    expanded = false;
    renderFilters(); renderWork(true);
  });

  // row layout: wide/narrow alternating so the grid feels editorial
  const ROWS = [[7, 5], [6, 6], [5, 7], [6, 6]];
  function renderWork(animate) {
    const list = filteredProjects();
    const visible = expanded ? list : list.slice(0, INITIAL);
    workGrid.innerHTML = visible.map((p, i) => {
      const row = Math.floor(i / 2), lastSingle = i === visible.length - 1 && visible.length % 2 === 1;
      const pattern = ROWS[row % ROWS.length];
      const span = lastSingle ? 12 : pattern[i % 2];
      const tall = lastSingle || pattern[0] !== 6;
      const [a, b, c] = p.colors;
      return `<a href="#/work/${p.id}" class="project${tall ? " project--tall" : ""}${animate ? " is-entering" : ""}" style="grid-column: span ${span}; animation-delay:${(i % 6) * 0.06}s" data-cursor="cur.view">
        <div class="project__media" style="--a:${a};--b:${b};--c:${c}">
          <span class="project__mark" style="--len:${Math.max(5, p.mark.length)}">${esc(p.mark)}</span>
          <span class="project__year">${p.year}</span>
          <span class="project__ind">${esc(L(industry(p.industry)))}</span>
        </div>
        <div class="project__info"><h3>${esc(p.name)}</h3><p>${L(p.services).map(esc).join(" · ")}</p><span class="project__arrow">↗</span></div>
      </a>`;
    }).join("");
    const more = list.length > INITIAL;
    workMore.parentElement.style.display = more ? "" : "none";
    workMore.innerHTML = expanded ? `${t("work.less")} <span class="btn__arrow">↑</span>` : `${t("work.more")} <sup>${pad(list.length)}</sup> <span class="btn__arrow">↓</span>`;
    bindTilt();
  }
  workMore.addEventListener("click", () => {
    expanded = !expanded;
    renderWork(expanded);
    if (!expanded) $("#work").scrollIntoView({ behavior: "smooth" });
  });
  function bindTilt() {
    if (!finePointer) return;
    $$(".project", workGrid).forEach((p) => {
      const media = $(".project__media", p);
      p.addEventListener("pointermove", (e) => {
        const r = media.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        media.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg) scale(1.015)`;
        media.style.setProperty("--mx", x * 100 + "%");
        media.style.setProperty("--my", y * 100 + "%");
      });
      p.addEventListener("pointerleave", () => { media.style.transform = ""; });
    });
  }

  /* =========================================================
     INDUSTRIES (click = filter projects)
     ========================================================= */
  const indGrid = $("#indGrid");
  function renderIndustries() {
    indGrid.innerHTML = DATA.industries.filter((i) => i.grid).map((i) => {
      const n = PROJECTS.filter((p) => p.industry === i.key).length;
      return `<div class="ind" role="button" tabindex="0" data-ind="${i.key}" data-cursor="cur.filter">
        <span class="ind__icon">${i.icon}</span><h3>${esc(L(i))}</h3><p>${projectsLabel(n)}</p><span class="ind__cta">${t("ind.cta")}</span>
      </div>`;
    }).join("");
  }
  function pickIndustry(el) {
    filter = { type: "ind", value: el.dataset.ind };
    expanded = true;
    renderFilters(); renderWork(true);
    $("#work").scrollIntoView({ behavior: "smooth" });
  }
  indGrid.addEventListener("click", (e) => { const el = e.target.closest(".ind"); if (el) pickIndustry(el); });
  indGrid.addEventListener("keydown", (e) => { const el = e.target.closest(".ind"); if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pickIndustry(el); } });
  indGrid.addEventListener("pointermove", (e) => {
    $$(".ind", indGrid).forEach((c) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px");
      c.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });

  /* =========================================================
     REVIEWS (static grid — first one featured with its results)
     ========================================================= */
  function renderTestimonials() {
    $("#reviews").innerHTML = DATA.testimonials.map((r, i) => `
      <article class="review${i === 0 ? " review--featured" : ""}">
        <span class="review__mark" aria-hidden="true">“</span>
        <p class="review__quote">${esc(L(r.quote))}</p>
        ${i === 0 ? `<div class="review__metrics">${r.metrics.map((m) => `<div><strong>${esc(L(m.v))}</strong><span>${esc(L(m))}</span></div>`).join("")}</div>` : ""}
        <footer class="review__foot">
          <div class="tslide__author">
            <span class="avatar" style="--h:${r.hue}">${r.initials}</span>
            <div><b>${esc(r.name)}</b><small>${esc(L(r.role))}</small></div>
          </div>
          <a href="#/work/${r.project}" class="review__link">${t("trust.view")} <span class="btn__arrow">→</span></a>
        </footer>
      </article>`).join("");
  }

  /* =========================================================
     FAQ
     ========================================================= */
  const faqBtns = $$("#faqFilters button"), faqList = $("#faqList");
  let faqCat = "web";
  function renderFaq() {
    let n = 0;
    faqList.innerHTML = DATA.faq.filter((f) => f.cat === faqCat).map((f) =>
      `<details${n === 0 ? " open" : ""}><summary><span>${pad(++n)}</span>${esc(L(f.q))}<i></i></summary><p>${esc(L(f.a))}</p></details>`).join("");
    faqBtns.forEach((b) => b.classList.toggle("is-active", b.dataset.faq === faqCat));
  }
  faqBtns.forEach((b) => b.addEventListener("click", () => { faqCat = b.dataset.faq; renderFaq(); }));

  /* =========================================================
     PAGE OVERLAY — projects, services, blog, legal
     Routes: #/work/:id  #/services/:id  #/blog  #/blog/:slug  #/privacy  #/imprint
     History: every overlay entry we push carries { ov: depth }, so the × button can
     jump straight back to the page the visitor was on before opening the overlay.
     ========================================================= */
  const CONTENT = window.ORBITRA_CONTENT;
  const SERVICES = CONTENT.services;
  const caseEl = $("#case"), caseInner = $("#caseInner");
  let route = null, caseIdx = -1, closingAll = false;
  const RETURN = { work: "#work", service: "#services", blog: "#insights", post: "#insights", legal: "" };

  const isOpen = () => body.classList.contains("case-open");
  const sameRoute = (a, b) => !!(a && b && a.type === b.type && a.id === b.id);
  function parseRoute(hash) {
    let m;
    if ((m = hash.match(/^#\/work\/([\w-]+)$/))) return { type: "work", id: m[1] };
    if ((m = hash.match(/^#\/services\/([\w-]+)$/))) return { type: "service", id: m[1] };
    if (hash === "#/blog") return { type: "blog" };
    if ((m = hash.match(/^#\/blog\/([\w-]+)$/))) return { type: "post", id: m[1] };
    if (hash === "#/privacy" || hash === "#/imprint") return { type: "legal", id: hash.slice(2) };
    return null;
  }
  // Bosnian is formatted by hand: many browsers lack "bs" locale data and print "2026 M11 29".
  const BS_MONTHS = ["januar", "februar", "mart", "april", "maj", "juni", "juli", "august", "septembar", "oktobar", "novembar", "decembar"];
  const fmtDate = (iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    if (lang === "bs") return `${d}. ${BS_MONTHS[m - 1]} ${y}.`;
    return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(y, m - 1, d));
  };
  const sortedPosts = () => [...CONTENT.posts].sort((a, b) => b.date.localeCompare(a.date));

  /* ---------- shared building blocks ---------- */
  function pageBar({ back, count, prev, next, prevLabel, nextLabel }) {
    const backEl = back.href
      ? `<a class="case__back" href="${back.href}">← ${back.label}</a>`
      : `<button class="case__back" data-case-close>← ${back.label}</button>`;
    return `<div class="case__bar">${backEl}
      <span class="case__count">${count || ""}</span>
      <div class="case__nav">
        ${prev ? `<a class="round-btn" href="${prev}" data-replace aria-label="${esc(prevLabel)}">←</a>` : ""}
        ${next ? `<a class="round-btn" href="${next}" data-replace aria-label="${esc(nextLabel)}">→</a>` : ""}
        <button class="case__x" data-case-close aria-label="${esc(t("brief.close"))}">×</button>
      </div>
    </div>`;
  }
  const nextLink = (href, label, name, colors) =>
    `<a class="case__next" href="${href}" data-replace data-cursor="cur.next" style="--a:${colors[0]};--b:${colors[1]};--c:${colors[2]}">
      <span class="eyebrow">${label}</span><strong>${esc(name)}</strong><span class="case__next-art"></span>
    </a>`;
  const ctaBlock = (title) =>
    `<section class="container case__cta"><h3>${title}</h3>
      <button class="btn btn--primary magnetic" data-open-brief>${t("btn.brief")} <span class="btn__arrow">→</span></button>
    </section>`;
  const projectCard = (p) =>
    `<a href="#/work/${p.id}" class="project" data-cursor="cur.view">
      <div class="project__media" style="--a:${p.colors[0]};--b:${p.colors[1]};--c:${p.colors[2]}">
        <span class="project__mark" style="--len:${Math.max(5, p.mark.length)}">${esc(p.mark)}</span>
        <span class="project__year">${p.year}</span>
      </div>
      <div class="project__info"><h3>${esc(p.name)}</h3><p>${L(p.services).map(esc).join(" · ")}</p><span class="project__arrow">↗</span></div>
    </a>`;
  const postCard = (p) =>
    `<a href="#/blog/${p.slug}" class="post" data-cursor="cur.read">
      <div class="post__media" style="--a:${p.art.a};--b:${p.art.b}"><span>${esc(p.art.label)}</span></div>
      <div class="post__meta"><span class="tag">${t("tag." + p.tag)}</span><span>${fmtDate(p.date)} · ${p.minutes} min</span></div>
      <h3>${esc(L(p.title))}</h3>
    </a>`;
  function renderHomePosts() { $("#homePosts").innerHTML = sortedPosts().slice(0, 3).map(postCard).join(""); }

  /* ---------- project case study ---------- */
  function mockBrowser(p) {
    const nav = t("mock.nav").map((n) => `<span>${esc(n)}</span>`).join("");
    return `<div class="mock-browser">
      <div class="mock-browser__bar"><i></i><i></i><i></i><span class="mock-browser__url">🔒 ${esc(p.url)}</span></div>
      <div class="mock-site">
        <div class="mock-site__nav"><b>${esc(p.mark)}</b><nav>${nav}</nav></div>
        <div class="mock-site__hero">
          <div><span class="mock-line mock-line--lg"></span><span class="mock-line mock-line--md"></span><span class="mock-line mock-line--sm"></span><em>${t("mock.btn")} →</em></div>
          <div class="mock-site__orb"></div>
        </div>
        <div class="mock-site__cards"><span></span><span></span><span></span></div>
      </div>
    </div>`;
  }
  function mockPhone(p) {
    return `<div class="mock-phone"><div class="mock-phone__screen">
      <div class="mock-phone__notch"></div>
      <b>${esc(p.mark)}</b>
      <div class="mock-phone__card"></div>
      <span class="mock-line mock-line--md"></span><span class="mock-line mock-line--sm"></span>
      <div class="mock-phone__row"><span></span><span></span></div>
    </div></div>`;
  }
  function pageWork(id) {
    const i = PROJECTS.findIndex((p) => p.id === id);
    if (i < 0) return null;
    const p = PROJECTS[i], n = PROJECTS.length;
    const prev = PROJECTS[(i - 1 + n) % n], next = PROJECTS[(i + 1) % n];
    const [a, b, c] = p.colors;
    const palette = [a, b, c, "#f4f1fa", "#07060b"];
    const review = DATA.testimonials.find((r) => r.project === p.id);
    const html = `
      ${pageBar({ back: { label: t("case.back") }, count: `${pad(i + 1)} / ${pad(n)}`, prev: `#/work/${prev.id}`, next: `#/work/${next.id}`, prevLabel: t("case.prev"), nextLabel: t("case.nextAria") })}
      <header class="case__hero" style="--a:${a};--b:${b};--c:${c}">
        <div class="case__hero-art" id="caseArt"><span class="case__mark" style="--len:${Math.max(5, p.mark.length)}">${esc(p.mark)}</span></div>
        <div class="container case__hero-text">
          <p class="eyebrow">${esc(L(industry(p.industry)))} · ${p.year}</p>
          <h1>${esc(p.name)}</h1>
          <p class="case__tagline">${esc(L(p.tagline))}</p>
        </div>
      </header>
      <section class="container case__meta">
        <div><span>${t("case.client")}</span><b>${esc(p.name)}</b></div>
        <div><span>${t("case.year")}</span><b>${p.year}</b></div>
        <div><span>${t("case.services")}</span><b>${L(p.services).map(esc).join(", ")}</b></div>
        <div><span>${t("case.duration")}</span><b>${esc(L(p.duration))}</b></div>
      </section>
      <section class="container case__overview">
        <p class="eyebrow">${t("case.overview")}</p>
        <p class="case__lead">${esc(L(p.overview))}</p>
      </section>
      <section class="container case__results">
        <p class="eyebrow">${t("case.results")}</p>
        <div class="case__results-grid">${p.results.map((r) => `<div><strong>${esc(L(r.v))}</strong><span>${esc(L(r))}</span></div>`).join("")}</div>
      </section>
      <section class="container case__split">
        <div><h3><i>01</i>${t("case.challenge")}</h3><p>${esc(L(p.challenge))}</p></div>
        <div><h3><i>02</i>${t("case.solution")}</h3><p>${esc(L(p.solution))}</p></div>
      </section>
      <section class="container case__gallery" style="--a:${a};--b:${b};--c:${c}">
        <p class="eyebrow">${t("case.gallery")}</p>
        ${mockBrowser(p)}
        <div class="case__gallery-row">
          ${mockPhone(p)}
          <div class="case__palette">
            <p class="eyebrow">${t("case.palette")}</p>
            <div class="swatches">${palette.map((col) => `<div class="swatch" style="--s:${col}"><span>${col.toUpperCase()}</span></div>`).join("")}</div>
            <div class="type-specimen"><b>Aa</b><span>Syne · Inter</span></div>
          </div>
        </div>
      </section>
      ${review ? `<section class="container case__quote">
        <p>“${esc(L(review.quote))}”</p>
        <div class="tslide__author"><span class="avatar" style="--h:${review.hue}">${review.initials}</span><div><b>${esc(review.name)}</b><small>${esc(L(review.role))}</small></div></div>
      </section>` : ""}
      ${ctaBlock(t("case.cta"))}
      ${nextLink(`#/work/${next.id}`, `${t("case.next")} — ${pad(((i + 1) % n) + 1)}`, next.name, next.colors)}`;
    return { html, title: `${p.name} — Može` };
  }

  /* ---------- service page ---------- */
  function pageService(id) {
    const i = SERVICES.findIndex((s) => s.id === id);
    if (i < 0) return null;
    const s = SERVICES[i], n = SERVICES.length;
    const prev = SERVICES[(i - 1 + n) % n], next = SERVICES[(i + 1) % n];
    const [a, b, c] = s.colors, short = L(s.short);
    const related = PROJECTS.filter((p) => (s.cat ? p.cats.includes(s.cat) : p.cats.length >= 3)).slice(0, 3);
    const faqs = s.faq ? DATA.faq.filter((f) => f.cat === s.faq) : [];
    const html = `
      ${pageBar({ back: { label: t("svcp.back") }, count: `${pad(i + 1)} / ${pad(n)}`, prev: `#/services/${prev.id}`, next: `#/services/${next.id}`, prevLabel: t("svcp.prev"), nextLabel: t("svcp.next") })}
      <header class="case__hero case__hero--short" style="--a:${a};--b:${b};--c:${c}">
        <div class="case__hero-art" id="caseArt"><span class="case__mark" style="--len:${Math.max(5, short.length)}">${esc(short)}</span></div>
        <div class="container case__hero-text">
          <p class="eyebrow">${t("svcp.eyebrow")} ${pad(i + 1)} / ${pad(n)}</p>
          <h1>${esc(L(s.title))}</h1>
          <p class="case__tagline">${esc(L(s.tagline))}</p>
          <div class="case__hero-ctas"><button class="btn btn--primary magnetic" data-open-brief>${t("svcp.estimate")} <span class="btn__arrow">→</span></button></div>
        </div>
      </header>
      <section class="container case__overview"><p class="case__lead">${esc(L(s.intro))}</p></section>
      <section class="container svc-inc">
        <p class="eyebrow">${t("svcp.included")}</p>
        <div class="svc-inc__grid">${s.included.map((x, k) => `<article><span>${pad(k + 1)}</span><h3>${esc(L(x.t))}</h3><p>${esc(L(x.d))}</p></article>`).join("")}</div>
      </section>
      <section class="container svc-deal">
        <div>
          <h3 class="svc-deal__title">${t("svcp.deliver")}</h3>
          <ul class="checklist">${L(s.deliverables).map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
        </div>
        <aside class="svc-deal__card">
          <div><span>${t("svcp.timeline")}</span><b>${esc(L(s.timeline))}</b></div>
          <div><span>${t("svcp.from")}</span><b class="svc-deal__price">${esc(L(s.from))}</b></div>
          <p>${t("svcp.note")}</p>
          <button class="btn btn--primary magnetic" data-open-brief>${t("svcp.estimate")} <span class="btn__arrow">→</span></button>
        </aside>
      </section>
      ${related.length ? `<section class="container case__related">
        <p class="eyebrow">${t("svcp.projects")}</p>
        <div class="work-grid work-grid--3">${related.map(projectCard).join("")}</div>
      </section>` : ""}
      ${faqs.length ? `<section class="container case__faq">
        <p class="eyebrow">${t("svcp.faq")}</p>
        <div class="faq__list">${faqs.map((f, k) => `<details${k === 0 ? " open" : ""}><summary><span>${pad(k + 1)}</span>${esc(L(f.q))}<i></i></summary><p>${esc(L(f.a))}</p></details>`).join("")}</div>
      </section>` : ""}
      ${ctaBlock(t("svcp.cta"))}
      ${nextLink(`#/services/${next.id}`, `${t("svcp.next")} — ${pad(((i + 1) % n) + 1)}`, L(next.title), next.colors)}`;
    return { html, title: `${L(s.title)} — Može` };
  }

  /* ---------- blog ---------- */
  function pageBlog() {
    const html = `
      ${pageBar({ back: { label: t("page.home") } })}
      <section class="container page-head">
        <p class="eyebrow">${t("blog.eyebrow")}</p>
        <h1 class="page-head__title">${t("blog.title")}</h1>
        <p class="page-head__aside">${t("blog.aside")}</p>
      </section>
      <section class="container page-body"><div class="posts">${sortedPosts().map(postCard).join("")}</div></section>
      ${ctaBlock(t("blog.cta"))}`;
    return { html, title: "Blog — Može" };
  }
  function block(b) {
    if (b.h2) return `<h2>${esc(b.h2)}</h2>`;
    if (b.ul) return `<ul>${b.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (b.tip) return `<aside class="article__tip"><b>✦</b><p>${esc(b.tip)}</p></aside>`;
    if (b.quote) return `<blockquote>“${esc(b.quote)}”</blockquote>`;
    return `<p>${esc(b.p || "")}</p>`;
  }
  function pagePost(slug) {
    const list = sortedPosts(), n = list.length, i = list.findIndex((p) => p.slug === slug);
    if (i < 0) return null;
    const p = list[i], prev = list[(i - 1 + n) % n], next = list[(i + 1) % n];
    const html = `
      ${pageBar({ back: { label: t("blog.all"), href: "#/blog" }, count: `${pad(i + 1)} / ${pad(n)}`, prev: `#/blog/${prev.slug}`, next: `#/blog/${next.slug}`, prevLabel: t("blog.next"), nextLabel: t("blog.next") })}
      <article class="article">
        <header class="container article__head">
          <div class="post__meta"><span class="tag">${t("tag." + p.tag)}</span><span>${fmtDate(p.date)} · ${p.minutes} ${t("blog.min")}</span></div>
          <h1>${esc(L(p.title))}</h1>
          <p class="article__lead">${esc(L(p.excerpt))}</p>
        </header>
        <div class="container"><div class="article__cover" style="--a:${p.art.a};--b:${p.art.b}"><span>${esc(p.art.label)}</span></div></div>
        <div class="container"><div class="article__body">
          ${L(p.body).map(block).join("")}
          <div class="article__share"><button class="btn btn--ghost btn--sm" data-copy-link>${t("blog.copy")}</button></div>
        </div></div>
      </article>
      ${ctaBlock(t("blog.cta"))}
      ${nextLink(`#/blog/${next.slug}`, t("blog.next"), L(next.title), [next.art.a, next.art.b, "#0d0b14"])}`;
    return { html, title: `${L(p.title)} — Može` };
  }

  /* ---------- legal ---------- */
  function pageLegal(id) {
    const doc = CONTENT.legal[id];
    if (!doc) return null;
    const other = id === "privacy" ? "imprint" : "privacy";
    const html = `
      ${pageBar({ back: { label: t("page.home") } })}
      <section class="container legal">
        <p class="eyebrow">${t("menu.legal")}</p>
        <h1 class="page-head__title">${t("legal." + id)}</h1>
        <p class="legal__updated">${t("legal.updated")}: ${fmtDate(doc.updated)}</p>
        ${doc.notice ? `<aside class="article__tip legal__notice"><b>!</b><p>${esc(L(doc.notice))}</p></aside>` : ""}
        ${doc.sections.map((s, k) => `<section>
          <h2><i>${pad(k + 1)}</i>${esc(L(s.h))}</h2>
          ${s.p ? `<p>${esc(L(s.p))}</p>` : ""}
          ${s.ul ? `<ul>${L(s.ul).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          ${s.lines ? `<p class="legal__lines">${L(s.lines).map(esc).join("<br />")}</p>` : ""}
        </section>`).join("")}
        <p class="legal__switch"><a href="#/${other}" data-replace>${t("legal." + other)} →</a></p>
      </section>`;
    return { html, title: `${t("legal." + id)} — Može` };
  }

  /* ---------- open / close / navigate ---------- */
  function buildPage(r) {
    if (r.type === "work") return pageWork(r.id);
    if (r.type === "service") return pageService(r.id);
    if (r.type === "blog") return pageBlog();
    if (r.type === "post") return pagePost(r.id);
    if (r.type === "legal") return pageLegal(r.id);
    return null;
  }
  function mountPage(page) {
    caseInner.innerHTML = page.html;
    document.title = page.title;
    $$("[data-open-brief]", caseInner).forEach((b) => b.addEventListener("click", openBrief));
    bindMagnetic(caseInner);
  }
  function openRoute(r) {
    if (isOpen() && sameRoute(r, route)) return true;
    const page = buildPage(r);
    if (!page) return false;
    const switching = isOpen();
    route = r;
    caseIdx = r.type === "work" ? PROJECTS.findIndex((p) => p.id === r.id) : -1;
    mountPage(page);
    caseEl.scrollTop = 0;
    closeBrief();
    if (!switching) {
      caseEl.classList.add("is-open");
      caseEl.setAttribute("aria-hidden", false);
      body.classList.add("case-open");
      setMenu(false);
      U && U.setVisible(false);
    } else {
      caseInner.classList.remove("is-swap"); void caseInner.offsetWidth; caseInner.classList.add("is-swap");
    }
    return true;
  }
  function closePage() {
    if (!isOpen()) return;
    caseEl.classList.remove("is-open");
    caseEl.setAttribute("aria-hidden", true);
    body.classList.remove("case-open");
    route = null; caseIdx = -1;
    document.title = t("meta.title");
    onScroll();
  }
  // Close everything and land on the matching homepage section (used when the visitor
  // arrived directly on an overlay URL, so there is no earlier page in history).
  function finishClose() {
    const r = route;
    history.replaceState(null, "", location.pathname + location.search + (r && RETURN[r.type] ? RETURN[r.type] : ""));
    closePage();
    if (r && RETURN[r.type]) { const el = $(RETURN[r.type]); el && el.scrollIntoView(); }
  }
  function requestClose() {
    const depth = (history.state && history.state.ov) || 0;
    if (depth > 0) { closingAll = true; history.go(-depth); }
    else finishClose();
  }
  function routeNow() {
    const r = parseRoute(location.hash);
    if (!r) { closePage(); return; }
    if (!openRoute(r)) { history.replaceState(null, "", location.pathname + location.search); closePage(); }
  }
  function go(href, replace) {
    const depth = (history.state && history.state.ov) || 0;
    const url = location.pathname + location.search + href;
    if (replace && isOpen()) history.replaceState({ ov: Math.max(depth, 0) }, "", url);
    else history.pushState({ ov: depth + 1 }, "", url);
    routeNow();
  }

  // every "#/..." link on the site goes through the router
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(a.getAttribute("href"), a.hasAttribute("data-replace"));
  });
  caseEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-case-close]")) { e.preventDefault(); requestClose(); return; }
    const copy = e.target.closest("[data-copy-link]");
    if (copy) {
      const done = () => { copy.textContent = t("blog.copied"); setTimeout(() => (copy.textContent = t("blog.copy")), 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, () => {});
    }
  });
  caseEl.addEventListener("scroll", () => {
    const art = $("#caseArt", caseEl);
    if (art) art.style.transform = `translateY(${caseEl.scrollTop * 0.35}px) scale(${1 + caseEl.scrollTop * 0.0003})`;
  }, { passive: true });

  // Back/Forward (popstate) and manually edited URLs (hashchange)
  const onNav = () => {
    syncUrlLang();
    if (!ready) return;
    if (closingAll) {
      closingAll = false;
      if (parseRoute(location.hash)) { finishClose(); return; }
    }
    routeNow();
  };
  addEventListener("hashchange", onNav);
  addEventListener("popstate", onNav);

  /* ---------- social links (from js/config.js) ---------- */
  const SOCIAL = { instagram: ["IG", "Instagram"], linkedin: ["IN", "LinkedIn"], facebook: ["FB", "Facebook"], behance: ["BE", "Behance"] };
  function renderSocials() {
    const links = Object.entries((window.ORBITRA_CONFIG || {}).social || {}).filter(([, u]) => /^https?:\/\//.test(u || ""));
    const html = links.map(([k, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="${(SOCIAL[k] || [k, k])[1]}">${(SOCIAL[k] || [k.slice(0, 2).toUpperCase()])[0]}</a>`).join("");
    $$("[data-socials]").forEach((el) => (el.innerHTML = html));
    $$("[data-social-block]").forEach((el) => (el.hidden = !links.length));
  }

  /* =========================================================
     EMAIL SENDING (Web3Forms — key lives in js/config.js)
     ========================================================= */
  const CFG = window.ORBITRA_CONFIG || {};
  const EN = (key) => DICT[key][0].replace(/&lt;/g, "<").replace(/&amp;/g, "&"); // owner-facing text stays English
  async function sendEmail(fields) {
    if (!CFG.web3formsKey) return { ok: false, reason: "nokey" };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: CFG.web3formsKey, from_name: "Može website", ...fields }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) return { ok: true };
      return { ok: false, reason: "error", detail: data.message || `HTTP ${res.status}` };
    } catch (err) {
      return { ok: false, reason: "error", detail: err.name === "AbortError" ? "timeout" : err.message };
    } finally {
      clearTimeout(timer);
    }
  }

  /* =========================================================
     BRIEF MODAL
     ========================================================= */
  const modal = $("#brief"), form = $("#briefForm");
  const bsteps = $$(".bstep", modal), bar = $("#briefBar"), stepLbl = $("#briefStep");
  const back = $("#briefBack"), next = $("#briefNext"), actions = $("#briefActions");
  let bIdx = 0;
  function showStep(i) {
    bIdx = i;
    bsteps.forEach((s, k) => s.classList.toggle("is-active", k === i));
    bar.style.width = `${Math.min(100, ((i + 1) / 3) * 100)}%`;
    stepLbl.textContent = Math.min(i + 1, 3);
    back.style.visibility = i === 0 ? "hidden" : "visible";
    next.textContent = i === 2 ? t("brief.send") : t("brief.next");
    actions.classList.toggle("is-hidden", i === 3);
  }
  /* --- brief: collect values, status line, mailto fallback --- */
  const briefStatus = $("#briefStatus");
  let briefState = null; // null | "error" | "nokey"
  function briefValues() {
    const fd = new FormData(form);
    const budget = fd.get("budget");
    return {
      name: (fd.get("name") || "").trim(),
      email: (fd.get("email") || "").trim(),
      services: fd.getAll("need").join(", ") || "—",
      budget: budget ? t("budget." + budget).replace(/&lt;/g, "<") : "—",
      message: (fd.get("msg") || "").trim() || "—",
    };
  }
  function mailtoHref() {
    const v = briefValues();
    const bodyTxt = `Name: ${v.name}\nEmail: ${v.email}\nServices: ${v.services}\nBudget: ${v.budget}\n\n${v.message}`;
    return `mailto:${CFG.contactEmail || ""}?subject=${encodeURIComponent(`${EN("form.subject.brief")} — ${v.name}`)}&body=${encodeURIComponent(bodyTxt)}`;
  }
  function renderBriefStatus() {
    briefStatus.className = "form-status" + (briefState ? " is-" + briefState : "");
    briefStatus.innerHTML = briefState
      ? `${t(briefState === "nokey" ? "form.nokey" : "form.error")} <a href="${esc(mailtoHref())}">${t("form.mailto")}</a>.`
      : "";
  }
  function setBriefState(s) { briefState = s; renderBriefStatus(); }

  function openBrief() {
    form.reset(); setBriefState(null); showStep(0);
    modal.classList.add("is-open"); modal.setAttribute("aria-hidden", false);
    body.classList.add("modal-open");
    setMenu(false);
  }
  function closeBrief() {
    modal.classList.remove("is-open"); modal.setAttribute("aria-hidden", true);
    body.classList.remove("modal-open");
  }
  $$("[data-open-brief]").forEach((b) => b.addEventListener("click", openBrief));
  $$("[data-close-brief]").forEach((b) => b.addEventListener("click", closeBrief));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (modal.classList.contains("is-open")) closeBrief();
    else if (body.classList.contains("case-open")) requestClose();
    else setMenu(false);
  });
  back.addEventListener("click", () => { setBriefState(null); showStep(Math.max(0, bIdx - 1)); });
  next.addEventListener("click", async () => {
    if (next.disabled) return;
    if (bIdx !== 2) { showStep(bIdx + 1); return; }

    let ok = true;
    $$(".fields [required]", form).forEach((f) => {
      const valid = f.checkValidity() && f.value.trim();
      f.classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) return;
    if (form.elements.botcheck.checked) { showStep(3); return; } // bot filled the hidden field: fake success

    const v = briefValues();
    setBriefState(null);
    next.disabled = back.disabled = true;
    next.classList.add("is-loading");
    next.textContent = t("form.sending");
    const r = await sendEmail({
      subject: `${EN("form.subject.brief")} — ${v.name}`,
      name: v.name,
      email: v.email, // Web3Forms uses this as the reply-to address
      services: v.services,
      budget: v.budget,
      message: v.message,
      language: lang === "bs" ? "Bosnian" : "English",
      page: location.origin + location.pathname,
      botcheck: false,
    });
    next.disabled = back.disabled = false;
    next.classList.remove("is-loading");
    if (r.ok) { showStep(3); return; }
    if (r.detail) console.warn("[brief form]", r.detail);
    next.textContent = t("brief.send");
    setBriefState(r.reason);
  });
  $$(".fields input", form).forEach((f) => f.addEventListener("input", () => f.classList.remove("is-invalid")));
  form.addEventListener("input", () => { if (briefState) renderBriefStatus(); }); // keep mailto link up to date

  /* =========================================================
     NEWSLETTER + CLOCKS
     ========================================================= */
  const nlForm = $("#newsletter"), nlMsg = $("#nlMsg"), nlBtn = $("#nlBtn");
  let nlState = null; // null | "sending" | "ok" | "error" | "nokey"
  const NL_TEXT = { sending: "form.sending", ok: "foot.nl.ok", error: "nl.error", nokey: "nl.nokey" };
  function renderNl() {
    nlMsg.className = "newsletter__msg" + (nlState ? " is-" + nlState : "");
    nlMsg.textContent = nlState ? t(NL_TEXT[nlState]) : "";
  }
  nlForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (nlState === "sending") return;
    const email = nlForm.elements.email.value.trim();
    if (nlForm.elements.botcheck.checked) { nlState = "ok"; renderNl(); nlForm.reset(); return; }
    nlState = "sending"; renderNl();
    nlBtn.disabled = true; nlBtn.classList.add("is-loading");
    const r = await sendEmail({
      subject: `${EN("form.subject.nl")} — ${email}`,
      email,
      message: `${email} subscribed to the Može blog newsletter.`,
      language: lang === "bs" ? "Bosnian" : "English",
      botcheck: false,
    });
    nlBtn.disabled = false; nlBtn.classList.remove("is-loading");
    if (r.detail) console.warn("[newsletter]", r.detail);
    nlState = r.ok ? "ok" : r.reason;
    renderNl();
    if (r.ok) nlForm.reset();
  });
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Sarajevo" });
  const tickClock = () => { const s = fmt.format(new Date()) + " CET"; [$("#heroClock"), $("#footClock")].forEach((c) => c && (c.textContent = s)); };
  tickClock(); setInterval(tickClock, 15000);

  /* =========================================================
     APPLY LANGUAGE
     ========================================================= */
  const langToggle = $("#langToggle");
  function applyLang() {
    document.documentElement.lang = lang;
    $('meta[name="description"]').setAttribute("content", t("meta.desc"));

    $$("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    $$("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    $$("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    $$("[data-i18n-list]").forEach((el) => { el.innerHTML = t(el.dataset.i18nList).map((x) => `<li>${esc(x)}</li>`).join(""); });
    $$(".split").forEach(splitChars);

    worldTags.textContent = t("worlds.tags")[curWorld];
    renderStatement(); renderCapabilities();
    renderFilters(); renderWork(false);
    renderIndustries(); renderTestimonials(); renderFaq();
    renderNl();
    if (!next.disabled) showStep(bIdx);
    renderBriefStatus();
    renderHomePosts(); renderSocials();
    if (route) { const s = caseEl.scrollTop; mountPage(buildPage(route)); caseEl.scrollTop = s; }
    else document.title = t("meta.title");

    langToggle.dataset.active = lang;
    $$("span[data-lang]", langToggle).forEach((s) => s.classList.toggle("is-active", s.dataset.lang === lang));
    onScroll();
  }
  // keep ?lang= in the address bar equal to the language on screen (also after Back/Forward)
  function syncUrlLang() {
    const url = new URL(location.href);
    if (url.searchParams.get("lang") === lang) return;
    url.searchParams.set("lang", lang);
    history.replaceState(history.state, "", url);
  }
  function setLang(l) {
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem("orbitra-lang", l); } catch (e) {}
    syncUrlLang();
    body.classList.add("lang-swap");
    setTimeout(() => { applyLang(); requestAnimationFrame(() => body.classList.remove("lang-swap")); }, 220);
  }
  langToggle.addEventListener("click", () => setLang(lang === "en" ? "bs" : "en"));

  applyLang();
  bindMagnetic();
})();
