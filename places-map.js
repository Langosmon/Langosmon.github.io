// ============================================================================
// places-map.js
// Builds the SVG world map on places.html, drops pins from data.js, opens a
// modal popup on click with grouped entries + a lazy materials expander.
// Also renders a "next stop" callout above the map and the full list of
// stops below it (readable on phones; a keyboard path to every pin).
//
// The base map is built once; language changes only rebuild the text parts.
// Zoom is viewBox-based: buttons, pinch (touch), Ctrl/⌘ + wheel or trackpad
// pinch (desktop), drag to pan. Pins are sized in SCREEN pixels so they stay
// tappable at any zoom and on any screen width.
// Deep links: places.html#<entry id> (e.g. #agu26) opens that entry.
// ============================================================================

(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const W = 1000, H = 500;                     // projected world size (world-geometry.js)
  const state = {
    built: false,
    lang: "en",
    svg: null, stage: null, popup: null, popupCard: null, listSlot: null, nextSlot: null, hint: null,
    view: { x: 0, y: 0, w: W, h: H },          // current viewBox
    aspect: 0.5,                               // stage height / width (CSS aspect-ratio)
    pinEls: [],                                // { dot, halo, hit, remote, next }
    lastFocus: null,
  };

  const tt = (v, lang) => (typeof v === "string" ? v : v && (v[lang] || v.en)) || "";
  const app = () => window.SITE_APP;
  const mk = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const entryId = (place, e) => e.id || `${slug(place.city)}-${e.date || ""}`;
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const isUpcoming = (e) => !!e.until && today() <= new Date(e.until + "T23:59:59");
  const fmtDate = (iso, lang, opts) => new Date(iso).toLocaleDateString(lang === "es" ? "es" : "en",
    { month: "short", year: "numeric", timeZone: "UTC", ...(opts || {}) }).toUpperCase();
  const isNarrow = () => window.matchMedia("(max-width: 640px)").matches;
  const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

  // ---- zoom / pan --------------------------------------------------------
  const MIN_W = 70;                            // max zoom ≈ 14×
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  const applyView = () => {
    const v = state.view;
    v.w = clamp(v.w, MIN_W, W);
    v.h = v.w * state.aspect;
    v.x = clamp(v.x, 0, W - v.w);
    // taller-than-the-world views (phones at full zoom-out) sit centred
    v.y = v.h >= H ? (H - v.h) / 2 : clamp(v.y, 0, H - v.h);
    state.svg.setAttribute("viewBox", `${v.x} ${v.y} ${v.w} ${v.h}`);

    // map units per CSS pixel → pins keep a constant on-screen size
    const px = state.svg.clientWidth || state.stage.clientWidth || 1000;
    const upp = v.w / px;
    const r = isTouch() ? 6.5 : 5.5;
    state.pinEls.forEach(({ dot, halo, hit, remote, next }) => {
      dot.setAttribute("r", (next ? r + 1.5 : r) * upp);
      halo.setAttribute("r", (next ? r + 2 : r) * upp);
      hit.setAttribute("r", 16 * upp);
      dot.style.strokeWidth = ((remote ? 1.8 : 1.5) * upp) + "px";
    });
    const panable = v.w < W || v.h < H;
    state.svg.style.cursor = panable ? "grab" : "default";
  };

  // zoom by `factor` keeping the screen point (cx, cy) fixed (defaults to centre)
  const zoomAt = (factor, cx, cy) => {
    const v = state.view, rect = state.svg.getBoundingClientRect();
    const fx = cx == null ? 0.5 : (cx - rect.left) / rect.width;
    const fy = cy == null ? 0.5 : (cy - rect.top) / rect.height;
    const sx = v.x + fx * v.w, sy = v.y + fy * v.h;
    const nw = clamp(v.w / factor, MIN_W, W);
    v.w = nw; v.h = nw * state.aspect;
    v.x = sx - fx * v.w; v.y = sy - fy * v.h;
    applyView();
  };

  // A view that frames every pin (phones open on this instead of the whole world)
  const pinsView = () => {
    const P = window.WORLD_PROJECT;
    const pts = (window.SITE_DATA.places || []).map(p => P.fromLatLon(p.lat, p.lon));
    if (!pts.length) return { x: 0, y: 0, w: W, h: W * state.aspect };
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const pad = 40;
    const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad + 40;   // extra room on the right for the zoom buttons
    const y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
    const w = clamp(Math.max(x1 - x0, (y1 - y0) / state.aspect), MIN_W, W);
    return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - (w * state.aspect) / 2, w, h: w * state.aspect };
  };
  const homeView = () => (isNarrow() ? pinsView() : { x: 0, y: 0, w: W, h: W * state.aspect });
  const resetView = () => { state.view = homeView(); applyView(); };

  const wireGestures = () => {
    const svg = state.svg;
    const pts = new Map();                    // active pointers
    let mode = null, moved = false;
    let sx = 0, sy = 0, ox = 0, oy = 0;       // pan start
    let d0 = 0, w0 = 0, mid0 = null;          // pinch start
    const upp = () => state.view.w / svg.getBoundingClientRect().width;
    const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const mid = () => { const [a, b] = [...pts.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
    const startPan = (p) => { mode = "pan"; sx = p.x; sy = p.y; ox = state.view.x; oy = state.view.y; };

    svg.addEventListener("pointerdown", (e) => {
      // Never capture on a pin: capture would retarget the click to the svg
      if (e.target.closest(".pin, .pin-hit")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { svg.setPointerCapture(e.pointerId); } catch {}
      moved = false;
      if (pts.size === 2) {
        mode = "pinch"; d0 = dist() || 1; w0 = state.view.w; mid0 = mid();
      } else if (pts.size === 1) {
        startPan(pts.get(e.pointerId));
        if (state.view.w < W || state.view.h < H) svg.style.cursor = "grabbing";
      }
    });
    svg.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (mode === "pinch" && pts.size === 2) {
        const m = mid();
        const target = clamp(w0 * d0 / (dist() || 1), MIN_W, W);
        zoomAt(state.view.w / target, mid0.x, mid0.y);
        // pan with the fingers' midpoint
        const k = upp();
        state.view.x -= (m.x - mid0.x) * k; state.view.y -= (m.y - mid0.y) * k;
        mid0 = m; applyView(); moved = true;
      } else if (mode === "pan") {
        const p = pts.get(e.pointerId), k = upp();
        const dx = (p.x - sx) * k, dy = (p.y - sy) * k;
        if (Math.abs(p.x - sx) + Math.abs(p.y - sy) > 3) moved = true;
        state.view.x = ox - dx; state.view.y = oy - dy;
        applyView();
      }
    });
    const end = (e) => {
      pts.delete(e.pointerId);
      if (pts.size === 1) startPan([...pts.values()][0]);   // pinch → one finger keeps panning
      else if (!pts.size) mode = null;
      applyView();
    };
    svg.addEventListener("pointerup", end);
    svg.addEventListener("pointercancel", end);
    // swallow the click after a real drag/pinch so pins don't fire
    svg.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); moved = false; } }, true);
    svg.addEventListener("dblclick", (e) => { e.preventDefault(); zoomAt(1.8, e.clientX, e.clientY); });
    // Desktop: Ctrl/⌘ + wheel, or a trackpad pinch (arrives as ctrl+wheel). Plain
    // wheel is left alone so the page still scrolls past the map.
    svg.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
    }, { passive: false });
  };

  // ---- base map (built once) ----------------------------------------------
  const buildBaseMap = (root) => {
    const P = window.WORLD_PROJECT;
    const PATHS = window.WORLD_PATHS || [];
    const D = window.SITE_DATA;

    state.nextSlot = mk("div");
    const stage = mk("div", "places-stage");
    state.stage = stage;

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${P.W} ${P.H}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("role", "img");
    state.svg = svg;

    // Faint graticule every 30°
    const grat = document.createElementNS(NS, "g");
    grat.setAttribute("class", "graticule");
    const line = (x1, y1, x2, y2) => {
      const l = document.createElementNS(NS, "line");
      l.setAttribute("x1", x1); l.setAttribute("y1", y1); l.setAttribute("x2", x2); l.setAttribute("y2", y2);
      grat.append(l);
    };
    for (let lon = -150; lon <= 150; lon += 30) { const [x] = P.fromLatLon(0, lon); line(x, 0, x, P.H); }
    for (let lat = -60; lat <= 60; lat += 30) { const [, y] = P.fromLatLon(lat, 0); line(0, y, P.W, y); }
    svg.append(grat);

    // Countries — paths pre-projected in world-geometry.js
    const land = document.createElementNS(NS, "g");
    land.setAttribute("aria-hidden", "true");
    PATHS.forEach(country => {
      const path = document.createElementNS(NS, "path");
      path.setAttribute("d", country.d);
      path.setAttribute("class", "country");
      land.append(path);
    });
    svg.append(land);

    // Pins: pulse halo, visible dot, and an invisible fat-finger hit circle
    const pins = document.createElementNS(NS, "g");
    pins.setAttribute("class", "places-pins");
    state.pinEls = [];
    (D.places || []).forEach((place, idx) => {
      const [x, y] = P.fromLatLon(place.lat, place.lon);
      const next = (place.entries || []).some(isUpcoming);
      const circle = (cls) => {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("class", cls);
        return c;
      };
      const halo = circle("pin-pulse" + (next ? " pin-pulse--next" : ""));
      const dot = circle("pin" + (place.remote ? " pin--remote" : "") + (next ? " pin--next" : ""));
      const hit = circle("pin-hit");
      [dot, hit].forEach(n => { n.dataset.idx = idx; });
      dot.setAttribute("tabindex", "0");
      dot.setAttribute("role", "button");
      dot.setAttribute("aria-label", place.city);
      hit.setAttribute("aria-hidden", "true");
      const title = document.createElementNS(NS, "title");
      title.textContent = place.city;
      dot.append(title);
      pins.append(halo, dot, hit);
      state.pinEls.push({ dot, halo, hit, remote: !!place.remote, next });
    });
    svg.append(pins);
    stage.append(svg);

    // Zoom controls
    const zoom = mk("div", "places-zoom");
    const zb = (txt, label, fn) => {
      const b = mk("button", null, txt);
      b.type = "button"; b.title = label; b.setAttribute("aria-label", label); b.onclick = fn;
      return b;
    };
    zoom.append(
      zb("+", "Zoom in", () => zoomAt(1.6)),
      zb("−", "Zoom out", () => zoomAt(1 / 1.6)),
      zb("⟲", "Reset view", resetView),
    );
    state.hint = mk("div", "places-hint");
    stage.append(zoom, state.hint);
    wireGestures();

    // Popup shell
    const popup = mk("div", "places-popup");
    popup.setAttribute("role", "dialog");
    popup.setAttribute("aria-modal", "true");
    const popupCard = mk("div", "places-popup__card");
    popup.append(popupCard);
    state.popup = popup;
    state.popupCard = popupCard;
    popup.addEventListener("click", e => { if (e.target === popup) closePopup(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && popup.classList.contains("open")) closePopup(); });

    // Pin click / keyboard → open popup
    const openFromEvent = (e) => {
      const n = e.target.closest(".pin, .pin-hit");
      if (!n) return;
      const place = window.SITE_DATA.places[+n.dataset.idx];
      if (place) openPopup(place);
    };
    pins.addEventListener("click", openFromEvent);
    pins.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      openFromEvent(e);
    });

    state.listSlot = mk("div", "places-list");
    root.append(state.nextSlot, stage, state.listSlot, popup);

    // Keep the map's aspect in step with the CSS breakpoint (phones: 4:3)
    const syncAspect = () => {
      const a = isNarrow() ? 0.75 : 0.5;
      if (a !== state.aspect) { state.aspect = a; resetView(); } else applyView();
    };
    window.addEventListener("resize", syncAspect);
    state.aspect = isNarrow() ? 0.75 : 0.5;
    state.built = true;

    window.addEventListener("hashchange", openFromHash);
  };

  // ---- materials ----------------------------------------------------------
  const buildMaterial = (m, lang) => {
    const wrap = mk("div", "places-mat");
    const kindName = { pdf: "PDF", video: "Video", image: "Image", qr: "QR", link: "Link" }[m.kind] || "Link";
    wrap.append(mk("div", "places-mat__label", tt(m.label, lang) || kindName));

    if (m.kind === "pdf") {
      if (m.preview) {
        // A light preview image that opens the full PDF (fast, and works on phones)
        const a = document.createElement("a");
        a.className = "places-mat__preview bare";
        a.href = m.src; a.target = "_blank"; a.rel = "noopener";
        const img = document.createElement("img");
        img.src = m.preview; img.alt = tt(m.label, lang) || "PDF preview";
        img.loading = "lazy"; img.decoding = "async";
        a.append(img);
        wrap.append(a);
      } else if (!isTouch()) {
        const iframe = document.createElement("iframe");
        iframe.src = m.src; iframe.loading = "lazy"; iframe.title = tt(m.label, lang) || "PDF";
        wrap.append(iframe);
      }
      const open = mk("div", "places-mat__open");
      const o = document.createElement("a");
      o.href = m.src; o.target = "_blank"; o.rel = "noopener";
      o.textContent = (lang === "es" ? "Abrir PDF" : "Open PDF") + " ↗";
      const d = document.createElement("a");
      d.href = m.src; d.setAttribute("download", "");
      d.textContent = lang === "es" ? "Descargar" : "Download";
      open.append(o, d);
      if (m.note) open.append(mk("span", "places-row__city", tt(m.note, lang)));
      wrap.append(open);
    } else if (m.kind === "qr") {
      const box = mk("div", "places-qr");
      const img = document.createElement("img");
      img.src = m.src; img.alt = `QR code → ${m.href}`; img.loading = "lazy";
      img.width = 132; img.height = 132;
      const txt = mk("div");
      const p = mk("p");
      p.append(app().renderInlineMd(tt(m.note, lang)));
      const a = document.createElement("a");
      a.href = m.href; a.target = "_blank"; a.rel = "noopener";
      a.textContent = m.href.replace(/^https?:\/\//, "");
      txt.append(p, a);
      box.append(img, txt);
      wrap.append(box);
    } else if (m.kind === "video") {
      const video = document.createElement("video");
      video.src = m.src;
      if (m.poster) video.poster = m.poster;
      video.controls = true; video.preload = "none"; video.playsInline = true;
      wrap.append(video);
    } else if (m.kind === "image") {
      const img = document.createElement("img");
      img.src = m.src; img.alt = tt(m.label, lang) || ""; img.loading = "lazy";
      img.style.cssText = "width:100%;height:auto;display:block;";
      wrap.append(img);
    } else {
      const a = document.createElement("a");
      a.href = m.src; a.target = "_blank"; a.rel = "noopener";
      a.textContent = (tt(m.label, lang) || "Open") + " ↗";
      a.style.cssText = "display:block;padding:14px;color:var(--accent-ink);font-family:var(--mono);font-size:12px;letter-spacing:0.06em;text-transform:uppercase;";
      wrap.append(a);
    }
    return wrap;
  };

  // ---- popup -------------------------------------------------------------
  const closePopup = () => {
    if (!state.popup.classList.contains("open")) return;
    state.popup.classList.remove("open");
    document.documentElement.style.overflow = "";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  };

  const openPopup = (place, targetId) => {
    const lang = state.lang;
    const popupCard = state.popupCard;
    state.lastFocus = document.activeElement;
    popupCard.innerHTML = "";

    const closeBtn = mk("button", "places-popup__close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", lang === "es" ? "Cerrar" : "Close");
    closeBtn.onclick = closePopup;
    popupCard.append(closeBtn);

    const city = mk("div", "places-popup__city",
      place.city + (place.remote ? (lang === "es" ? " · remoto" : " · remote") : ""));
    city.id = "places-popup-title";
    state.popup.setAttribute("aria-labelledby", city.id);
    popupCard.append(city);

    const entriesWrap = mk("div", "places-popup__entries");
    // newest first inside a city, so a fresh trip sits on top
    const entries = (place.entries || []).slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    entries.forEach(entry => {
      const block = mk("div", "places-entry");
      block.dataset.entry = entryId(place, entry);

      const meta = mk("div", "places-entry__meta");
      if (entry.tag) meta.append(mk("span", "places-entry__tag", tt(entry.tag, lang)));
      if (isUpcoming(entry)) meta.append(mk("span", "places-entry__tag", lang === "es" ? "· próximamente" : "· upcoming"));
      if (entry.date) meta.append(mk("span", null, tt(entry.when, lang) || fmtDate(entry.date, lang)));
      block.append(meta);

      block.append(mk("h3", null, tt(entry.title, lang)));

      const brief = mk("p", "places-entry__brief");
      brief.append(app().renderInlineMd(tt(entry.brief, lang)));
      block.append(brief);

      if (entry.schedule && entry.schedule.length) {
        const ul = mk("ul", "places-sched");
        entry.schedule.forEach(s => {
          const li = mk("li");
          const right = mk("div");
          right.append(document.createTextNode(tt(s.when, lang)));
          if (s.where) { right.append(document.createElement("br")); right.append(mk("span", null, tt(s.where, lang))); }
          li.append(mk("b", null, tt(s.label, lang)), right);
          ul.append(li);
        });
        block.append(ul);
      }

      if (entry.story) {
        const story = mk("p", "places-entry__story");
        story.append(app().renderInlineMd(tt(entry.story, lang)));
        block.append(story);
      }

      const mats = (entry.materials || []).filter(m => m && m.src);
      if (mats.length) {
        const btn = mk("button", "places-materials-btn");
        btn.type = "button";
        const matsWrap = mk("div", "places-materials");
        let builtMats = false;              // lazy: nothing downloads until opened
        const setOpen = (open) => {
          if (open && !builtMats) { mats.forEach(m => matsWrap.append(buildMaterial(m, lang))); builtMats = true; }
          matsWrap.hidden = !open;
          btn.setAttribute("aria-expanded", open ? "true" : "false");
          btn.textContent = (lang === "es" ? "Materiales" : "Materials") + ` (${mats.length}) ` + (open ? "↑" : "↓");
        };
        btn.onclick = () => setOpen(matsWrap.hidden);
        setOpen(!!entry.openMaterials);
        block.append(btn, matsWrap);
      }
      entriesWrap.append(block);
    });

    popupCard.append(entriesWrap);
    state.popup.classList.add("open");
    document.documentElement.style.overflow = "hidden";   // no background scroll behind the sheet
    popupCard.scrollTop = 0;
    closeBtn.focus({ preventScroll: true });

    if (targetId) {
      const t = popupCard.querySelector(`[data-entry="${CSS.escape(targetId)}"]`);
      if (t) {
        requestAnimationFrame(() => {
          popupCard.scrollTop = Math.max(0, t.offsetTop - 60);
          t.classList.add("is-target");
        });
      }
    }
  };

  const findEntry = (id) => {
    for (const place of window.SITE_DATA.places || []) {
      for (const e of place.entries || []) if (entryId(place, e) === id) return { place, entry: e };
    }
    return null;
  };
  function openFromHash() {
    const id = decodeURIComponent((location.hash || "").slice(1));
    if (!id) return;
    const hit = findEntry(id);
    if (hit) openPopup(hit.place, id);
  }
  const openEntry = (place, e) => {
    const id = entryId(place, e);
    history.replaceState(null, "", "#" + encodeURIComponent(id));   // shareable link to this stop
    openPopup(place, id);
  };

  // ---- "next stop" callout + list of every stop (rebuilt on language change)
  const renderNext = () => {
    const lang = state.lang, slot = state.nextSlot;
    slot.innerHTML = "";
    const ups = [];
    (window.SITE_DATA.places || []).forEach(place => (place.entries || []).forEach(e => {
      if (isUpcoming(e)) ups.push({ place, e });
    }));
    ups.sort((a, b) => a.e.date.localeCompare(b.e.date));
    ups.forEach(({ place, e }) => {
      const box = mk("div", "places-next");
      const txt = mk("div");
      txt.append(
        mk("div", "places-next__kicker", lang === "es" ? "Próxima parada" : "Next stop"),
        mk("div", "places-next__title", tt(e.title, lang)),
        mk("div", "places-next__meta", `${place.city} · ${tt(e.when, lang) || fmtDate(e.date, lang)}`),
      );
      const b = mk("button", "btn", (lang === "es" ? "Ver detalles, póster y QR" : "Details, poster & QR") + " →");
      b.type = "button";
      b.onclick = () => openEntry(place, e);
      box.append(txt, b);
      slot.append(box);
    });
  };

  const renderList = () => {
    const lang = state.lang, slot = state.listSlot;
    slot.innerHTML = "";
    const rows = [];
    (window.SITE_DATA.places || []).forEach(place => (place.entries || []).forEach(e => rows.push({ place, e })));
    rows.sort((a, b) => (b.e.date || "").localeCompare(a.e.date || ""));

    const label = mk("div", "section-label", lang === "es" ? "· Todas las paradas" : "· Every stop");
    const h2 = mk("h2", "display");
    h2.append(document.createTextNode(lang === "es" ? "La bitácora, " : "The logbook, "));
    h2.append(mk("em", null, lang === "es" ? "en orden." : "in order."));
    slot.append(label, h2);

    let year = null;
    rows.forEach(({ place, e }) => {
      const y = (e.date || "").slice(0, 4);
      if (y !== year) { year = y; slot.append(mk("div", "places-year", y)); }
      const row = mk("button", "places-row" + (isUpcoming(e) ? " places-row--next" : ""));
      row.type = "button";
      const date = mk("span", "places-row__date", isUpcoming(e)
        ? (lang === "es" ? "Próximo" : "Upcoming")
        : fmtDate(e.date, lang, { year: undefined }));
      const title = mk("span", "places-row__title", tt(e.title, lang));
      title.append(mk("span", "places-row__city", place.city + (place.remote ? (lang === "es" ? " · remoto" : " · remote") : "")));
      const hasMats = (e.materials || []).some(m => m && m.src);
      const tag = mk("span", "places-row__tag" + (hasMats ? " has-mats" : ""), tt(e.tag, lang));
      row.append(date, title, tag);
      row.onclick = () => openEntry(place, e);
      slot.append(row);
    });
  };

  // ---- entry point (called by app.js on load and on language change) ------
  const renderPlaces = (lang) => {
    const root = document.getElementById("places-root");
    if (!root) return;
    const first = !state.built;
    state.lang = lang;
    if (first) buildBaseMap(root);
    state.svg.setAttribute("aria-label",
      lang === "es" ? "Mapa mundial de lugares visitados" : "World map of places visited");
    state.hint.textContent = isTouch()
      ? (lang === "es" ? "Pellizca para acercar · arrastra de lado para moverte" : "Pinch to zoom · drag sideways to pan")
      : (lang === "es" ? "Ctrl/⌘ + rueda o pellizco para acercar · arrastra para moverte" : "Ctrl/⌘ + scroll or pinch to zoom · drag to pan");
    renderNext();
    renderList();
    if (first) {
      // wait one frame so the svg has its laid-out width before sizing pins
      requestAnimationFrame(() => { resetView(); openFromHash(); });
    } else {
      // a language toggle closes the popup — reopening rebuilds it in the new language
      if (state.popup.classList.contains("open")) closePopup();
    }
  };

  window.renderPlaces = renderPlaces;
})();
