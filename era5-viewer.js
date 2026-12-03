// ============================================================================
// era5-viewer.js — the ERA5 monthly explorer on era5.html.
//
// No server: every map is precomputed (1979-2022 monthly means on a 1° grid,
// 1991-2020 climatology) and stored as small gzipped int16 files on a static
// host. The browser downloads one file per variable-year (~0.3 MB, all 12
// months), decodes it, and draws it on a canvas. Switching month is instant;
// switching year or variable is one small download, cached afterwards.
//
// Data location: window.ERA5_DATA_BASE (set in era5.html), or ?data=<url>
// for local testing. File format: see tools/build_web.py in the
// era5-monthly-data repository.
// ============================================================================
(function () {
  "use strict";

  const params = new URLSearchParams(location.search);
  const DATA = (params.get("data") || window.ERA5_DATA_BASE || "").replace(/\/?$/, "/");
  const NLAT = 181, NLON = 360, N = NLAT * NLON;

  const L = (en, es) => ({ en, es });
  const MONTHS = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  };
  const MONTHS_LONG = {
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  };
  // lon ranges may run past 180 (e.g. 20..380 = Pacific-centred world)
  const REGIONS = [
    { id: "global",   label: L("Global", "Global"),                                   lon: [-180, 180], lat: [90, -90] },
    { id: "pacific",  label: L("Global, Pacific-centred", "Global, centrado en el Pacífico"), lon: [20, 380], lat: [90, -90] },
    { id: "tropics",  label: L("Tropics (35°S–35°N)", "Trópicos (35°S–35°N)"),         lon: [20, 380], lat: [35, -35] },
    { id: "epac",     label: L("East Pacific", "Pacífico Oriental"),                  lon: [-170, -75], lat: [35, -8] },
    { id: "mexico",   label: L("Mexico & Central America", "México y Centroamérica"), lon: [-122, -78], lat: [33, 4] },
    { id: "natl",     label: L("North Atlantic", "Atlántico Norte"),                  lon: [-100, 0], lat: [50, 0] },
    { id: "wpac",     label: L("West Pacific", "Pacífico Occidental"),                lon: [100, 185], lat: [42, -8] },
    { id: "indian",   label: L("Indian Ocean & monsoon", "Océano Índico y monzón"),   lon: [30, 125], lat: [35, -30] },
    { id: "samerica", label: L("South America", "Sudamérica"),                       lon: [-95, -28], lat: [15, -57] },
    { id: "africa",   label: L("Africa", "África"),                                   lon: [-25, 58], lat: [38, -38] },
  ];
  const VEC = [
    { id: "none", label: L("No wind arrows", "Sin flechas de viento") },
    { id: "10m", label: L("Wind arrows · 10 m", "Flechas de viento · 10 m"), ref: 8 },
    { id: "850", label: L("Wind arrows · 850 hPa", "Flechas de viento · 850 hPa"), ref: 10 },
    { id: "200", label: L("Wind arrows · 200 hPa", "Flechas de viento · 200 hPa"), ref: 30 },
  ];

  const S = {                       // app state (mirrored in the URL hash)
    v: "precip", y: 2015, m: 8, anom: false, stip: true, vec: "none",
    region: "global", fit: false, view: null, point: null, playing: false, playBy: "month",
  };
  let IDX = null, root = null, ui = {}, playTimer = null, lastPlane = null, lastScale = null;
  const lang = () => (window.SITE_APP ? window.SITE_APP.lang : "en");
  const tr = (o) => (o && (o[lang()] || o.en)) || "";

  // --------------------------------------------------------------------- data
  const cache = new Map();
  const fetchRaw = (path) => {
    if (!cache.has(path)) {
      const p = fetch(DATA + path).then(async (r) => {
        if (!r.ok) throw new Error(`${r.status} ${path}`);
        const ds = r.body.pipeThrough(new DecompressionStream("gzip"));
        return new Uint8Array(await new Response(ds).arrayBuffer());
      });
      p.catch(() => cache.delete(path));          // allow a retry after a network error
      cache.set(path, p);
    }
    return cache.get(path);
  };
  // shuffled int16 plane pair -> floats (row-delta along longitude, wrap-around)
  const decode = (raw, off, n, step, offset) => {
    const out = new Float32Array(n);
    let q = 0;
    for (let i = 0; i < n; i++) {
      const d = raw[off + i] | (raw[off + n + i] << 8);
      q = (i % NLON === 0) ? d : ((q + d) & 0xffff);
      const s = q >= 32768 ? q - 65536 : q;
      out[i] = s === -32768 ? NaN : s * step + offset;
    }
    return out;
  };
  const decoded = new Map();
  const getYear = (v, y) => {
    const key = `${v}/${y}`;
    if (!decoded.has(key)) {
      const meta = IDX.vars[v];
      const p = fetchRaw(`${v}/${y}.bin.gz`).then(raw => decode(raw, 0, 12 * N, meta.step, meta.offset));
      p.catch(() => decoded.delete(key));
      decoded.set(key, p);
    }
    return decoded.get(key);
  };
  const getClim = (v) => {
    const key = `${v}/clim`;
    if (!decoded.has(key)) {
      const meta = IDX.vars[v];
      const p = fetchRaw(`${v}/clim.bin.gz`).then(raw => ({
        mean: decode(raw, 0, 12 * N, meta.step, meta.offset),
        std: decode(raw, 24 * N, 12 * N, meta.step, meta.climStdOffset || 0),
      }));
      p.catch(() => decoded.delete(key));
      decoded.set(key, p);
    }
    return decoded.get(key);
  };

  // ------------------------------------------------------------------ colours
  const LUTS = {};
  const lut = (name) => {
    if (!LUTS[name]) {
      const hex = window.ERA5_CMAPS[name] || window.ERA5_CMAPS.viridis;
      const a = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        const r = parseInt(hex.substr(i * 6, 2), 16), g = parseInt(hex.substr(i * 6 + 2, 2), 16), b = parseInt(hex.substr(i * 6 + 4, 2), 16);
        a[i] = (255 << 24) | (b << 16) | (g << 8) | r;          // little-endian RGBA
      }
      LUTS[name] = a;
    }
    return LUTS[name];
  };
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  const niceStep = (span, n = 5) => {
    const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
    return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
  };
  const fmt = (x, step) => {
    if (!isFinite(x)) return "—";
    const dec = Math.max(0, Math.min(3, -Math.floor(Math.log10(Math.abs(step || 1)) + 1e-9)));
    return x.toFixed(dec).replace(/^-0(\.0+)?$/, "0");
  };

  // ------------------------------------------------------------------- view
  const fitView = (lonW, lonE, latN, latS) => {
    // equal degrees on both axes, matching the canvas aspect
    const W = ui.canvas.clientWidth || 800, H = ui.canvas.clientHeight || 400;
    const asp = H / W;
    let cx = (lonW + lonE) / 2, cy = (latN + latS) / 2;
    let sx = lonE - lonW, sy = latN - latS;
    if (sy / sx < asp) sy = sx * asp; else sx = sy / asp;
    if (sy > 180) { sy = 180; sx = Math.min(360, sy / asp); }
    if (sx > 360) { sx = 360; sy = Math.min(180, sx * asp); }
    cy = Math.max(-90 + sy / 2, Math.min(90 - sy / 2, cy));
    return { lonW: cx - sx / 2, lonE: cx + sx / 2, latN: cy + sy / 2, latS: cy - sy / 2 };
  };
  const clampView = (v) => {
    const sx = Math.min(360, Math.max(6, v.lonE - v.lonW));
    const W = ui.canvas.clientWidth || 800, H = ui.canvas.clientHeight || 400;
    const sy = Math.min(180, sx * H / W);
    let cy = (v.latN + v.latS) / 2;
    cy = Math.max(-90 + sy / 2, Math.min(90 - sy / 2, cy));
    let cx = (v.lonW + v.lonE) / 2;
    cx = ((cx + 540) % 360 + 360) % 360 - 180;           // keep centre in [-180,180)
    return { lonW: cx - sx / 2, lonE: cx + sx / 2, latN: cy + sy / 2, latS: cy - sy / 2 };
  };
  // The map's shape follows the region (the tropics become a wide strip),
  // within limits so phones still get a usable height.
  const setAspect = (latSpan, lonSpan) => {
    const narrow = window.innerWidth < 640;
    const a = Math.max(narrow ? 0.5 : 0.2, Math.min(narrow ? 1 : 0.75, latSpan / lonSpan));
    ui.canvas.style.aspectRatio = `1 / ${a.toFixed(3)}`;
  };
  const regionView = (id) => {
    const r = REGIONS.find(x => x.id === id) || REGIONS[0];
    setAspect(r.lat[0] - r.lat[1], r.lon[1] - r.lon[0]);
    return fitView(r.lon[0], r.lon[1], r.lat[0], r.lat[1]);
  };
  const toLonLat = (px, py) => {
    const v = S.view, W = ui.canvas.clientWidth, H = ui.canvas.clientHeight;
    return [v.lonW + (px / W) * (v.lonE - v.lonW), v.latN - (py / H) * (v.latN - v.latS)];
  };
  const cellOf = (lon, lat) => {
    const i = ((Math.round(lon) % 360) + 360) % 360, j = Math.max(0, Math.min(180, Math.round(90 - lat)));
    return j * NLON + i;
  };

  // ----------------------------------------------------------------- render
  let renderToken = 0;
  const setLoading = (on) => ui.stage.classList.toggle("is-loading", on);

  async function render() {
    if (!IDX) return;
    const token = ++renderToken;
    const meta = IDX.vars[S.v];
    setLoading(true);
    let field, clim, uv = null;
    try {
      const vec = VEC.find(x => x.id === S.vec);
      const pair = vec && vec.id !== "none" ? IDX.vectors[vec.id] : null;
      [field, clim, uv] = await Promise.all([
        getYear(S.v, S.y),
        getClim(S.v),
        pair ? Promise.all([getYear(pair[0], S.y), getYear(pair[1], S.y),
                            S.anom ? getClim(pair[0]) : null, S.anom ? getClim(pair[1]) : null]) : null,
      ]);
    } catch (e) {
      if (token === renderToken) showError(e);
      return;
    } finally {
      if (token === renderToken) setLoading(false);
    }
    if (token !== renderToken) return;
    hideError();

    const m = S.m, o = m * N;
    const plane = new Float32Array(N);
    for (let k = 0; k < N; k++) plane[k] = S.anom ? field[o + k] - clim.mean[o + k] : field[o + k];
    lastPlane = { plane, field: field.subarray(o, o + N), mean: clim.mean.subarray(o, o + N), std: clim.std.subarray(o, o + N), meta };

    // colour scale
    let lo, hi;
    if (S.fit) {
      const vals = [];
      const v = S.view;
      for (let lat = Math.ceil(v.latS); lat <= Math.floor(v.latN); lat++)
        for (let lon = Math.ceil(v.lonW); lon <= Math.floor(v.lonE); lon++) {
          const x = plane[cellOf(lon, lat)];
          if (isFinite(x)) vals.push(x);
        }
      vals.sort((a, b) => a - b);
      if (vals.length > 10) { lo = vals[Math.floor(vals.length * 0.02)]; hi = vals[Math.floor(vals.length * 0.98)]; }
    }
    if (lo === undefined) [lo, hi] = S.anom ? meta.anomRange : meta.range;
    if (S.anom || meta.diverging) { const a = Math.max(Math.abs(lo), Math.abs(hi)) || 1; lo = -a; hi = a; }
    if (hi <= lo) hi = lo + meta.step * 10;
    lastScale = [lo, hi];
    const cmapName = S.anom ? meta.anomCmap : meta.cmap;

    drawMap(plane, lo, hi, lut(cmapName), uv);
    drawColorbar(lo, hi, cmapName, meta);
    updateTitle();
    updateReadout();
    drawPointChart(field, clim, meta);
    writeHash();
    prefetch();
  }

  // Country outlines as OPEN polylines: drop the antimeridian seams (vertical
  // edges at x = 0 / 1000 where world-geometry.js splits polygons) and any long
  // closing jump, which otherwise show up as stray straight lines once the map
  // is centred on the Pacific.
  function coastPaths(paths) {
    const seam = (x) => x < 0.05 || x > 999.95;
    return paths.map(({ d }) => {
      const P = new Path2D();
      for (const ring of d.split("M").filter(Boolean)) {
        const closed = /Z\s*$/.test(ring);
        const pts = ring.replace(/Z/g, "").split("L").map(t => t.split(",").map(Number));
        if (closed && pts.length > 2) pts.push(pts[0]);
        let pen = false;
        for (let i = 0; i < pts.length; i++) {
          const [x, y] = pts[i];
          if (i > 0) {
            const [px, py] = pts[i - 1];
            const jump = Math.hypot(x - px, y - py) > 25 || (seam(x) && seam(px) && Math.abs(x - px) < 0.1);
            if (jump) { pen = false; }
          }
          if (pen) P.lineTo(x, y); else { P.moveTo(x, y); pen = true; }
        }
      }
      return P;
    });
  }

  function drawMap(plane, lo, hi, LUT, uv) {
    const c = ui.canvas, ctx = c.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) {
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    }
    const v = S.view, sx = v.lonE - v.lonW, sy = v.latN - v.latS;

    // 1) field, bilinear in VALUE space, on an offscreen canvas at ≤1.5x
    const fr = Math.min(dpr, 1.5), fw = Math.max(1, Math.round(W * fr)), fh = Math.max(1, Math.round(H * fr));
    const off = ui.off || (ui.off = document.createElement("canvas"));
    off.width = fw; off.height = fh;
    const octx = off.getContext("2d");
    const img = octx.createImageData(fw, fh);
    const px = new Uint32Array(img.data.buffer);
    const I0 = new Int32Array(fw), I1 = new Int32Array(fw), TX = new Float32Array(fw);
    for (let x = 0; x < fw; x++) {
      const lon = v.lonW + (x + 0.5) / fw * sx;
      const fi = ((lon % 360) + 360) % 360, i0 = Math.floor(fi);
      I0[x] = i0; I1[x] = (i0 + 1) % NLON; TX[x] = fi - i0;
    }
    const k = 255 / (hi - lo);
    for (let y = 0; y < fh; y++) {
      const lat = v.latN - (y + 0.5) / fh * sy;
      const fj = Math.max(0, Math.min(180, 90 - lat)), j0 = Math.min(179, Math.floor(fj)), u = fj - j0;
      const r0 = j0 * NLON, r1 = (j0 + 1) * NLON, row = y * fw;
      for (let x = 0; x < fw; x++) {
        const t = TX[x];
        const a = plane[r0 + I0[x]], b = plane[r0 + I1[x]], c2 = plane[r1 + I0[x]], d = plane[r1 + I1[x]];
        let val;
        if (a === a && b === b && c2 === c2 && d === d) {
          val = (a * (1 - t) + b * t) * (1 - u) + (c2 * (1 - t) + d * t) * u;
        } else {                                            // coast: nearest finite neighbour
          const near = (u < 0.5 ? (t < 0.5 ? a : b) : (t < 0.5 ? c2 : d));
          if (near !== near) { px[row + x] = 0; continue; }
          val = near;
        }
        let ci = ((val - lo) * k) | 0;
        ci = ci < 0 ? 0 : ci > 255 ? 255 : ci;
        px[row + x] = LUT[ci];
      }
    }
    octx.putImageData(img, 0, 0);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = cssVar("--era5-land") || "#bbb";      // "no data" (land for SST)
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, c.width, c.height);

    // 2) stippling: |anomaly| ≥ 1.96 σ of the 1991-2020 year-to-year spread
    const ppd = c.width / sx;                               // device px per degree
    if (S.anom && S.stip && lastPlane) {
      const std = lastPlane.std, step = Math.max(1, Math.ceil((7 * dpr) / ppd));
      // each dot is black or white depending on the colour underneath it
      const dark = new Uint8Array(256);
      for (let i = 0; i < 256; i++) { const c = LUT[i]; dark[i] = (0.299 * (c & 255) + 0.587 * ((c >> 8) & 255) + 0.114 * ((c >> 16) & 255)) < 110 ? 1 : 0; }
      const kk = 255 / (hi - lo);
      const rr = Math.max(0.9, Math.min(1.8, ppd * 0.12)) * (dpr > 1 ? 1.2 : 1);
      for (let lat = Math.floor(v.latN / step) * step; lat >= v.latS; lat -= step) {
        if (lat > 90 || lat < -90) continue;
        for (let lon = Math.ceil(v.lonW / step) * step; lon <= v.lonE; lon += step) {
          const ci = cellOf(lon, lat), a = plane[ci], s = std[ci];
          if (a === a && s > 0 && Math.abs(a) >= 1.96 * s) {
            const X = (lon - v.lonW) * ppd, Y = (v.latN - lat) * ppd;
            let ci2 = ((a - lo) * kk) | 0; ci2 = ci2 < 0 ? 0 : ci2 > 255 ? 255 : ci2;
            ctx.fillStyle = dark[ci2] ? "rgba(255,255,255,.85)" : "rgba(10,12,16,.6)";
            ctx.beginPath(); ctx.arc(X, Y, rr, 0, 6.2832); ctx.fill();
          }
        }
      }
    }

    // 3) coastlines (Natural Earth, equirectangular 1000x500 from world-geometry.js)
    if (!ui.coast && window.WORLD_PATHS) ui.coast = coastPaths(window.WORLD_PATHS);
    if (ui.coast) {
      const a = 0.36 * c.width / sx, dd = 0.36 * c.height / sy;
      ctx.strokeStyle = cssVar("--era5-coast") || "rgba(0,0,0,.6)";
      ctx.lineJoin = "round";
      for (const shift of [-360, 0, 360]) {
        const lw = v.lonW - shift;
        if (lw > 180 || lw + sx < -180) continue;           // this copy of the world is off-screen
        ctx.setTransform(a, 0, 0, dd, (-180 - lw) * c.width / sx, (v.latN - 90) * c.height / sy);
        ctx.lineWidth = 0.9 * dpr / a;
        for (const p of ui.coast) ctx.stroke(p);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    // 4) wind arrows
    if (uv) {
      const [U, V, CU, CV] = uv, o = S.m * N;
      const vec = VEC.find(x => x.id === S.vec);
      const ref = S.anom ? vec.ref / 3 : vec.ref;
      const step = Math.max(1, Math.ceil((30 * dpr) / ppd)), len = step * ppd * 0.9;
      ctx.lineCap = "round";
      const arrows = [];
      for (let lat = Math.floor(v.latN / step) * step; lat >= v.latS; lat -= step) {
        if (lat > 88 || lat < -88) continue;
        for (let lon = Math.ceil(v.lonW / step) * step; lon <= v.lonE; lon += step) {
          const ci = cellOf(lon, lat);
          let uu = U[o + ci], vv = V[o + ci];
          if (S.anom && CU) { uu -= CU.mean[o + ci]; vv -= CV.mean[o + ci]; }
          if (!(uu === uu && vv === vv)) continue;
          const sp = Math.hypot(uu, vv);
          if (sp < 1e-3) continue;
          const L2 = Math.min(len, len * sp / ref);
          const X = (lon - v.lonW) * ppd, Y = (v.latN - lat) * ppd;
          arrows.push([X, Y, X + uu / sp * L2, Y - vv / sp * L2, L2]);
        }
      }
      for (const pass of [0, 1]) {                        // halo, then arrow
        ctx.strokeStyle = pass ? "rgba(20,24,31,.9)" : "rgba(255,255,255,.75)";
        ctx.lineWidth = (pass ? 1.1 : 2.8) * dpr;
        for (const [x0, y0, x1, y1, L2] of arrows) {
          const h = Math.min(5 * dpr, L2 * 0.4), ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath();
          ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
          ctx.moveTo(x1 - h * Math.cos(ang - 0.45), y1 - h * Math.sin(ang - 0.45));
          ctx.lineTo(x1, y1);
          ctx.lineTo(x1 - h * Math.cos(ang + 0.45), y1 - h * Math.sin(ang + 0.45));
          ctx.stroke();
        }
      }
      ui.vecKey.hidden = false;
      ui.vecKey.textContent = `→ ${fmt(ref, 1)} m s⁻¹${S.anom ? (lang() === "es" ? " (anomalía)" : " (anomaly)") : ""}`;
    } else {
      ui.vecKey.hidden = true;
    }

    // 5) picked point
    if (S.point) {
      const [lon, lat] = S.point;
      for (const shift of [-360, 0, 360]) {
        const X = (lon + shift - v.lonW) * ppd, Y = (v.latN - lat) * ppd;
        if (X < -10 || X > c.width + 10) continue;
        ctx.lineWidth = 2 * dpr; ctx.strokeStyle = "#fff";
        ctx.beginPath(); ctx.arc(X, Y, 6 * dpr, 0, 6.2832); ctx.stroke();
        ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = "#14181f";
        ctx.beginPath(); ctx.arc(X, Y, 6 * dpr, 0, 6.2832); ctx.stroke();
      }
    }
  }

  function drawColorbar(lo, hi, cmapName, meta) {
    const c = ui.bar, ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr);
    const L2 = lut(cmapName), img = ctx.createImageData(c.width, 1), p = new Uint32Array(img.data.buffer);
    for (let x = 0; x < c.width; x++) p[x] = L2[Math.min(255, Math.floor(x / c.width * 256))];
    for (let y = 0; y < c.height; y++) ctx.putImageData(img, 0, y);
    const step = niceStep(hi - lo);
    ui.ticks.innerHTML = "";
    for (let t = Math.ceil(lo / step) * step; t <= hi + 1e-9; t += step) {
      const s = document.createElement("span");
      s.style.left = ((t - lo) / (hi - lo) * 100) + "%";
      s.textContent = fmt(t, step);
      ui.ticks.append(s);
    }
    const what = S.anom
      ? (lang() === "es" ? `anomalía respecto a ${IDX.clim[0]}–${IDX.clim[1]}` : `anomaly vs ${IDX.clim[0]}–${IDX.clim[1]}`)
      : "";
    ui.units.textContent = `${meta.units}${what ? " · " + what : ""}${S.fit ? (lang() === "es" ? " · escala ajustada a la vista" : " · scale fitted to view") : ""}`;
  }

  function updateTitle() {
    const meta = IDX.vars[S.v];
    ui.title.textContent = `${tr(meta.label)} · ${MONTHS_LONG[lang()][S.m]} ${S.y}${S.anom ? (lang() === "es" ? " · anomalía" : " · anomaly") : ""}`;
  }

  // ---------------------------------------------------------- hover readout
  let hoverLL = null;
  function updateReadout() {
    if (!lastPlane) return;
    const ll = hoverLL || S.point;
    if (!ll) {
      ui.readout.textContent = lang() === "es"
        ? "Pasa el cursor (o toca) el mapa para ver valores; haz clic para fijar un punto y ver su ciclo anual."
        : "Hover (or tap) the map for values; click to pin a point and see its seasonal cycle.";
      return;
    }
    const [lon, lat] = ll, ci = cellOf(lon, lat), m = lastPlane.meta;
    const f = lastPlane.field[ci], mu = lastPlane.mean[ci], sd = lastPlane.std[ci];
    const LON = ((Math.round(lon) + 540) % 360) - 180, LAT = Math.round(lat);
    const pos = `${Math.abs(LAT)}°${LAT >= 0 ? "N" : "S"}, ${Math.abs(LON)}°${LON >= 0 ? "E" : "W"}`;
    if (!isFinite(f)) { ui.readout.textContent = `${pos} · ${lang() === "es" ? "sin dato" : "no data"}`; return; }
    const an = f - mu, z = sd > 0 ? an / sd : NaN;
    const es = lang() === "es";
    ui.readout.innerHTML = "";
    const b = (t) => { const e = document.createElement("b"); e.textContent = t; return e; };
    ui.readout.append(
      pos, " · ", b(`${fmt(f, m.step)} ${m.units}`),
      ` · ${es ? "clim." : "clim."} ${IDX.clim[0]}–${IDX.clim[1]}: ${fmt(mu, m.step)}`,
      " · ", es ? "anomalía " : "anomaly ", b(`${an >= 0 ? "+" : ""}${fmt(an, m.step)}`),
      isFinite(z) ? ` (${z >= 0 ? "+" : ""}${z.toFixed(1)}σ)` : "",
    );
  }

  // ---------------------------------------------------- point seasonal cycle
  function drawPointChart(field, clim, meta) {
    const box = ui.point;
    if (!S.point) { box.hidden = true; return; }
    box.hidden = false;
    const ci = cellOf(S.point[0], S.point[1]);
    const yr = [], mu = [], sd = [];
    for (let m = 0; m < 12; m++) { yr.push(field[m * N + ci]); mu.push(clim.mean[m * N + ci]); sd.push(clim.std[m * N + ci]); }
    const all = yr.concat(mu.map((x, i) => x + sd[i]), mu.map((x, i) => x - sd[i])).filter(isFinite);
    const svg = ui.pointSvg;
    svg.innerHTML = "";
    const LON = ((Math.round(S.point[0]) + 540) % 360) - 180, LAT = Math.round(S.point[1]);
    ui.pointTitle.textContent = `${Math.abs(LAT)}°${LAT >= 0 ? "N" : "S"}, ${Math.abs(LON)}°${LON >= 0 ? "E" : "W"} · ${tr(meta.label)} (${meta.units}) · ${S.y} ${lang() === "es" ? "vs" : "vs"} ${IDX.clim[0]}–${IDX.clim[1]} ± σ`;
    if (!all.length) return;
    let lo = Math.min(...all), hi = Math.max(...all);
    if (hi - lo < meta.step * 10) { hi += meta.step * 5; lo -= meta.step * 5; }
    // viewBox in real CSS pixels so 11-px labels stay 11 px at any width
    const W = Math.max(300, Math.round(svg.getBoundingClientRect().width || box.clientWidth - 28 || 600)), H = 150, pl = 44, pr = 10, pt = 10, pb = 22;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const X = (m) => pl + m * (W - pl - pr) / 11, Y = (val) => pt + (hi - val) / (hi - lo) * (H - pt - pb);
    const ns = "http://www.w3.org/2000/svg", mk = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
    const step = niceStep(hi - lo, 4);
    for (let t = Math.ceil(lo / step) * step; t <= hi; t += step) {
      mk("line", { x1: pl, x2: W - pr, y1: Y(t), y2: Y(t), class: "era5-grid" });
      mk("text", { x: pl - 6, y: Y(t) + 4, "text-anchor": "end", class: "era5-tick" }).textContent = fmt(t, step);
    }
    MONTHS[lang()].forEach((n, m) => mk("text", { x: X(m), y: H - 6, "text-anchor": "middle", class: "era5-tick" + (m === S.m ? " is-on" : "") }).textContent = n);
    let band = "";
    for (let m = 0; m < 12; m++) if (isFinite(mu[m])) band += `${band ? "L" : "M"}${X(m)},${Y(mu[m] + sd[m])}`;
    for (let m = 11; m >= 0; m--) if (isFinite(mu[m])) band += `L${X(m)},${Y(mu[m] - sd[m])}`;
    if (band) mk("path", { d: band + "Z", class: "era5-band" });
    const line = (arr, cls) => { let d = ""; arr.forEach((x, m) => { if (isFinite(x)) d += `${d ? "L" : "M"}${X(m)},${Y(x)}`; }); if (d) mk("path", { d, class: cls }); };
    line(mu, "era5-clim");
    line(yr, "era5-year");
    yr.forEach((x, m) => { if (isFinite(x)) mk("circle", { cx: X(m), cy: Y(x), r: m === S.m ? 4.5 : 2.6, class: "era5-dot" + (m === S.m ? " is-on" : "") }); });
  }

  // --------------------------------------------------------------- prefetch
  function prefetch() {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 300));
    idle(() => {
      [S.y + 1, S.y - 1].forEach(y => { if (y >= IDX.years[0] && y <= IDX.years[1]) getYear(S.v, y).catch(() => {}); });
    });
  }

  // ------------------------------------------------------------- URL state
  function writeHash() {
    const h = new URLSearchParams({
      v: S.v, y: S.y, m: S.m + 1, a: S.anom ? 1 : 0, s: S.stip ? 1 : 0, w: S.vec, r: S.region, f: S.fit ? 1 : 0,
    });
    const v = S.view;
    if (S.region === "custom") h.set("box", [v.lonW, v.lonE, v.latN, v.latS].map(x => x.toFixed(1)).join(","));
    if (S.point) h.set("p", S.point.map(x => Math.round(x)).join(","));
    history.replaceState(null, "", "#" + h.toString());
  }
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("v") && IDX.vars[h.get("v")]) S.v = h.get("v");
    const y = +h.get("y"); if (y >= IDX.years[0] && y <= IDX.years[1]) S.y = y;
    const m = +h.get("m"); if (m >= 1 && m <= 12) S.m = m - 1;
    if (h.has("a")) S.anom = h.get("a") === "1";
    if (h.has("s")) S.stip = h.get("s") === "1";
    if (VEC.some(x => x.id === h.get("w"))) S.vec = h.get("w");
    if (h.has("f")) S.fit = h.get("f") === "1";
    if (REGIONS.some(x => x.id === h.get("r"))) S.region = h.get("r");
    if (h.get("r") === "custom" && h.get("box")) {
      const b = h.get("box").split(",").map(Number);
      if (b.length === 4 && b.every(isFinite)) { S.region = "custom"; S.box = b; }   // applied once the canvas exists
    }
    if (h.get("p")) { const p = h.get("p").split(",").map(Number); if (p.length === 2 && p.every(isFinite)) S.point = p; }
  }

  // ------------------------------------------------------------------- UI
  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    [].concat(kids).forEach(c => c != null && n.append(c));
    return n;
  };

  function buildUI() {
    root.innerHTML = "";
    ui.varSel = el("select", { class: "era5-select", id: "era5-var", onchange: (e) => { S.v = e.target.value; render(); } });
    ui.modeBtns = ["value", "anom"].map(md => el("button", {
      type: "button", class: "era5-seg", "data-mode": md,
      onclick: () => { S.anom = md === "anom"; syncControls(); render(); },
    }));
    ui.stip = el("input", { type: "checkbox", id: "era5-stip", onchange: (e) => { S.stip = e.target.checked; render(); } });
    ui.stipLbl = el("label", { for: "era5-stip", class: "era5-check" });
    ui.vecSel = el("select", { class: "era5-select", id: "era5-vec", onchange: (e) => { S.vec = e.target.value; render(); } });
    ui.regSel = el("select", { class: "era5-select", id: "era5-reg", onchange: (e) => { setRegion(e.target.value); } });
    ui.fit = el("input", { type: "checkbox", id: "era5-fit", onchange: (e) => { S.fit = e.target.checked; render(); } });
    ui.fitLbl = el("label", { for: "era5-fit", class: "era5-check" });
    ui.pngBtn = el("button", { type: "button", class: "btn btn--ghost era5-small", onclick: downloadPNG });
    ui.linkBtn = el("button", { type: "button", class: "btn btn--ghost era5-small", onclick: copyLink });

    ui.lblVar = el("label", { for: "era5-var", class: "era5-label" });
    ui.lblShow = el("div", { class: "era5-label" });
    ui.lblReg = el("label", { for: "era5-reg", class: "era5-label" });
    ui.lblVec = el("label", { for: "era5-vec", class: "era5-label" });

    const side = el("div", { class: "era5__side" }, [
      el("div", { class: "era5-field" }, [ui.lblVar, ui.varSel]),
      el("div", { class: "era5-field" }, [ui.lblShow, el("div", { class: "era5-segs", role: "group" }, ui.modeBtns),
        el("div", { class: "era5-checkrow" }, [ui.stip, ui.stipLbl])]),
      el("div", { class: "era5-field" }, [ui.lblReg, ui.regSel, el("div", { class: "era5-checkrow" }, [ui.fit, ui.fitLbl])]),
      el("div", { class: "era5-field" }, [ui.lblVec, ui.vecSel]),
      el("div", { class: "era5-field era5-actions" }, [ui.pngBtn, ui.linkBtn]),
    ]);

    // map stage
    ui.canvas = el("canvas", { class: "era5__map", role: "img", tabindex: "0" });
    ui.err = el("div", { class: "era5__error", hidden: "" });
    ui.vecKey = el("div", { class: "era5__veckey", hidden: "" });
    ui.box = el("div", { class: "era5__box", hidden: "" });
    const zb = (txt, title, fn) => el("button", { type: "button", title, "aria-label": title, onclick: fn }, txt);
    ui.zoom = el("div", { class: "era5__zoom" }, [
      zb("+", "Zoom in", () => zoomAt(1.6)), zb("−", "Zoom out", () => zoomAt(1 / 1.6)),
      zb("⟲", "Reset view", () => setRegion(S.region === "custom" ? "global" : S.region)),
    ]);
    ui.stage = el("div", { class: "era5__stage" }, [ui.canvas, ui.box, ui.vecKey, ui.zoom, ui.err, el("div", { class: "era5__spinner" })]);
    ui.title = el("div", { class: "era5__title" });

    // colour bar
    ui.bar = el("canvas", { class: "era5__barcanvas" });
    ui.ticks = el("div", { class: "era5__ticks" });
    ui.units = el("div", { class: "era5__units" });

    // time controls
    ui.prev = el("button", { type: "button", class: "era5-icon", onclick: () => stepTime(-1) }, "‹");
    ui.next = el("button", { type: "button", class: "era5-icon", onclick: () => stepTime(1) }, "›");
    ui.play = el("button", { type: "button", class: "era5-play", onclick: togglePlay });
    ui.playBy = el("select", { class: "era5-select era5-select--small", onchange: (e) => { S.playBy = e.target.value; } });
    ui.year = el("input", { type: "range", class: "era5-year", min: IDX.years[0], max: IDX.years[1], step: 1,
      oninput: (e) => { S.y = +e.target.value; ui.yearOut.textContent = S.y; render(); } });
    ui.yearOut = el("output", { class: "era5-yearout" });
    ui.months = el("div", { class: "era5-months", role: "group" }, MONTHS.en.map((_, m) => el("button", {
      type: "button", class: "era5-month", onclick: () => { S.m = m; syncControls(); render(); },
    })));
    const time = el("div", { class: "era5__time" }, [
      el("div", { class: "era5-yearrow" }, [ui.prev, ui.play, ui.next, ui.yearOut, ui.year, ui.playBy]),
      ui.months,
    ]);

    ui.readout = el("div", { class: "era5__readout", "aria-live": "polite" });
    ui.pointTitle = el("div", { class: "era5__pointtitle" });
    ui.pointSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    ui.pointSvg.setAttribute("class", "era5__pointsvg");
    ui.point = el("div", { class: "era5__point", hidden: "" }, [
      el("div", { class: "era5__pointhead" }, [ui.pointTitle,
        el("button", { type: "button", class: "era5-icon", "aria-label": "Close", onclick: () => { S.point = null; render(); } }, "×")]),
      ui.pointSvg,
    ]);

    const main = el("div", { class: "era5__main" }, [
      ui.title, ui.stage,
      el("div", { class: "era5__bar" }, [ui.bar, ui.ticks, ui.units]),
      time, ui.readout, ui.point,
    ]);
    root.append(side, main);
    wireMap();
    syncLabels();
  }

  function syncLabels() {
    const es = lang() === "es";
    ui.lblVar.textContent = es ? "Variable" : "Variable";
    ui.lblShow.textContent = es ? "Mostrar" : "Show";
    ui.lblReg.textContent = es ? "Región" : "Region";
    ui.lblVec.textContent = es ? "Capa de viento" : "Wind overlay";
    ui.modeBtns[0].textContent = es ? "Valor" : "Value";
    ui.modeBtns[1].textContent = es ? "Anomalía" : "Anomaly";
    ui.stipLbl.textContent = es ? "Punteado donde |anomalía| ≥ 1.96σ" : "Stipple where |anomaly| ≥ 1.96σ";
    ui.fitLbl.textContent = es ? "Ajustar colores a la vista" : "Fit colours to the view";
    ui.pngBtn.textContent = es ? "Descargar PNG" : "Download PNG";
    ui.linkBtn.textContent = es ? "Copiar enlace" : "Copy link";
    ui.play.setAttribute("aria-label", es ? "Reproducir" : "Play");
    ui.prev.setAttribute("aria-label", es ? "Anterior" : "Previous");
    ui.next.setAttribute("aria-label", es ? "Siguiente" : "Next");
    ui.year.setAttribute("aria-label", es ? "Año" : "Year");
    ui.canvas.setAttribute("aria-label", es ? "Mapa de ERA5" : "ERA5 map");
    // variable list grouped by level
    ui.varSel.innerHTML = "";
    const groups = {};
    for (const [id, mta] of Object.entries(IDX.vars)) (groups[mta.group] = groups[mta.group] || []).push([id, mta]);
    const gname = { Surface: L("Surface & column", "Superficie y columna"), "850 hPa": L("850 hPa (low levels)", "850 hPa (niveles bajos)"),
      "Mid levels": L("Mid levels", "Niveles medios"), "200 hPa": L("200 hPa (upper levels)", "200 hPa (niveles altos)") };
    for (const [g, items] of Object.entries(groups)) {
      const og = el("optgroup", { label: tr(gname[g]) || g });
      items.forEach(([id, mta]) => og.append(el("option", { value: id }, tr(mta.label))));
      ui.varSel.append(og);
    }
    ui.vecSel.innerHTML = "";
    VEC.forEach(x => ui.vecSel.append(el("option", { value: x.id }, tr(x.label))));
    ui.regSel.innerHTML = "";
    REGIONS.forEach(x => ui.regSel.append(el("option", { value: x.id }, tr(x.label))));
    ui.regSel.append(el("option", { value: "custom", disabled: "" }, es ? "Vista personalizada" : "Custom view"));
    ui.playBy.innerHTML = "";
    ui.playBy.append(el("option", { value: "month" }, es ? "animar meses" : "animate months"),
                     el("option", { value: "year" }, es ? "animar años" : "animate years"));
    [...ui.months.children].forEach((b, m) => { b.textContent = MONTHS[lang()][m]; });
    syncControls();
  }

  function syncControls() {
    ui.varSel.value = S.v;
    ui.vecSel.value = S.vec;
    ui.regSel.value = S.region;
    ui.fit.checked = S.fit;
    ui.stip.checked = S.stip;
    ui.stip.disabled = !S.anom;
    ui.stip.parentElement.classList.toggle("is-off", !S.anom);
    ui.modeBtns.forEach(b => b.setAttribute("aria-pressed", String((b.dataset.mode === "anom") === S.anom)));
    ui.year.value = S.y; ui.yearOut.textContent = S.y;
    ui.playBy.value = S.playBy;
    [...ui.months.children].forEach((b, m) => b.setAttribute("aria-pressed", String(m === S.m)));
    ui.play.textContent = S.playing ? "❚❚" : "▶";
  }

  function setRegion(id) {
    S.region = id;
    S.view = regionView(id);
    S.fit = !["global", "pacific"].includes(id);       // regional presets: colours fitted to the region
    syncControls();
    render();
  }

  function stepTime(d) {
    if (S.playBy === "year" && S.playing) {
      S.y = S.y + d > IDX.years[1] ? IDX.years[0] : S.y + d < IDX.years[0] ? IDX.years[1] : S.y + d;
    } else {
      S.m += d;
      if (S.m > 11) { S.m = 0; S.y = S.y < IDX.years[1] ? S.y + 1 : IDX.years[0]; }
      if (S.m < 0) { S.m = 11; S.y = S.y > IDX.years[0] ? S.y - 1 : IDX.years[1]; }
    }
    syncControls();
    return render();
  }
  function togglePlay() {
    S.playing = !S.playing;
    syncControls();
    clearTimeout(playTimer);
    const tick = async () => {
      if (!S.playing) return;
      if (S.playBy === "year") { S.y = S.y >= IDX.years[1] ? IDX.years[0] : S.y + 1; syncControls(); await render(); }
      else await stepTime(1);
      playTimer = setTimeout(tick, S.playBy === "year" ? 650 : 520);
    };
    if (S.playing) tick();
  }

  // ------------------------------------------------------ map interactions
  function zoomAt(f, cx, cy) {
    const W = ui.canvas.clientWidth, H = ui.canvas.clientHeight, v = S.view;
    const fx = cx == null ? 0.5 : cx / W, fy = cy == null ? 0.5 : cy / H;
    const [lon, lat] = [v.lonW + fx * (v.lonE - v.lonW), v.latN - fy * (v.latN - v.latS)];
    const sx = Math.min(360, Math.max(6, (v.lonE - v.lonW) / f));
    const sy = sx * H / W;
    S.view = clampView({ lonW: lon - fx * sx, lonE: lon + (1 - fx) * sx, latN: lat + fy * sy, latS: lat - (1 - fy) * sy });
    S.region = "custom";
    syncControls();
    render();
  }

  function wireMap() {
    const c = ui.canvas, pts = new Map();
    let mode = null, sx = 0, sy = 0, v0 = null, moved = false, d0 = 0, boxStart = null;
    const rel = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pts.set(e.pointerId, rel(e));
      try { c.setPointerCapture(e.pointerId); } catch {}
      moved = false;
      if (pts.size === 2) {
        const [a, b] = [...pts.values()]; mode = "pinch"; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; v0 = { ...S.view };
      } else if (e.shiftKey) {
        mode = "box"; boxStart = rel(e);
      } else {
        mode = "pan"; [sx, sy] = rel(e); v0 = { ...S.view };
      }
    });
    c.addEventListener("pointermove", (e) => {
      const p = rel(e);
      if (!pts.has(e.pointerId)) {                       // plain hover
        if (e.pointerType === "mouse") { hoverLL = toLonLat(p[0], p[1]); updateReadout(); }
        return;
      }
      pts.set(e.pointerId, p);
      const W = c.clientWidth, H = c.clientHeight;
      if (mode === "pinch" && pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        const sxx = Math.min(360, Math.max(6, (v0.lonE - v0.lonW) * d0 / d)), syy = sxx * H / W;
        const cxl = (v0.lonW + v0.lonE) / 2, cyl = (v0.latN + v0.latS) / 2;
        S.view = clampView({ lonW: cxl - sxx / 2, lonE: cxl + sxx / 2, latN: cyl + syy / 2, latS: cyl - syy / 2 });
        S.region = "custom"; moved = true; scheduleRender();
      } else if (mode === "pan") {
        const dx = p[0] - sx, dy = p[1] - sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        if (!moved) return;
        const kx = (v0.lonE - v0.lonW) / W, ky = (v0.latN - v0.latS) / H;
        S.view = clampView({ lonW: v0.lonW - dx * kx, lonE: v0.lonE - dx * kx, latN: v0.latN + dy * ky, latS: v0.latS + dy * ky });
        S.region = "custom"; scheduleRender();
      } else if (mode === "box") {
        moved = true;
        const x0 = Math.min(boxStart[0], p[0]), y0 = Math.min(boxStart[1], p[1]);
        Object.assign(ui.box.style, { left: x0 + "px", top: y0 + "px", width: Math.abs(p[0] - boxStart[0]) + "px", height: Math.abs(p[1] - boxStart[1]) + "px" });
        ui.box.hidden = false;
      }
    });
    const end = (e) => {
      const p = rel(e);
      if (mode === "box" && boxStart) {
        ui.box.hidden = true;
        const [l0, t0] = toLonLat(Math.min(boxStart[0], p[0]), Math.min(boxStart[1], p[1]));
        const [l1, t1] = toLonLat(Math.max(boxStart[0], p[0]), Math.max(boxStart[1], p[1]));
        if (Math.abs(p[0] - boxStart[0]) > 8 && Math.abs(p[1] - boxStart[1]) > 8) {
          setAspect(t0 - t1, l1 - l0);
          S.view = fitView(l0, l1, t0, t1); S.region = "custom"; S.fit = true; syncControls(); render();
        }
        boxStart = null;
      } else if (!moved && mode === "pan" && pts.size === 1) {     // a click/tap: pin the point
        S.point = toLonLat(p[0], p[1]);
        if (e.pointerType !== "mouse") hoverLL = null;
        render();
      } else if (moved) {
        syncControls();
      }
      pts.delete(e.pointerId);
      if (!pts.size) mode = null;
    };
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); if (!pts.size) mode = null; ui.box.hidden = true; });
    c.addEventListener("pointerleave", () => { hoverLL = null; updateReadout(); });
    c.addEventListener("dblclick", (e) => { const p = rel(e); zoomAt(1.8, p[0], p[1]); });
    c.addEventListener("wheel", (e) => {
      if (!e.ctrlKey && !e.metaKey) return;                  // plain wheel scrolls the page
      e.preventDefault();
      const p = rel(e);
      zoomAt(Math.exp(-e.deltaY * 0.01), p[0], p[1]);
    }, { passive: false });
    c.addEventListener("keydown", (e) => {
      const map = { ArrowLeft: () => stepTime(-1), ArrowRight: () => stepTime(1), "+": () => zoomAt(1.5), "-": () => zoomAt(1 / 1.5) };
      if (map[e.key]) { e.preventDefault(); map[e.key](); }
    });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => {
      S.view = S.region === "custom" ? clampView(S.view) : regionView(S.region); render(); }, 150); });
  }
  let raf = 0;
  const scheduleRender = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };

  // ---------------------------------------------------------------- export
  function downloadPNG() {
    const c = ui.canvas, dpr = c.width / c.clientWidth;
    const pad = Math.round(16 * dpr), head = Math.round(34 * dpr), foot = Math.round(58 * dpr);
    const out = document.createElement("canvas");
    out.width = c.width + 2 * pad; out.height = c.height + head + foot;
    const x = out.getContext("2d");
    x.fillStyle = "#ffffff"; x.fillRect(0, 0, out.width, out.height);
    x.fillStyle = "#14181f"; x.font = `${Math.round(15 * dpr)}px Inter, Helvetica, Arial, sans-serif`;
    x.fillText(ui.title.textContent, pad, Math.round(23 * dpr));
    x.drawImage(c, pad, head);
    const by = head + c.height + Math.round(10 * dpr), bh = Math.round(12 * dpr);
    x.drawImage(ui.bar, pad, by, c.width, bh);
    x.font = `${Math.round(11 * dpr)}px Inter, Helvetica, Arial, sans-serif`;
    x.fillStyle = "#3a4250";
    [...ui.ticks.children].forEach(s => {
      const f = parseFloat(s.style.left) / 100, tw = x.measureText(s.textContent).width;
      x.fillText(s.textContent, Math.min(out.width - pad - tw, Math.max(pad, pad + f * c.width - tw / 2)), by + bh + Math.round(14 * dpr));
    });
    x.fillText(`${ui.units.textContent}  ·  ERA5 (Copernicus/ECMWF) monthly means via NSF NCAR GDEX  ·  langosmon.github.io/era5.html`, pad, by + bh + Math.round(32 * dpr));
    out.toBlob((b) => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b);
      a.download = `era5_${S.v}_${S.y}-${String(S.m + 1).padStart(2, "0")}${S.anom ? "_anom" : ""}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  }
  function copyLink() {
    writeHash();
    const done = () => { const t = ui.linkBtn.textContent; ui.linkBtn.textContent = lang() === "es" ? "¡Copiado!" : "Copied!"; setTimeout(() => syncLabels(), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  }

  // -------------------------------------------------------------- errors
  function showError(e) {
    console.error(e);
    ui.err.hidden = false;
    ui.err.textContent = lang() === "es"
      ? "No se pudieron cargar los datos. Revisa tu conexión e inténtalo de nuevo."
      : "Couldn't load the data. Check your connection and try again.";
  }
  function hideError() { ui.err.hidden = true; }

  // ---------------------------------------------------------------- boot
  async function boot() {
    root = document.getElementById("era5-app");
    if (!root) return;
    if (!("DecompressionStream" in window)) {
      root.textContent = "This explorer needs a current browser (Safari 16.4+, Chrome 80+, Firefox 113+).";
      return;
    }
    try {
      const r = await fetch(DATA + "index.json");
      if (!r.ok) throw new Error(r.status);
      IDX = await r.json();
    } catch (e) {
      root.textContent = "The map data could not be loaded right now. Please try again later.";
      console.error(e);
      return;
    }
    if (!IDX.vars[S.v]) S.v = Object.keys(IDX.vars)[0];
    readHash();
    buildUI();
    if (S.box) setAspect(S.box[2] - S.box[3], S.box[1] - S.box[0]);
    S.view = S.box ? fitView(S.box[0], S.box[1], S.box[2], S.box[3]) : regionView(S.region);
    delete S.box;
    syncControls();
    render();
    // a pasted/edited link in an open tab (writeHash uses replaceState, which doesn't fire this)
    window.addEventListener("hashchange", () => {
      readHash();
      if (S.box) setAspect(S.box[2] - S.box[3], S.box[1] - S.box[0]);
      S.view = S.box ? fitView(S.box[0], S.box[1], S.box[2], S.box[3]) : regionView(S.region);
      delete S.box;
      syncControls();
      render();
    });
    document.addEventListener("langchange", () => { syncLabels(); render(); });
    document.addEventListener("themechange", () => render());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
