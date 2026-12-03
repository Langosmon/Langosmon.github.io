// ============================================================================
// app.js — tiny vanilla JS layer for the site.
// Handles: theme toggle, language toggle, content rendering from data.js,
//          scroll reveals, tweaks panel, mobile menu.
// No framework, no build step.
// ============================================================================

(function () {
  "use strict";

  const D = window.SITE_DATA;
  if (!D) {
    console.error("data.js not loaded, site has no content.");
    return;
  }

  // --- helpers -----------------------------------------------------------
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    for (const k in attrs) {
      if (k === "class") node.className = attrs[k];
      else if (k === "html") node.innerHTML = attrs[k];
      else if (k.startsWith("on") && typeof attrs[k] === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
      } else if (attrs[k] != null && attrs[k] !== false) {
        node.setAttribute(k, attrs[k]);
      }
    }
    (Array.isArray(children) ? children : [children]).forEach(c => {
      if (c == null || c === false) return;
      node.append(typeof c === "string" ? document.createTextNode(c) : c);
    });
    return node;
  };

  // Pick the {en, es} variant; falls through to plain strings
  const t = (val, lang) => {
    if (val == null) return "";
    if (typeof val === "string") return val;
    return val[lang] || val.en || "";
  };

  // Render very simple inline markdown — *italic*, [text](url).
  // Returns a DocumentFragment of mixed text/<em>/<a> nodes.
  const renderInlineMd = (text) => {
    const frag = document.createDocumentFragment();
    if (!text) return frag;
    const re = /\[([^\]]+)\]\(([^)]+)\)|\*([^*]+)\*/g;
    let last = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.append(text.slice(last, m.index));
      if (m[1]) {
        frag.append(el("a", { href: m[2], target: "_blank", rel: "noopener" }, m[1]));
      } else {
        frag.append(el("em", {}, m[3]));
      }
      last = m.index + m[0].length;
    }
    if (last < text.length) frag.append(text.slice(last));
    return frag;
  };

  // A muted looping clip that only downloads + plays while on screen.
  // w/h (pixel size of the file) reserve the right box before anything loads,
  // so the page doesn't jump when the poster arrives.
  const inlineVideo = (src, poster, cls, w, h, label) => {
    const v = el("video", {
      class: cls || "", poster: poster || null,
      muted: "", loop: "", playsinline: "", preload: "none",
      width: w || null, height: h || null,
      "aria-label": label || null,
      "data-src": src, "data-inview": "",
    });
    v.muted = true; // attribute alone isn't enough in some browsers
    return v;
  };
  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- LANGUAGE ----------------------------------------------------------
  const getLang = () => localStorage.getItem("lang") || (navigator.language || "en").slice(0, 2);
  let LANG = getLang() === "es" ? "es" : "en";

  const setLang = (lang) => {
    LANG = lang;
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.setAttribute("data-lang", lang);
    renderAll();
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  };

  // --- THEME -------------------------------------------------------------
  const getStoredTheme = () => localStorage.getItem("theme");  // "light" | "dark" | null
  const systemPrefersDark = () =>
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;

  const syncThemeColorMeta = () => {
    // Keep the browser-chrome colour in lockstep with the real background.
    // The browser picks the FIRST matching meta, so update the existing
    // media-scoped ones in place (appending a new meta would never win).
    requestAnimationFrame(() => {
      const bg = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
      if (!bg) return;
      $$('meta[name="theme-color"]').forEach(m => m.setAttribute("content", bg));
    });
  };

  const applyTheme = (theme) => {
    if (theme === "light" || theme === "dark") {
      document.documentElement.setAttribute("data-theme", theme);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    syncThemeColorMeta();
  };

  const currentTheme = () => {
    const stored = getStoredTheme();
    if (stored) return stored;
    return systemPrefersDark() ? "dark" : "light";
  };

  const toggleTheme = () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    applyTheme(next);
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
    renderNav();  // refresh toggle label
  };

  applyTheme(getStoredTheme());
  // Re-render if user changes system theme & has no override
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!getStoredTheme()) {
        syncThemeColorMeta();
        document.dispatchEvent(new CustomEvent("themechange"));
      }
    });
  }

  // --- NAV ---------------------------------------------------------------
  const SUN_SVG  = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="8" cy="8" r="3.2"/><path d="M8 1.2v1.8M8 13v1.8M1.2 8H3M13 8h1.8M3.2 3.2l1.3 1.3M11.5 11.5l1.3 1.3M12.8 3.2l-1.3 1.3M4.5 11.5l-1.3 1.3"/></svg>';
  const MOON_SVG = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M13.2 9.8A5.8 5.8 0 0 1 6.2 2.8a5.8 5.8 0 1 0 7 7z"/></svg>';

  const BURGER_SVG = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';
  const CLOSE_SVG  = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';

  const setMenuOpen = (open) => {
    const nav = $(".nav");
    if (!nav) return;
    nav.classList.toggle("menu-open", open);
    const b = $(".nav__burger", nav);
    if (b) {
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.innerHTML = open ? CLOSE_SVG : BURGER_SVG;
    }
  };
  // Close the phone menu on Escape or on any tap outside the bar (wired once)
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenuOpen(false); });
  document.addEventListener("click", e => {
    const nav = $(".nav.menu-open");
    // composedPath(): the burger swaps its icon on click, which detaches the
    // original target, so nav.contains(e.target) alone would misfire.
    if (nav && !e.composedPath().includes(nav)) setMenuOpen(false);
  });

  const renderNav = () => {
    const slot = $("[data-nav]");
    if (!slot) return;
    const activeKey = slot.dataset.nav || "";
    const onDark = slot.hasAttribute("data-on-dark");
    const theme = currentTheme();

    slot.innerHTML = "";
    const nav = el("nav", { class: "nav" + (onDark ? " on-dark" : ""), "aria-label": LANG === "es" ? "Principal" : "Main" }, [
      el("a", { class: "skip-link", href: "#content" }, LANG === "es" ? "Saltar al contenido" : "Skip to content"),
      el("button", {
        class: "nav__burger",
        type: "button",
        "aria-label": LANG === "es" ? "Menú" : "Menu",
        "aria-expanded": "false",
        "aria-controls": "nav-links",
        html: BURGER_SVG,
        onclick: () => setMenuOpen(!slot.querySelector(".nav").classList.contains("menu-open")),
      }),
      el("div", { class: "nav__brand" }, [
        el("a", { href: "index.html", class: "bare" }, D.profile.short),
        el("span", { class: "mono" }, "EAPS · Purdue"),
      ]),
      el("ul", { class: "nav__links", id: "nav-links" },
        D.nav.map(item => el("li", {}, [
          el("a", {
            href: item.href,
            class: item.key === activeKey ? "active" : "",
            "aria-current": item.key === activeKey ? "page" : null,
            onclick: () => setMenuOpen(false),
          }, t(item.label, LANG)),
        ]))
      ),
      el("div", { class: "nav__tools" }, [
        el("button", {
          class: "nav__btn",
          type: "button",
          title: LANG === "es" ? "Cambiar tema" : "Toggle theme",
          "aria-label": LANG === "es" ? "Cambiar tema claro u oscuro" : "Toggle light or dark theme",
          html: theme === "dark" ? SUN_SVG : MOON_SVG,
          onclick: toggleTheme,
        }),
        el("button", {
          class: "nav__btn",
          type: "button",
          lang: LANG === "en" ? "es" : "en",
          title: LANG === "en" ? "Ver en español" : "View in English",
          "aria-label": LANG === "en" ? "Ver en español" : "View in English",
          onclick: () => setLang(LANG === "en" ? "es" : "en"),
        }, LANG === "en" ? "ES" : "EN"),
      ]),
    ]);
    slot.append(nav);
  };

  // --- FOOTER ------------------------------------------------------------
  const renderFooter = () => {
    const slot = $("[data-footer]");
    if (!slot) return;
    slot.innerHTML = "";

    const ctaText = t(D.footer.cta, LANG);
    const cta = el("h3", { class: "display" });
    cta.append(renderInlineMd(ctaText));

    const foot = el("footer", { class: "foot" }, [
      el("div", { class: "foot__grid" }, [
        el("div", {}, [
          el("div", { class: "section-label", style: "color: var(--on-ink-dim);" },
            LANG === "es" ? "· Contacto" : "· Get in touch"),
          cta,
          el("a", { class: "foot__email", href: `mailto:${D.profile.email}` }, D.profile.email),
        ]),
        el("div", { class: "foot__col" }, [
          el("h4", {}, LANG === "es" ? "Sitio" : "Site"),
          el("ul", {}, D.nav.map(n => el("li", {}, [
            el("a", { href: n.href }, t(n.label, LANG)),
          ]))),
        ]),
        el("div", { class: "foot__col" }, [
          el("h4", {}, LANG === "es" ? "En otro lugar" : "Elsewhere"),
          el("ul", {}, D.links.elsewhere.map(l => el("li", {}, [
            el("a", { href: l.href, target: "_blank", rel: "noopener" }, `${t(l.label, LANG)} ↗`),
          ]))),
        ]),
      ]),
      el("div", { class: "foot__bottom" }, [
        el("span", {}, `© ${new Date().getFullYear()} ${D.profile.name}`),
        el("span", {}, LANG === "es" ? "construido con cariño · y café" : "built with care · and coffee"),
      ]),
    ]);
    slot.append(foot);
  };

  // --- HOME: ABOUT -------------------------------------------------------
  const renderAbout = () => {
    const slot = $("[data-about]");
    if (!slot) return;
    slot.innerHTML = "";

    const portrait = el("div", { class: "about__portrait" }, [
      el("img", {
        src: D.profile.portrait, alt: D.profile.name,
        width: 720, height: 540, decoding: "async",
        onerror: (e) => e.currentTarget.style.display = "none",
      }),
      el("div", { class: "about__caption" }, t(D.profile.location, LANG)),
    ]);

    const facts = el("div", { class: "facts" },
      D.facts.map(f => el("div", { class: "fact" }, [
        el("div", { class: "fact__label" }, t(f.label, LANG)),
        el("div", { class: "fact__value" }, t(f.value, LANG)),
      ]))
    );

    const body = el("div", { class: "about__body" });
    D.about[LANG].forEach(p => {
      const para = el("p");
      para.append(renderInlineMd(p));
      body.append(para);
    });
    body.append(
      el("p", { class: "about__meta" }, [
        LANG === "es" ? "Asesor: " : "Advisor: ",
        el("a", { href: D.profile.advisor.url, target: "_blank", rel: "noopener" }, D.profile.advisor.name),
        " · ORCID ",
        el("a", { href: `https://orcid.org/${D.profile.orcid}`, target: "_blank", rel: "noopener" }, D.profile.orcid),
      ])
    );

    slot.append(
      el("div", { class: "section-label" },
        LANG === "es" ? "· Sobre mí" : "· About"),
      el("div", { class: "about" }, [
        el("div", {}, [portrait, facts]),
        body,
      ])
    );
  };

  // --- HOME: EVIDENCE BEAT -----------------------------------------------
  const renderEvidence = () => {
    const slot = $("[data-evidence]");
    if (!slot || !D.evidence) return;
    slot.innerHTML = "";
    const ev = D.evidence;

    const body = el("p", { class: "evidence__body" });
    body.append(renderInlineMd(t(ev.body, LANG)));

    slot.append(
      el("div", { class: "section-label" }, "· " + t(ev.label, LANG)),
      el("div", { class: "evidence reveal" }, [
        el("div", { class: "evidence__media" }, [
          inlineVideo(ev.media.src, ev.media.poster, "evidence__video", ev.media.w, ev.media.h, t(ev.media.caption, LANG)),
          el("div", { class: "evidence__caption mono" }, t(ev.media.caption, LANG)),
        ]),
        el("div", { class: "evidence__text" }, [
          el("h2", { class: "display" }, t(ev.title, LANG)),
          body,
          ev.cta ? el("a", { class: "btn", href: ev.cta.href }, t(ev.cta.label, LANG) + " →") : null,
        ]),
      ]),
    );
  };

  // --- HOME: NEWS TIMELINE ----------------------------------------------
  const renderNews = () => {
    const slot = $("[data-news]");
    if (!slot) return;
    slot.innerHTML = "";

    const rail = el("div", { class: "timeline__rail" });
    D.news.forEach(n => {
      const date = new Date(n.date);
      const dateStr = date.toLocaleDateString(LANG === "es" ? "es" : "en", { month: "short", year: "numeric", timeZone: "UTC" }).toUpperCase();
      const dateEl = el("div", { class: "t-entry__date" + (n.featured ? " featured" : "") }, dateStr);
      const body = el("div", { class: "t-entry__body reveal" });

      if (n.tag) body.append(el("div", { class: "t-entry__tag" }, t(n.tag, LANG)));
      body.append(el("h3", { class: "t-entry__title" }, t(n.title, LANG)));

      const desc = el("p", { class: "t-entry__desc" });
      desc.append(renderInlineMd(t(n.body, LANG)));
      body.append(desc);

      if (n.mediaSrc) {
        const isVideo = /\.(mp4|webm)$/i.test(n.mediaSrc);
        body.append(
          el("div", { class: "t-entry__media" }, [
            isVideo
              ? inlineVideo(n.mediaSrc, n.mediaPoster)
              : el("img", { src: n.mediaSrc, alt: t(n.mediaCaption, LANG) || "", loading: "lazy", decoding: "async" }),
            n.mediaCaption ? el("div", { class: "t-entry__media-cap" }, t(n.mediaCaption, LANG)) : null,
          ])
        );
      }
      if (n.link) {
        // external links open in a new tab (↗); links within the site stay put (→)
        const ext = /^https?:/.test(n.link.url) || /\.pdf($|#)/i.test(n.link.url);
        body.append(el("a", { class: "t-entry__link", href: n.link.url, target: ext ? "_blank" : null, rel: ext ? "noopener" : null },
          `${t(n.link.label, LANG)} ${ext ? "↗" : "→"}`));
      }

      rail.append(dateEl, body);
    });

    slot.append(
      el("div", { class: "section-label" },
        LANG === "es" ? "· Bitácora" : "· Logbook"),
      el("h2", { class: "display" }, [
        ...(LANG === "es"
          ? [document.createTextNode("Lo más reciente: "), el("em", {}, "noticias, papers, momentos.")]
          : [document.createTextNode("Recently: "), el("em", {}, "news, papers, small moments.")]),
      ]),
      el("div", { class: "timeline" }, [rail]),
    );
  };

  // --- HOME: HERO LINES (video source is picked in initHeroVideo) ---------
  const renderHeroText = () => {
    const slot = $("[data-hero]");
    if (!slot) return;
    slot.innerHTML = "";

    const sub = el("p", { class: "hero__sub" });
    if (LANG === "es") {
      sub.append(
        "Investigando ",
        el("strong", {}, "ciclones tropicales, la ZCIT y los monzones"),
        ". Analizando por qué las tormentas tropicales se forman en el Pacífico Oriental, dónde tocan tierra, y qué hace que algunas temporadas sean catastróficas."
      );
    } else {
      sub.append(
        "Studying ",
        el("strong", {}, "tropical cyclones, the ITCZ, and monsoon systems"),
        ". Understanding why storms form in the Eastern and Central Pacific, what controls landfall variability, and what makes some seasons quietly tense and others catastrophic."
      );
    }

    slot.append(
      el("div", { class: "hero__eyebrow" }, t(D.profile.role, LANG)),
      el("h1", {}, [
        "Jose Alfredo",
        el("br"),
        el("em", {}, "Ocegueda Sanchez"),
      ]),
      sub,
    );

    // Optional time-boxed "next up" chip (data.js → announcement). It hides
    // itself the day after `until`, so it never goes stale on the live site.
    const A = D.announcement;
    if (A && (!A.until || new Date() <= new Date(A.until + "T23:59:59"))) {
      slot.append(el("a", { class: "hero__next", href: A.href }, [
        el("b", {}, t(A.kicker, LANG)),
        t(A.text, LANG),
        " →",
      ]));
    }
  };

  // --- RESEARCH PAGE -----------------------------------------------------
  const buildProjectMedia = (m) => {
    if (!m || !m.src) return null;
    const wrap = el("figure", { class: "project__fig" });
    const cap = t(m.caption, LANG);
    if (m.kind === "video") {
      wrap.append(inlineVideo(m.src, m.poster, "project__video", m.w, m.h, cap));
    } else {
      const img = el("img", {
        src: m.src, alt: t(m.alt, LANG) || cap || "", loading: "lazy", decoding: "async",
        width: m.w || null, height: m.h || null,
      });
      // Static figures open full-size in a new tab (tap-to-zoom on phones)
      wrap.append(m.zoom === false ? img
        : el("a", { href: m.src, target: "_blank", rel: "noopener", class: "bare",
                    title: LANG === "es" ? "Abrir en tamaño completo" : "Open full size" }, img));
    }
    if (m.caption) wrap.append(el("figcaption", {}, cap));
    return wrap;
  };

  const renderResearch = () => {
    const slot = $("[data-research]");
    if (!slot) return;
    slot.innerHTML = "";

    // Jump index: one chip per project, so visitors (and phones) can skip ahead
    const index = el("nav", { class: "proj-index", "aria-label": LANG === "es" ? "Proyectos" : "Projects" },
      D.research.map(p => el("a", { href: "#" + (p.id || "p" + p.num) }, [
        el("span", { class: "num" }, p.num),
        t(p.short || p.title, LANG),
      ])));

    const grid = el("div", { class: "projects" });
    D.research.forEach(p => {
      const desc = el("p", { class: "project__desc" });
      desc.append(renderInlineMd(t(p.body, LANG)));

      const main = el("div", { class: "project__main" }, [
        p.status ? el("div", { class: "project__status" }, t(p.status, LANG)) : null,
        el("h3", {}, t(p.title, LANG)),
        el("div", { class: "project__tags" },
          p.tags.map(tg => el("span", { class: "project__tag" }, tg))),
        desc,
      ]);
      if (p.stats && p.stats.length) {
        main.append(el("div", { class: `project__stats project__stats--n${Math.min(p.stats.length, 4)}` }, p.stats.map(st =>
          el("div", { class: "stat" }, [
            el("div", { class: "stat__num" }, t(st.num, LANG)),
            el("div", { class: "stat__label" }, t(st.label, LANG)),
          ]))));
      }
      if (p.body2) {
        const d2 = el("p", { class: "project__desc" });
        d2.append(renderInlineMd(t(p.body2, LANG)));
        main.append(d2);
      }
      if (p.quote) {
        main.append(el("blockquote", { class: "project__quote" }, [
          el("p", {}, t(p.quote.text, LANG)),
          p.quote.cite ? el("cite", { class: "mono" }, p.quote.cite) : null,
        ]));
      }
      (p.links || (p.link ? [p.link] : [])).forEach(lk => {
        const ext = /^https?:/.test(lk.url) || /\.pdf($|#)/i.test(lk.url);
        main.append(el("a", {
          class: "t-entry__link", href: lk.url, target: ext ? "_blank" : null, rel: ext ? "noopener" : null,
          style: "margin-right:18px;",
        }, `${t(lk.label, LANG)} ${ext ? "↗" : "→"}`));
      });

      const mediaCol = el("div", { class: "project__media" });
      const fig1 = buildProjectMedia(p.media);
      const fig2 = buildProjectMedia(p.media2);
      if (fig1) mediaCol.append(fig1);
      if (fig2) mediaCol.append(fig2);

      const cls = "project reveal" + (fig1 ? "" : " project--textonly") + (p.layout === "wide" ? " project--wide" : "");
      grid.append(
        el("article", { class: cls, id: p.id || "p" + p.num }, [
          el("div", { class: "project__num", "aria-hidden": "true" }, p.num),
          main,
          fig1 ? mediaCol : null,
        ])
      );
    });
    slot.append(index, grid);
  };

  const renderPublications = () => {
    const slot = $("[data-publications]");
    if (!slot) return;
    slot.innerHTML = "";

    slot.append(
      el("h2", { class: "display" }, [
        ...(LANG === "es"
          ? [document.createTextNode("Publicaciones "), el("em", {}, "/ catálogo.")]
          : [document.createTextNode("Publications "), el("em", {}, "/ catalogue.")]),
      ]),
      el("div", { class: "pubs" }, D.publications.map(p => {
        const main = el("div", { class: "pub__main" }, [
          t(p.title, LANG),
          " ",
          el("span", { class: "pub-venue" }, t(p.venue, LANG)),
          ".",
          el("span", { class: "pub-authors" }, p.authors + (p.doi ? ` · doi: ${p.doi}` : "")),
        ]);
        return el("div", { class: "pub reveal" }, [
          el("div", { class: "pub__year" }, String(p.year)),
          el("div", { class: "pub__tag" }, t(p.tag, LANG)),
          main,
          p.url
            ? el("a", { class: "pub__link", href: p.url, target: "_blank", rel: "noopener" },
                (LANG === "es" ? "Leer" : "Read") + " ↗")
            : (p.note ? el("span", { class: "pub__tag", style: "align-self:center;" }, t(p.note, LANG)) : null),
        ]);
      })),
    );
  };

  // --- SCIENCE MAPS PAGE ---------------------------------------------------
  // Sections from data.js → scienceMaps.sections. A section holds either
  // `apps` (Streamlit apps, embedded ONLY when the visitor clicks "Launch":
  // the page loads instantly and a sleeping server is only woken on purpose)
  // or `links` (cards pointing to other sites, e.g. Dan's vPI explorer).
  // Built ONCE: a language toggle only retouches text (re-inserting an iframe
  // would reload the app and wipe the visitor's session). A theme toggle
  // reloads launched embeds so they match (explicit user action).
  const smEmbedSrc = (a) =>
    a.embedUrl + (a.embedUrl.includes("?") ? "&" : "?") + "embed_options=" +
    (currentTheme() === "dark" ? "dark_theme" : "light_theme");
  const SM_TEXT = [];            // [node, () => content, isMarkdown] to refresh on language change
  const smText = (node, fn, md) => { SM_TEXT.push([node, fn, md]); if (md) node.append(renderInlineMd(fn())); else node.textContent = fn(); return node; };
  const smRefresh = () => SM_TEXT.forEach(([node, fn, md]) => {
    if (md) { node.innerHTML = ""; node.append(renderInlineMd(fn())); }
    else node.textContent = fn();
  });
  const GLOBE_SVG = '<svg class="sm-launch__globe" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="32" cy="32" r="26"/><ellipse cx="32" cy="32" rx="11" ry="26"/><path d="M6 32h52M10 19h44M10 45h44"/></svg>';
  const bareHost = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const smAppBlock = (a, i) => {
    const frame = el("div", { class: "era5-embed__frame" });
    const launch = () => {
      frame.innerHTML = "";
      frame.append(el("iframe", {
        src: smEmbedSrc(a),
        title: t(a.title, LANG),
        allow: "fullscreen",
        referrerpolicy: "no-referrer-when-downgrade",
      }));
      frame.dataset.launched = "1";
    };
    const btn = smText(el("button", { class: "btn", type: "button", onclick: launch }),
      () => (LANG === "es" ? "Abrir la app aquí" : "Launch the app here") + " ▸");
    const note = smText(el("p", { class: "sm-launch__note" }), () => t(a.note || D.scienceMaps.launchNote, LANG));
    frame.append(el("div", { class: "sm-launch" }, [el("span", { html: GLOBE_SVG }), btn, note]));

    const title = smText(el("span", { class: "era5-embed__title-txt" }), () => t(a.title, LANG));
    const desc = smText(el("p", { class: "era5-embed__desc" }), () => t(a.desc, LANG));
    const open = a.openUrl
      ? smText(el("a", { class: "btn btn--ghost", href: a.openUrl, target: "_blank", rel: "noopener" }),
          () => (LANG === "es" ? "Pestaña nueva" : "New tab") + " ↗")
      : null;

    const block = el("article", { class: "era5-embed reveal" }, [
      el("header", { class: "era5-embed__head" }, [
        el("div", {}, [
          el("div", { class: "era5-embed__label" }, [
            el("span", { class: "num" }, String(i + 1).padStart(2, "0")), " ", title,
          ]),
          desc,
        ]),
        el("div", { class: "era5-embed__actions" }, [
          open,
          a.repo ? el("a", { class: "btn btn--ghost", href: a.repo, target: "_blank", rel: "noopener" }, "GitHub ↗") : null,
        ]),
      ]),
      frame,
    ]);
    block._app = a;
    return block;
  };

  const smLinkCard = (c) => {
    const kids = [];
    if (c.kicker) kids.push(smText(el("span", { class: "lab-card__kicker" }), () => t(c.kicker, LANG)));
    kids.push(smText(el("span", { class: "lab-card__title" }), () => t(c.title, LANG)));
    kids.push(smText(el("p", { class: "lab-card__desc" }), () => t(c.desc, LANG), true));
    if (c.img) kids.splice(kids.length - 1, 0, el("a", { href: c.url || (c.links && c.links[0].url), class: "bare" },
      el("img", { class: "lab-card__img", src: c.img, alt: "", loading: "lazy", width: c.w || null, height: c.h || null })));
    const cls = "lab-card" + (c.feature ? " lab-card--feature" : "");
    if (c.links && c.links.length) {
      // a card with several links is a <div>, not one big <a> (no nested anchors)
      kids.push(el("div", { class: "lab-card__links" }, c.links.map(l =>
        smText(el("a", { href: l.url, target: "_blank", rel: "noopener" }), () => t(l.label, LANG) + " ↗"))));
      return el("div", { class: cls }, kids);
    }
    kids.push(el("span", { class: "lab-card__url" }, bareHost(c.url) + " ↗"));
    return el("a", { class: cls + " bare", href: c.url, target: "_blank", rel: "noopener" }, kids);
  };

  const renderScienceMaps = () => {
    const slot = $("[data-science-maps]");
    if (!slot) return;
    const SM = D.scienceMaps;
    const introSlot = $("[data-science-maps-intro]");
    if (introSlot && SM.intro) introSlot.textContent = t(SM.intro, LANG);
    if (slot.dataset.built) { smRefresh(); return; }

    slot.innerHTML = "";
    SM.sections.forEach((sec, si) => {
      const label = smText(el("div", { class: "section-label" }), () => "· " + t(sec.label, LANG));
      const h2 = smText(el("h2", { class: "display" }), () => t(sec.title, LANG), true);
      const desc = smText(el("p", { class: "sm-group__desc" }), () => t(sec.desc, LANG), true);
      // a section may hold link cards, embedded apps, or both (cards first)
      const body = [];
      if (sec.links && sec.links.length) body.push(el("div", { class: "lab-links reveal" }, sec.links.map(smLinkCard)));
      if (sec.apps && sec.apps.length) body.push(el("div", { class: sec.links ? "sm-apps-after" : null }, sec.apps.map((a, i) => smAppBlock(a, i))));
      slot.append(el("section", { class: "sm-section", id: sec.key || "s" + si }, [label, h2, desc, ...body]));
    });
    slot.dataset.built = "1";
  };

  // Theme toggle → reload LAUNCHED embeds in the matching theme.
  document.addEventListener("themechange", () => {
    $$(".era5-embed").forEach(block => {
      const iframe = block.querySelector(".era5-embed__frame[data-launched] iframe");
      if (iframe && block._app) iframe.src = smEmbedSrc(block._app);
    });
  });

  // --- CV PAGE -----------------------------------------------------------
  // Same build-once pattern: language toggles must not reload the PDF.
  const renderCv = () => {
    const slot = $("[data-cv]");
    if (!slot) return;

    const introSlot = $("[data-cv-intro]");
    if (introSlot && D.cv.intro) introSlot.textContent = t(D.cv.intro, LANG);

    const dl = LANG === "es" ? "Descargar PDF" : "Download PDF";
    const nt = LANG === "es" ? "Abrir en nueva pestaña" : "Open in new tab";
    if (slot.dataset.built) {
      const btns = slot.querySelectorAll(".cv-actions a");
      if (btns[0]) btns[0].textContent = dl;
      if (btns[1]) btns[1].textContent = nt;
      const msg = slot.querySelector(".cv-card__msg");
      if (msg) msg.textContent = LANG === "es" ? "En el teléfono, el CV se abre en el visor de PDF del dispositivo (pesa menos de 100 KB)." : "On phones and tablets the CV opens in your device's PDF viewer (it's under 100 KB).";
      return;
    }

    slot.innerHTML = "";
    const actions = el("div", { class: "cv-actions" }, [
      el("a", { class: "btn", href: D.cv.pdf, download: "" }, dl),
      el("a", { class: "btn btn--ghost", href: D.cv.pdf, target: "_blank", rel: "noopener" }, nt),
    ]);
    // Touch devices: iOS Safari renders only page 1 of a PDF inside an iframe
    // and Android Chrome renders none, so phones/tablets get the native viewer.
    const touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (touch) {
      slot.append(el("div", { class: "cv-stage" }, [
        el("div", { class: "cv-card" }, [
          el("p", { class: "cv-card__msg" }, LANG === "es" ? "En el teléfono, el CV se abre en el visor de PDF del dispositivo (pesa menos de 100 KB)." : "On phones and tablets the CV opens in your device's PDF viewer (it's under 100 KB)."),
          actions,
        ]),
      ]));
    } else {
      slot.append(
        el("div", { class: "cv-stage" }, [
          actions,
          el("div", { class: "cv-embed" }, [
            el("iframe", { src: D.cv.pdf + "#view=FitH", title: "CV PDF", loading: "lazy" }),
          ]),
        ])
      );
    }
    slot.dataset.built = "1";
  };

  // --- SCROLL REVEALS ----------------------------------------------------
  let io = null;
  const wireReveals = () => {
    if (io) io.disconnect();
    if (!window.IntersectionObserver) {
      $$(".reveal").forEach(n => n.classList.add("in"));
      return;
    }
    io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.05 });
    $$(".reveal:not(.in)").forEach(n => io.observe(n));
  };

  // Inline videos: fetch + play only while on screen, pause when scrolled away.
  let vio = null;
  const wireInlineVideos = () => {
    if (vio) vio.disconnect();
    const vids = $$("video[data-inview]");
    if (!vids.length) return;
    if (!window.IntersectionObserver) {
      vids.forEach(v => { v.src = v.dataset.src; v.play().catch(() => {}); });
      return;
    }
    // Reduced-motion visitors get the poster frame + play controls instead of autoplay.
    const still = prefersReducedMotion();
    vio = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const v = e.target;
        if (e.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          if (still) { v.controls = true; return; }
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    }, { rootMargin: "200px 0px", threshold: 0.01 });
    vids.forEach(v => vio.observe(v));
  };

  // --- TWEAKS PANEL ------------------------------------------------------
  const TWEAKS_KEY = "tweaks-v2";
  const TWEAK_DEFAULTS = { accentHue: 38, otisSpeed: 1.0 };  // 38 ≈ true Jalisco terracotta
  let TWEAKS = (() => {
    try {
      const stored = JSON.parse(localStorage.getItem(TWEAKS_KEY) || "null");
      return { ...TWEAK_DEFAULTS, ...(stored || {}) };
    } catch { return { ...TWEAK_DEFAULTS }; }
  })();

  const applyTweaks = () => {
    document.documentElement.style.setProperty("--accent-h", TWEAKS.accentHue);
    const hero = $(".hero__video");
    if (hero) hero.defaultPlaybackRate = hero.playbackRate = TWEAKS.otisSpeed;
    document.dispatchEvent(new CustomEvent("tweakschange", { detail: { ...TWEAKS } }));
  };

  const renderTweaks = () => {
    const slot = $("[data-tweaks]");
    if (!slot) return;
    slot.innerHTML = "";

    const onHome = !!$(".hero__video");
    const rows = [
      el("div", { class: "tweaks__row" }, [
        el("div", { class: "tweaks__label" }, [
          LANG === "es" ? "Color de acento" : "Accent color",
          el("span", { class: "tweaks__swatch" }),
        ]),
        el("input", {
          type: "range", min: 0, max: 360, step: 1, value: TWEAKS.accentHue,
          oninput: (e) => { TWEAKS.accentHue = +e.target.value; applyTweaks(); saveTweaks(); },
        }),
      ]),
    ];
    if (onHome) {
      rows.push(el("div", { class: "tweaks__row" }, [
        el("div", { class: "tweaks__label" }, [
          LANG === "es" ? "Velocidad del loop de Otis" : "Otis loop speed",
          el("span", {}, `${TWEAKS.otisSpeed.toFixed(1)}×`),
        ]),
        el("input", {
          type: "range", min: 0.2, max: 3.0, step: 0.1, value: TWEAKS.otisSpeed,
          oninput: (e) => {
            TWEAKS.otisSpeed = +e.target.value;
            applyTweaks();
            saveTweaks();
            e.target.previousElementSibling.lastElementChild.textContent = `${TWEAKS.otisSpeed.toFixed(1)}×`;
          },
        }),
      ]));
    }

    const wrap = el("div", { class: "tweaks" }, [
      el("button", {
        class: "tweaks__toggle", "aria-label": "open tweaks panel",
        onclick: (e) => e.currentTarget.parentElement.classList.toggle("open"),
      }, "⚙"),
      el("div", { class: "tweaks__panel" }, rows),
    ]);

    slot.append(wrap);
  };

  const saveTweaks = () => {
    try { localStorage.setItem(TWEAKS_KEY, JSON.stringify(TWEAKS)); } catch {}
  };

  // --- HOME HERO ----------------------------------------------------------
  // Pick the right encode with JS: browsers don't reliably honour the `media`
  // attribute on <video><source>, so a plain <source> list would send the
  // 480p file to phones.
  // Phones / portrait screens get a portrait crop of the loop (the eye stays
  // centred and it's sharper per byte than a shrunken landscape file).
  // Desktops get VP9 WebM, or H.264 MP4 where WebM isn't supported.
  // Reduced-motion or Data-Saver visitors keep the still poster frame.
  const initHeroVideo = () => {
    const v = $(".hero__video");
    if (!v || v.src) return;
    const saveData = navigator.connection && navigator.connection.saveData;
    if (prefersReducedMotion() || saveData) { v.removeAttribute("autoplay"); return; }
    const w = window.innerWidth || document.documentElement.clientWidth || 1024;
    const h = window.innerHeight || document.documentElement.clientHeight || 768;
    const portrait = w < 760 || w / h < 0.8;
    const webm = v.canPlayType && v.canPlayType('video/webm; codecs="vp9"');
    v.src = portrait ? v.dataset.srcMobile : (webm ? v.dataset.srcDesktop : v.dataset.srcDesktopMp4);
    v.defaultPlaybackRate = v.playbackRate = TWEAKS.otisSpeed;
    v.play().catch(() => {});
  };

  const renderHeroMeta = () => {
    const slot = $("[data-hero-meta]");
    if (!slot) return;
    slot.innerHTML = "";
    slot.append(
      el("span", {}, [
        el("span", { class: "live-dot" }),
        " GOES-18 · ABI Band 13 · Hurricane Otis",
      ]),
      el("span", {}, [
        "2023-10-24 → 25 · Cat 5 landfall, Acapulco · ",
        el("a", {
          href: "https://commons.wikimedia.org/wiki/Category:Hurricane_Otis",
          target: "_blank", rel: "noopener", class: "bare",
          title: "Source: CSU/CIRA & NOAA, public domain",
        }, "CSU/CIRA & NOAA"),
      ]),
    );
  };

  // --- ORCHESTRATE -------------------------------------------------------
  const renderAll = () => {
    renderNav();
    renderHeroText();
    renderHeroMeta();
    renderAbout();
    renderEvidence();
    renderNews();
    renderResearch();
    renderPublications();
    renderScienceMaps();
    renderCv();
    if (window.renderPlaces) window.renderPlaces(LANG);  // places page hooks in via places-map.js
    renderFooter();
    renderTweaks();
    wireReveals();
    wireInlineVideos();
  };

  const boot = () => {
    // Skip-link target: the first content section after the hero
    const first = $("section.block");
    if (first && !$("#content")) {
      if (first.id) first.insertAdjacentElement("beforebegin", el("span", { id: "content", tabindex: "-1" }));
      else first.id = "content";
    }
    document.documentElement.setAttribute("data-lang", LANG);
    document.documentElement.lang = LANG;
    applyTweaks();
    initHeroVideo();
    renderAll();
    syncThemeColorMeta();
    // Content is drawn by JS, so the browser's own #anchor jump (e.g.
    // research.html#aquaplanet) ran before the target existed: redo it now.
    if (location.hash) {
      const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) requestAnimationFrame(() => target.scrollIntoView());
    }
  };

  // Initial run after DOM ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // Export tiny API for places-map.js
  window.SITE_APP = { get lang() { return LANG; }, t, renderInlineMd, el, $, $$ };
})();
