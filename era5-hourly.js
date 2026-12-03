// ============================================================================
// era5-hourly.js — the ERA5 hourly explorer on era5-hourly.html.
//
// No server of our own: the browser reads ERA5 straight from Google's
// Analysis-Ready Cloud-Optimized copy (ARCO-ERA5, a public Zarr store) through
// the Cloud Storage JSON endpoint, which allows cross-origin reads. Each
// hourly global map of one variable is one ~2 MB chunk at 0.25°, decoded in
// the browser (blosc-lz4.js) and drawn on a canvas. Coverage: 1940 to about a
// week ago.
// ============================================================================
(function () {
  "use strict";

  const STORE = "ar/full_37-1h-0p25deg-chunk-1.zarr-v3";
  const chunkURL = (key) => "https://storage.googleapis.com/download/storage/v1/b/gcp-public-data-arco-era5/o/" +
    encodeURIComponent(`${STORE}/${key}`) + "?alt=media";
  const NLAT = 721, NLON = 1440, RES = 0.25, N = NLAT * NLON;
  const T0 = Date.UTC(1900, 0, 1);                       // time index = hours since 1900-01-01
  const FIRST = Date.UTC(1940, 0, 1);

  const L = (en, es) => ({ en, es });
  // id, ARCO source arrays, transform to display units, default range, colour map
  const VARS = [
    { id: "precip", src: ["total_precipitation"], label: L("Precipitation (past hour)", "Precipitación (última hora)"), units: "mm/h", f: a => a * 1000, range: [0, 12], cmap: "rain", sqrt: true, group: "rain" },
    { id: "olr", src: ["top_net_thermal_radiation"], label: L("Outgoing longwave radiation (OLR)", "Radiación de onda larga saliente (OLR)"), units: "W m⁻²", f: a => -a / 3600, range: [90, 320], cmap: "olr", group: "rain" },
    { id: "tcc", src: ["total_cloud_cover"], label: L("Total cloud cover", "Nubosidad total"), units: "%", f: a => a * 100, range: [0, 100], cmap: "clouds", group: "rain" },
    { id: "tcwv", src: ["total_column_water_vapour"], label: L("Total column water vapour", "Vapor de agua en la columna"), units: "mm", range: [0, 70], cmap: "YlGnBu", group: "moist" },
    { id: "ivt", src: ["vertical_integral_of_eastward_water_vapour_flux", "vertical_integral_of_northward_water_vapour_flux"], speed: true, label: L("Integrated vapour transport (IVT)", "Transporte integrado de vapor (IVT)"), units: "kg m⁻¹ s⁻¹", range: [0, 1000], cmap: "YlOrRd", group: "moist" },
    { id: "cape", src: ["convective_available_potential_energy"], label: L("CAPE", "CAPE"), units: "J kg⁻¹", range: [0, 4000], cmap: "magma", group: "moist" },
    { id: "msl", src: ["mean_sea_level_pressure"], label: L("Mean sea-level pressure", "Presión a nivel del mar"), units: "hPa", f: a => a / 100, range: [970, 1035], cmap: "cividis", group: "dyn" },
    { id: "wspd10", src: ["10m_u_component_of_wind", "10m_v_component_of_wind"], speed: true, label: L("10-m wind speed", "Rapidez del viento a 10 m"), units: "m s⁻¹", range: [0, 30], cmap: "speed", group: "dyn" },
    { id: "gust", src: ["instantaneous_10m_wind_gust"], label: L("10-m wind gust", "Ráfaga de viento a 10 m"), units: "m s⁻¹", range: [0, 45], cmap: "magma", group: "dyn" },
    { id: "t2m", src: ["2m_temperature"], label: L("2-m temperature", "Temperatura a 2 m"), units: "°C", f: a => a - 273.15, range: [-35, 40], cmap: "thermal", group: "temp" },
    { id: "d2m", src: ["2m_dewpoint_temperature"], label: L("2-m dewpoint", "Punto de rocío a 2 m"), units: "°C", f: a => a - 273.15, range: [-30, 28], cmap: "thermal", group: "temp" },
    { id: "sst", src: ["sea_surface_temperature"], label: L("Sea-surface temperature", "Temperatura superficial del mar"), units: "°C", f: a => a - 273.15, range: [-2, 32], cmap: "thermal", group: "temp" },
  ];
  const GROUPS = { rain: L("Rain & clouds", "Lluvia y nubes"), moist: L("Moisture & instability", "Humedad e inestabilidad"),
                   dyn: L("Pressure & wind", "Presión y viento"), temp: L("Temperature", "Temperatura") };
  const VEC = [
    { id: "none", label: L("No arrows", "Sin flechas") },
    { id: "wind", label: L("10-m wind arrows", "Flechas de viento a 10 m"), src: ["10m_u_component_of_wind", "10m_v_component_of_wind"], ref: 10, unit: "m s⁻¹" },
    { id: "ivt", label: L("IVT arrows", "Flechas de IVT"), src: ["vertical_integral_of_eastward_water_vapour_flux", "vertical_integral_of_northward_water_vapour_flux"], ref: 400, unit: "kg m⁻¹ s⁻¹" },
  ];
  const REGIONS = [
    { id: "global",   label: L("Global", "Global"), lon: [-180, 180], lat: [90, -90] },
    { id: "pacific",  label: L("Global, Pacific-centred", "Global, centrado en el Pacífico"), lon: [20, 380], lat: [90, -90] },
    { id: "tropics",  label: L("Tropics (35°S–35°N)", "Trópicos (35°S–35°N)"), lon: [20, 380], lat: [35, -35] },
    { id: "epac",     label: L("East Pacific", "Pacífico Oriental"), lon: [-170, -75], lat: [35, -8] },
    { id: "mexico",   label: L("Mexico & Central America", "México y Centroamérica"), lon: [-122, -78], lat: [33, 4] },
    { id: "natl",     label: L("North Atlantic", "Atlántico Norte"), lon: [-100, 0], lat: [50, 0] },
    { id: "conus",    label: L("United States", "Estados Unidos"), lon: [-128, -64], lat: [52, 22] },
    { id: "wpac",     label: L("West Pacific", "Pacífico Occidental"), lon: [100, 185], lat: [42, -8] },
    { id: "indian",   label: L("Indian Ocean & monsoon", "Océano Índico y monzón"), lon: [30, 125], lat: [35, -30] },
    { id: "europe",   label: L("Europe", "Europa"), lon: [-25, 45], lat: [72, 33] },
    { id: "samerica", label: L("South America", "Sudamérica"), lon: [-95, -28], lat: [15, -57] },
  ];

  const S = { v: "precip", t: Date.UTC(2023, 9, 25, 6), vec: "none", iso: true, region: "mexico", fit: false, view: null, point: null, playing: false };
  let root, ui = {}, LAST = Date.UTC(2026, 0, 1), playTimer = null, lastPlane = null;
  const lang = () => (window.SITE_APP ? window.SITE_APP.lang : "en");
  const tr = (o) => (o && (o[lang()] || o.en)) || "";
  const V = () => VARS.find(x => x.id === S.v) || VARS[0];
  const tIndex = (t) => Math.round((t - T0) / 3600000);

  // ------------------------------------------------------------- data + cache
  const cache = new Map();                       // "var/idx" -> Promise<Float32Array> (native units)
  const MAXC = window.innerWidth < 700 ? 14 : 36;
  function getChunk(name, t) {
    const key = `${name}/${tIndex(t)}`;
    if (cache.has(key)) { const p = cache.get(key); cache.delete(key); cache.set(key, p); return p; }
    const p = fetch(chunkURL(`${name}/${tIndex(t)}.0.0`)).then(async r => {
      if (!r.ok) throw new Error(r.status === 404 ? "missing" : "http " + r.status);
      const raw = window.bloscDecode(new Uint8Array(await r.arrayBuffer()));
      return new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
    });
    p.catch(() => cache.delete(key));
    cache.set(key, p);
    while (cache.size > MAXC) cache.delete(cache.keys().next().value);
    return p;
  }
  async function getField(v, t) {
    const arrs = await Promise.all(v.src.map(n => getChunk(n, t)));
    const out = new Float32Array(N);
    if (v.speed) { const [a, b] = arrs; for (let k = 0; k < N; k++) out[k] = Math.hypot(a[k], b[k]); }
    else { const a = arrs[0], f = v.f; for (let k = 0; k < N; k++) out[k] = f ? f(a[k]) : a[k]; }
    return out;
  }

  // ------------------------------------------------------------- colours
  const LUTS = {};
  const lut = (name) => {
    if (!LUTS[name]) {
      const hex = window.ERA5_CMAPS[name] || window.ERA5_CMAPS.viridis, a = new Uint32Array(256);
      for (let i = 0; i < 256; i++) {
        const r = parseInt(hex.substr(i * 6, 2), 16), g = parseInt(hex.substr(i * 6 + 2, 2), 16), b = parseInt(hex.substr(i * 6 + 4, 2), 16);
        a[i] = (255 << 24) | (b << 16) | (g << 8) | r;
      }
      LUTS[name] = a;
    }
    return LUTS[name];
  };
  const cssVar = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const niceStep = (span, n = 5) => { const raw = span / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; };
  const fmt = (x, step) => { if (!isFinite(x)) return "—"; const dec = Math.max(0, Math.min(3, -Math.floor(Math.log10(Math.abs(step || 1)) + 1e-9))); return x.toFixed(dec).replace(/^-0(\.0+)?$/, "0"); };

  // ------------------------------------------------------------- view
  const fitView = (lonW, lonE, latN, latS) => {
    const W = ui.canvas.clientWidth || 800, H = ui.canvas.clientHeight || 400, asp = H / W;
    let cx = (lonW + lonE) / 2, cy = (latN + latS) / 2, sx = lonE - lonW, sy = latN - latS;
    if (sy / sx < asp) sy = sx * asp; else sx = sy / asp;
    if (sy > 180) { sy = 180; sx = Math.min(360, sy / asp); }
    if (sx > 360) { sx = 360; sy = Math.min(180, sx * asp); }
    cy = Math.max(-90 + sy / 2, Math.min(90 - sy / 2, cy));
    return { lonW: cx - sx / 2, lonE: cx + sx / 2, latN: cy + sy / 2, latS: cy - sy / 2 };
  };
  const clampView = (v) => {
    const W = ui.canvas.clientWidth || 800, H = ui.canvas.clientHeight || 400;
    const sx = Math.min(360, Math.max(2, v.lonE - v.lonW)), sy = Math.min(180, sx * H / W);
    let cy = Math.max(-90 + sy / 2, Math.min(90 - sy / 2, (v.latN + v.latS) / 2));
    let cx = (((v.lonW + v.lonE) / 2 + 540) % 360 + 360) % 360 - 180;
    return { lonW: cx - sx / 2, lonE: cx + sx / 2, latN: cy + sy / 2, latS: cy - sy / 2 };
  };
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
  const toLonLat = (px, py) => { const v = S.view, W = ui.canvas.clientWidth, H = ui.canvas.clientHeight; return [v.lonW + px / W * (v.lonE - v.lonW), v.latN - py / H * (v.latN - v.latS)]; };
  const cellOf = (lon, lat) => {
    const i = ((Math.round(lon / RES) % NLON) + NLON) % NLON, j = Math.max(0, Math.min(NLAT - 1, Math.round((90 - lat) / RES)));
    return j * NLON + i;
  };

  // ------------------------------------------------------------- render
  let token = 0;
  const setLoading = (on) => ui.stage.classList.toggle("is-loading", on);
  async function render() {
    const my = ++token, v = V(), vec = VEC.find(x => x.id === S.vec);
    setLoading(true);
    let plane, uv = null, msl = null;
    try {
      [plane, uv, msl] = await Promise.all([
        getField(v, S.t),
        vec && vec.src ? Promise.all(vec.src.map(n => getChunk(n, S.t))) : null,
        S.iso ? getChunk("mean_sea_level_pressure", S.t) : null,
      ]);
    } catch (e) {
      if (my === token) showError(e);
      return;
    } finally { if (my === token) setLoading(false); }
    if (my !== token) return;
    hideError();
    lastPlane = { plane, v };
    let lo, hi;
    if (S.fit) {
      const vals = [], vw = S.view, st = Math.max(RES, (vw.lonE - vw.lonW) / 300);
      for (let lat = vw.latS; lat <= vw.latN; lat += st) for (let lon = vw.lonW; lon <= vw.lonE; lon += st) { const x = plane[cellOf(lon, lat)]; if (isFinite(x)) vals.push(x); }
      vals.sort((a, b) => a - b);
      if (vals.length > 20) { lo = vals[Math.floor(vals.length * 0.02)]; hi = vals[Math.floor(vals.length * 0.98)]; }
    }
    if (lo === undefined) [lo, hi] = v.range;
    if (hi <= lo) hi = lo + 1;
    drawMap(plane, lo, hi, v, uv, msl, vec);
    drawColorbar(lo, hi, v);
    ui.title.textContent = `${tr(v.label)} · ${fmtTime(S.t)}`;
    updateReadout();
    syncControls();
    writeHash();
    prefetch();
  }

  function frac(val, lo, hi, sqrt) {
    let f = (val - lo) / (hi - lo);
    f = f < 0 ? 0 : f > 1 ? 1 : f;
    return sqrt ? Math.sqrt(f) : f;
  }

  function drawMap(plane, lo, hi, v, uv, msl, vec) {
    const c = ui.canvas, ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
    const vw = S.view, sx = vw.lonE - vw.lonW, sy = vw.latN - vw.latS, LUT = lut(v.cmap);
    // field (bilinear in value space)
    const fr = Math.min(dpr, 1.5), fw = Math.max(1, Math.round(W * fr)), fh = Math.max(1, Math.round(H * fr));
    const off = ui.off || (ui.off = document.createElement("canvas"));
    off.width = fw; off.height = fh;
    const octx = off.getContext("2d"), img = octx.createImageData(fw, fh), px = new Uint32Array(img.data.buffer);
    const I0 = new Int32Array(fw), I1 = new Int32Array(fw), TX = new Float32Array(fw);
    for (let x = 0; x < fw; x++) {
      const lon = vw.lonW + (x + 0.5) / fw * sx, fi = (((lon % 360) + 360) % 360) / RES, i0 = Math.floor(fi);
      I0[x] = i0 % NLON; I1[x] = (i0 + 1) % NLON; TX[x] = fi - i0;
    }
    // colour lookup table indexed by value (4096 bins) — handles sqrt scaling cheaply
    const NB = 4096, bins = new Uint32Array(NB);
    for (let b = 0; b < NB; b++) bins[b] = LUT[Math.min(255, Math.floor(frac(lo + (b + 0.5) / NB * (hi - lo), lo, hi, v.sqrt) * 256))];
    const kb = NB / (hi - lo);
    for (let y = 0; y < fh; y++) {
      const lat = vw.latN - (y + 0.5) / fh * sy, fj = Math.max(0, Math.min(NLAT - 1, (90 - lat) / RES));
      const j0 = Math.min(NLAT - 2, Math.floor(fj)), u = fj - j0, r0 = j0 * NLON, r1 = r0 + NLON, row = y * fw;
      for (let x = 0; x < fw; x++) {
        const t = TX[x], a = plane[r0 + I0[x]], b = plane[r0 + I1[x]], c2 = plane[r1 + I0[x]], d = plane[r1 + I1[x]];
        let val;
        if (a === a && b === b && c2 === c2 && d === d) val = (a * (1 - t) + b * t) * (1 - u) + (c2 * (1 - t) + d * t) * u;
        else { const near = u < 0.5 ? (t < 0.5 ? a : b) : (t < 0.5 ? c2 : d); if (near !== near) { px[row + x] = 0; continue; } val = near; }
        let bi = ((val - lo) * kb) | 0; bi = bi < 0 ? 0 : bi >= NB ? NB - 1 : bi;
        px[row + x] = bins[bi];
      }
    }
    octx.putImageData(img, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = cssVar("--era5-land") || "#bbb";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, 0, 0, c.width, c.height);
    const ppd = c.width / sx;

    // isobars (marching squares on a grid thinned to ~2-3 px per cell)
    if (msl) {
      const st = Math.max(1, Math.round(2.5 * dpr / (ppd * RES)));            // grid stride in cells
      const iv = sx < 40 ? 2 : sx < 150 ? 4 : 8;                              // hPa between lines, by zoom
      const P = (j, i) => msl[j * NLON + (((i % NLON) + NLON) % NLON)] / 100;
      const i0 = Math.floor(vw.lonW / RES / st) * st, i1 = Math.ceil(vw.lonE / RES / st) * st;
      const j0 = Math.max(0, Math.floor((90 - vw.latN) / RES / st) * st), j1 = Math.min(NLAT - 1 - st, Math.ceil((90 - vw.latS) / RES / st) * st);
      ctx.beginPath();
      for (let j = j0; j <= j1; j += st) {
        for (let i = i0; i < i1; i += st) {
          const a = P(j, i), b = P(j, i + st), c3 = P(j + st, i + st), d = P(j + st, i);
          const mn = Math.min(a, b, c3, d), mx = Math.max(a, b, c3, d);
          for (let lv = Math.ceil(mn / iv) * iv; lv <= mx; lv += iv) {
            const X = (ii) => (ii * RES - vw.lonW) * ppd, Y = (jj) => (vw.latN - (90 - jj * RES)) * ppd;
            const pts = [];
            const edge = (p, q, va, vb) => { if ((va < lv) !== (vb < lv)) { const s = (lv - va) / (vb - va); pts.push([X(p[0] + (q[0] - p[0]) * s), Y(p[1] + (q[1] - p[1]) * s)]); } };
            edge([i, j], [i + st, j], a, b); edge([i + st, j], [i + st, j + st], b, c3);
            edge([i + st, j + st], [i, j + st], c3, d); edge([i, j + st], [i, j], d, a);
            if (pts.length >= 2) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); }
            if (pts.length === 4) { ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); }
          }
        }
      }
      // deep-violet lines with a light halo: distinct from the thin dark coastlines
      const thin = sx >= 150 ? 0.75 : 1;
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2.6 * dpr * thin; ctx.stroke();
      ctx.strokeStyle = "rgba(58,36,120,.92)"; ctx.lineWidth = 1.3 * dpr * thin; ctx.stroke();
      ui.isoKey.hidden = false;
      ui.isoKey.textContent = (lang() === "es" ? "isobaras cada " : "isobars every ") + iv + " hPa";
    } else ui.isoKey.hidden = true;

    // coastlines
    if (!ui.coast && window.WORLD_PATHS) ui.coast = coastPaths(window.WORLD_PATHS);
    if (ui.coast) {
      const a = 0.36 * c.width / sx, dd = 0.36 * c.height / sy;
      ctx.strokeStyle = cssVar("--era5-coast") || "rgba(0,0,0,.6)"; ctx.lineJoin = "round";
      for (const shift of [-360, 0, 360]) {
        const lw = vw.lonW - shift;
        if (lw > 180 || lw + sx < -180) continue;
        ctx.setTransform(a, 0, 0, dd, (-180 - lw) * c.width / sx, (vw.latN - 90) * c.height / sy);
        ctx.lineWidth = 0.9 * dpr / a;
        for (const p of ui.coast) ctx.stroke(p);
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    // arrows
    if (uv) {
      const [U, Vv] = uv, stepDeg = Math.max(RES, Math.ceil((30 * dpr / ppd) / RES) * RES), len = stepDeg * ppd * 0.9, arrows = [];
      for (let lat = Math.floor(vw.latN / stepDeg) * stepDeg; lat >= vw.latS; lat -= stepDeg) {
        if (lat > 88 || lat < -88) continue;
        for (let lon = Math.ceil(vw.lonW / stepDeg) * stepDeg; lon <= vw.lonE; lon += stepDeg) {
          const ci = cellOf(lon, lat), uu = U[ci], vv = Vv[ci];
          if (!(uu === uu && vv === vv)) continue;
          const sp = Math.hypot(uu, vv); if (sp < 1e-6) continue;
          const L2 = Math.min(len, len * sp / vec.ref), X = (lon - vw.lonW) * ppd, Y = (vw.latN - lat) * ppd;
          arrows.push([X, Y, X + uu / sp * L2, Y - vv / sp * L2, L2]);
        }
      }
      ctx.lineCap = "round";
      for (const pass of [0, 1]) {
        ctx.strokeStyle = pass ? "rgba(20,24,31,.9)" : "rgba(255,255,255,.75)"; ctx.lineWidth = (pass ? 1.1 : 2.8) * dpr;
        for (const [x0, y0, x1, y1, L2] of arrows) {
          const h = Math.min(5 * dpr, L2 * 0.4), ang = Math.atan2(y1 - y0, x1 - x0);
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
          ctx.moveTo(x1 - h * Math.cos(ang - 0.45), y1 - h * Math.sin(ang - 0.45)); ctx.lineTo(x1, y1);
          ctx.lineTo(x1 - h * Math.cos(ang + 0.45), y1 - h * Math.sin(ang + 0.45)); ctx.stroke();
        }
      }
      ui.vecKey.hidden = false; ui.vecKey.textContent = `→ ${vec.ref} ${vec.unit}`;
    } else ui.vecKey.hidden = true;

    if (S.point) {
      const [lon, lat] = S.point;
      for (const shift of [-360, 0, 360]) {
        const X = (lon + shift - vw.lonW) * ppd, Y = (vw.latN - lat) * ppd;
        if (X < -10 || X > c.width + 10) continue;
        ctx.lineWidth = 2 * dpr; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(X, Y, 6 * dpr, 0, 6.2832); ctx.stroke();
        ctx.lineWidth = 1.2 * dpr; ctx.strokeStyle = "#14181f"; ctx.beginPath(); ctx.arc(X, Y, 6 * dpr, 0, 6.2832); ctx.stroke();
      }
    }
  }

  function coastPaths(paths) {
    const seam = (x) => x < 0.05 || x > 999.95;
    return paths.map(({ d }) => {
      const P = new Path2D();
      for (const ring of d.split("M").filter(Boolean)) {
        const closed = /Z\s*$/.test(ring), pts = ring.replace(/Z/g, "").split("L").map(t => t.split(",").map(Number));
        if (closed && pts.length > 2) pts.push(pts[0]);
        let pen = false;
        for (let i = 0; i < pts.length; i++) {
          const [x, y] = pts[i];
          if (i > 0) { const [px, py] = pts[i - 1]; if (Math.hypot(x - px, y - py) > 25 || (seam(x) && seam(px) && Math.abs(x - px) < 0.1)) pen = false; }
          if (pen) P.lineTo(x, y); else { P.moveTo(x, y); pen = true; }
        }
      }
      return P;
    });
  }

  function drawColorbar(lo, hi, v) {
    const c = ui.bar, ctx = c.getContext("2d"), dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(c.clientWidth * dpr); c.height = Math.round(c.clientHeight * dpr);
    const L2 = lut(v.cmap), img = ctx.createImageData(c.width, 1), p = new Uint32Array(img.data.buffer);
    for (let x = 0; x < c.width; x++) p[x] = L2[Math.min(255, Math.floor(x / c.width * 256))];
    for (let y = 0; y < c.height; y++) ctx.putImageData(img, 0, y);
    ui.ticks.innerHTML = "";
    const ticks = v.sqrt ? [0, 0.5, 1, 2, 4, 6, 8, 12, 16, 25, 40].filter(x => x >= lo && x <= hi) : (() => {
      const st = niceStep(hi - lo), out = []; for (let t = Math.ceil(lo / st) * st; t <= hi + 1e-9; t += st) out.push(t); return out; })();
    const st = niceStep(hi - lo);
    ticks.forEach(t => { const s = document.createElement("span"); s.style.left = frac(t, lo, hi, v.sqrt) * 100 + "%"; s.textContent = fmt(t, t % 1 ? 0.1 : st); ui.ticks.append(s); });
    ui.units.textContent = v.units + (S.fit ? (lang() === "es" ? " · escala ajustada a la vista" : " · scale fitted to view") : "");
  }

  // ------------------------------------------------------------- time helpers
  const pad = (n) => String(n).padStart(2, "0");
  const fmtTime = (t) => {
    const d = new Date(t), mo = lang() === "es"
      ? ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d.getUTCDate()} ${mo[d.getUTCMonth()]} ${d.getUTCFullYear()} · ${pad(d.getUTCHours())}:00 UTC`;
  };
  const isoDate = (t) => new Date(t).toISOString().slice(0, 10);
  const clampT = (t) => Math.max(FIRST, Math.min(LAST, t));

  function prefetch() {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 250));
    idle(() => { const t = S.t + 3600000; if (t <= LAST) V().src.forEach(n => getChunk(n, t).catch(() => {})); });
  }

  // ------------------------------------------------------------- readout
  let hover = null;
  function updateReadout() {
    const ll = hover || S.point;
    if (!lastPlane || !ll) {
      ui.readout.textContent = lang() === "es" ? "Pasa el cursor (o toca) el mapa para ver valores." : "Hover (or tap) the map for values.";
      return;
    }
    const [lon, lat] = ll, x = lastPlane.plane[cellOf(lon, lat)];
    const LON = ((Math.round(lon * 4) / 4 + 540) % 360) - 180, LAT = Math.round(lat * 4) / 4;
    ui.readout.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = isFinite(x) ? `${fmt(x, Math.abs(x) < 10 ? 0.01 : 0.1)} ${lastPlane.v.units}` : (lang() === "es" ? "sin dato" : "no data");
    ui.readout.append(`${Math.abs(LAT).toFixed(2)}°${LAT >= 0 ? "N" : "S"}, ${Math.abs(LON).toFixed(2)}°${LON >= 0 ? "E" : "W"} · `, b);
  }

  // ------------------------------------------------------------- URL state
  function writeHash() {
    const d = new Date(S.t);
    const h = new URLSearchParams({ v: S.v, t: `${isoDate(S.t)}T${pad(d.getUTCHours())}`, w: S.vec, i: S.iso ? 1 : 0, r: S.region, f: S.fit ? 1 : 0 });
    if (S.region === "custom") { const v = S.view; h.set("box", [v.lonW, v.lonE, v.latN, v.latS].map(x => x.toFixed(2)).join(",")); }
    history.replaceState(null, "", "#" + h.toString());
  }
  function readHash() {
    const h = new URLSearchParams(location.hash.slice(1));
    if (VARS.some(x => x.id === h.get("v"))) S.v = h.get("v");
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{1,2})$/.exec(h.get("t") || "");
    if (m) S.t = clampT(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4]));
    if (VEC.some(x => x.id === h.get("w"))) S.vec = h.get("w");
    if (h.has("i")) S.iso = h.get("i") === "1";
    if (h.has("f")) S.fit = h.get("f") === "1";
    if (REGIONS.some(x => x.id === h.get("r"))) S.region = h.get("r");
    if (h.get("r") === "custom" && h.get("box")) { const b = h.get("box").split(",").map(Number); if (b.length === 4 && b.every(isFinite)) { S.region = "custom"; S.box = b; } }
  }

  // ------------------------------------------------------------- UI
  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const k in attrs) { if (k === "class") n.className = attrs[k]; else if (k.startsWith("on")) n.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) n.setAttribute(k, attrs[k]); }
    [].concat(kids).forEach(c => c != null && n.append(c));
    return n;
  };
  function buildUI() {
    root.innerHTML = "";
    ui.varSel = el("select", { class: "era5-select", id: "h-var", onchange: e => { S.v = e.target.value; render(); } });
    ui.vecSel = el("select", { class: "era5-select", id: "h-vec", onchange: e => { S.vec = e.target.value; render(); } });
    ui.iso = el("input", { type: "checkbox", id: "h-iso", onchange: e => { S.iso = e.target.checked; render(); } });
    ui.isoLbl = el("label", { for: "h-iso", class: "era5-check" });
    ui.regSel = el("select", { class: "era5-select", id: "h-reg", onchange: e => setRegion(e.target.value) });
    ui.fit = el("input", { type: "checkbox", id: "h-fit", onchange: e => { S.fit = e.target.checked; render(); } });
    ui.fitLbl = el("label", { for: "h-fit", class: "era5-check" });
    ui.pngBtn = el("button", { type: "button", class: "btn btn--ghost era5-small", onclick: downloadPNG });
    ui.linkBtn = el("button", { type: "button", class: "btn btn--ghost era5-small", onclick: copyLink });
    ui.lblVar = el("label", { for: "h-var", class: "era5-label" });
    ui.lblOver = el("label", { for: "h-vec", class: "era5-label" });
    ui.lblReg = el("label", { for: "h-reg", class: "era5-label" });
    const side = el("div", { class: "era5__side" }, [
      el("div", { class: "era5-field" }, [ui.lblVar, ui.varSel]),
      el("div", { class: "era5-field" }, [ui.lblOver, ui.vecSel, el("div", { class: "era5-checkrow" }, [ui.iso, ui.isoLbl])]),
      el("div", { class: "era5-field" }, [ui.lblReg, ui.regSel, el("div", { class: "era5-checkrow" }, [ui.fit, ui.fitLbl])]),
      el("div", { class: "era5-field era5-actions" }, [ui.pngBtn, ui.linkBtn]),
    ]);
    ui.canvas = el("canvas", { class: "era5__map", role: "img", tabindex: "0" });
    ui.err = el("div", { class: "era5__error", hidden: "" });
    ui.vecKey = el("div", { class: "era5__veckey", hidden: "" });
    ui.isoKey = el("div", { class: "era5__veckey era5__isokey", hidden: "" });
    ui.box = el("div", { class: "era5__box", hidden: "" });
    const zb = (txt, title, fn) => el("button", { type: "button", title, "aria-label": title, onclick: fn }, txt);
    ui.stage = el("div", { class: "era5__stage" }, [ui.canvas, ui.box, ui.vecKey, ui.isoKey,
      el("div", { class: "era5__zoom" }, [zb("+", "Zoom in", () => zoomAt(1.6)), zb("−", "Zoom out", () => zoomAt(1 / 1.6)),
        zb("⟲", "Reset view", () => setRegion(S.region === "custom" ? "global" : S.region))]),
      ui.err, el("div", { class: "era5__spinner" })]);
    ui.title = el("div", { class: "era5__title" });
    ui.bar = el("canvas", { class: "era5__barcanvas" });
    ui.ticks = el("div", { class: "era5__ticks" });
    ui.units = el("div", { class: "era5__units" });
    // time row: date picker, hour slider, stepping and play
    ui.date = el("input", { type: "date", class: "era5-date", min: isoDate(FIRST), max: isoDate(LAST),
      onchange: e => { const [y, m, d] = e.target.value.split("-").map(Number); if (y) { S.t = clampT(Date.UTC(y, m - 1, d, new Date(S.t).getUTCHours())); render(); } } });
    ui.hour = el("input", { type: "range", class: "era5-year", min: 0, max: 23, step: 1,
      oninput: e => { const d = new Date(S.t); S.t = clampT(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), +e.target.value)); ui.hourOut.textContent = pad(e.target.value) + ":00"; scheduleRender(); } });
    ui.hourOut = el("output", { class: "era5-yearout era5-hourout" });
    const step = (h) => { S.t = clampT(S.t + h * 3600000); render(); };
    ui.play = el("button", { type: "button", class: "era5-play", onclick: togglePlay });
    ui.latest = el("button", { type: "button", class: "btn btn--ghost era5-small", onclick: () => { S.t = LAST; render(); } });
    const time = el("div", { class: "era5__time" }, [
      el("div", { class: "era5-yearrow" }, [
        el("button", { type: "button", class: "era5-icon", "aria-label": "−1 day", title: "−24 h", onclick: () => step(-24) }, "«"),
        el("button", { type: "button", class: "era5-icon", "aria-label": "−1 hour", title: "−1 h", onclick: () => step(-1) }, "‹"),
        ui.play,
        el("button", { type: "button", class: "era5-icon", "aria-label": "+1 hour", title: "+1 h", onclick: () => step(1) }, "›"),
        el("button", { type: "button", class: "era5-icon", "aria-label": "+1 day", title: "+24 h", onclick: () => step(24) }, "»"),
        ui.date, ui.hourOut, ui.hour, ui.latest,
      ]),
    ]);
    ui.readout = el("div", { class: "era5__readout", "aria-live": "polite" });
    root.append(side, el("div", { class: "era5__main" }, [ui.title, ui.stage, el("div", { class: "era5__bar" }, [ui.bar, ui.ticks, ui.units]), time, ui.readout]));
    wireMap();
    syncLabels();
  }
  function syncLabels() {
    const es = lang() === "es";
    ui.lblVar.textContent = "Variable";
    ui.lblOver.textContent = es ? "Capas" : "Overlays";
    ui.lblReg.textContent = es ? "Región" : "Region";
    ui.isoLbl.textContent = es ? "Isobaras (presión a nivel del mar)" : "Isobars (sea-level pressure)";
    ui.fitLbl.textContent = es ? "Ajustar colores a la vista" : "Fit colours to the view";
    ui.pngBtn.textContent = es ? "Descargar PNG" : "Download PNG";
    ui.linkBtn.textContent = es ? "Copiar enlace" : "Copy link";
    ui.latest.textContent = es ? "Lo más reciente" : "Latest";
    ui.date.setAttribute("aria-label", es ? "Fecha (UTC)" : "Date (UTC)");
    ui.hour.setAttribute("aria-label", es ? "Hora (UTC)" : "Hour (UTC)");
    ui.varSel.innerHTML = "";
    for (const [g, gl] of Object.entries(GROUPS)) {
      const og = el("optgroup", { label: tr(gl) });
      VARS.filter(x => x.group === g).forEach(x => og.append(el("option", { value: x.id }, tr(x.label))));
      ui.varSel.append(og);
    }
    ui.vecSel.innerHTML = ""; VEC.forEach(x => ui.vecSel.append(el("option", { value: x.id }, tr(x.label))));
    ui.regSel.innerHTML = ""; REGIONS.forEach(x => ui.regSel.append(el("option", { value: x.id }, tr(x.label))));
    ui.regSel.append(el("option", { value: "custom", disabled: "" }, es ? "Vista personalizada" : "Custom view"));
    syncControls();
  }
  function syncControls() {
    ui.varSel.value = S.v; ui.vecSel.value = S.vec; ui.regSel.value = S.region;
    ui.iso.checked = S.iso; ui.fit.checked = S.fit;
    const d = new Date(S.t);
    ui.date.value = isoDate(S.t); ui.hour.value = d.getUTCHours(); ui.hourOut.textContent = pad(d.getUTCHours()) + ":00";
    ui.play.textContent = S.playing ? "❚❚" : "▶";
    ui.play.setAttribute("aria-label", S.playing ? "Pause" : "Play");
  }
  function setRegion(id) { S.region = id; S.view = regionView(id); S.fit = false; syncControls(); render(); }
  function togglePlay() {
    S.playing = !S.playing; syncControls(); clearTimeout(playTimer);
    const tick = async () => {
      if (!S.playing) return;
      S.t = S.t + 3600000 > LAST ? S.t - 23 * 3600000 : S.t + 3600000;
      await render();
      playTimer = setTimeout(tick, 380);
    };
    if (S.playing) tick();
  }
  function zoomAt(f, cx, cy) {
    const W = ui.canvas.clientWidth, H = ui.canvas.clientHeight, v = S.view;
    const fx = cx == null ? 0.5 : cx / W, fy = cy == null ? 0.5 : cy / H;
    const lon = v.lonW + fx * (v.lonE - v.lonW), lat = v.latN - fy * (v.latN - v.latS);
    const sx = Math.min(360, Math.max(2, (v.lonE - v.lonW) / f)), sy = sx * H / W;
    S.view = clampView({ lonW: lon - fx * sx, lonE: lon + (1 - fx) * sx, latN: lat + fy * sy, latS: lat - (1 - fy) * sy });
    S.region = "custom"; syncControls(); render();
  }
  let raf = 0;
  const scheduleRender = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render(); }); };
  function wireMap() {
    const c = ui.canvas, pts = new Map();
    let mode = null, sx = 0, sy = 0, v0 = null, moved = false, d0 = 0, boxStart = null;
    const rel = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pts.set(e.pointerId, rel(e)); try { c.setPointerCapture(e.pointerId); } catch {}
      moved = false;
      if (pts.size === 2) { const [a, b] = [...pts.values()]; mode = "pinch"; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; v0 = { ...S.view }; }
      else if (e.shiftKey) { mode = "box"; boxStart = rel(e); }
      else { mode = "pan"; [sx, sy] = rel(e); v0 = { ...S.view }; }
    });
    c.addEventListener("pointermove", (e) => {
      const p = rel(e);
      if (!pts.has(e.pointerId)) { if (e.pointerType === "mouse") { hover = toLonLat(p[0], p[1]); updateReadout(); } return; }
      pts.set(e.pointerId, p);
      const W = c.clientWidth, H = c.clientHeight;
      if (mode === "pinch" && pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
        const sxx = Math.min(360, Math.max(2, (v0.lonE - v0.lonW) * d0 / d)), syy = sxx * H / W, cxl = (v0.lonW + v0.lonE) / 2, cyl = (v0.latN + v0.latS) / 2;
        S.view = clampView({ lonW: cxl - sxx / 2, lonE: cxl + sxx / 2, latN: cyl + syy / 2, latS: cyl - syy / 2 }); S.region = "custom"; moved = true; scheduleRender();
      } else if (mode === "pan") {
        const dx = p[0] - sx, dy = p[1] - sy;
        if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
        if (!moved) return;
        const kx = (v0.lonE - v0.lonW) / W, ky = (v0.latN - v0.latS) / H;
        S.view = clampView({ lonW: v0.lonW - dx * kx, lonE: v0.lonE - dx * kx, latN: v0.latN + dy * ky, latS: v0.latS + dy * ky }); S.region = "custom"; scheduleRender();
      } else if (mode === "box") {
        moved = true;
        Object.assign(ui.box.style, { left: Math.min(boxStart[0], p[0]) + "px", top: Math.min(boxStart[1], p[1]) + "px", width: Math.abs(p[0] - boxStart[0]) + "px", height: Math.abs(p[1] - boxStart[1]) + "px" });
        ui.box.hidden = false;
      }
    });
    c.addEventListener("pointerup", (e) => {
      const p = rel(e);
      if (mode === "box" && boxStart) {
        ui.box.hidden = true;
        const [l0, t0] = toLonLat(Math.min(boxStart[0], p[0]), Math.min(boxStart[1], p[1])), [l1, t1] = toLonLat(Math.max(boxStart[0], p[0]), Math.max(boxStart[1], p[1]));
        if (Math.abs(p[0] - boxStart[0]) > 8 && Math.abs(p[1] - boxStart[1]) > 8) { setAspect(t0 - t1, l1 - l0); S.view = fitView(l0, l1, t0, t1); S.region = "custom"; S.fit = true; render(); }
        boxStart = null;
      } else if (!moved && mode === "pan" && pts.size === 1) { S.point = toLonLat(p[0], p[1]); if (e.pointerType !== "mouse") hover = null; render(); }
      else if (moved) syncControls();
      pts.delete(e.pointerId); if (!pts.size) mode = null;
    });
    c.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); if (!pts.size) mode = null; ui.box.hidden = true; });
    c.addEventListener("pointerleave", () => { hover = null; updateReadout(); });
    c.addEventListener("dblclick", (e) => { const p = rel(e); zoomAt(1.8, p[0], p[1]); });
    c.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const p = rel(e); zoomAt(Math.exp(-e.deltaY * 0.01), p[0], p[1]); }, { passive: false });
    c.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: () => { S.t = clampT(S.t - 3600000); render(); }, ArrowRight: () => { S.t = clampT(S.t + 3600000); render(); }, "+": () => zoomAt(1.5), "-": () => zoomAt(1 / 1.5) }[e.key];
      if (k) { e.preventDefault(); k(); }
    });
    let rt = 0;
    window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { S.view = S.region === "custom" ? clampView(S.view) : regionView(S.region); render(); }, 150); });
  }

  function downloadPNG() {
    const c = ui.canvas, dpr = c.width / c.clientWidth, pad2 = Math.round(16 * dpr), head = Math.round(34 * dpr), foot = Math.round(58 * dpr);
    const out = document.createElement("canvas"); out.width = c.width + 2 * pad2; out.height = c.height + head + foot;
    const x = out.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, out.width, out.height);
    x.fillStyle = "#14181f"; x.font = `${Math.round(15 * dpr)}px Inter, Helvetica, Arial, sans-serif`; x.fillText(ui.title.textContent, pad2, Math.round(23 * dpr));
    x.drawImage(c, pad2, head);
    const by = head + c.height + Math.round(10 * dpr), bh = Math.round(12 * dpr);
    x.drawImage(ui.bar, pad2, by, c.width, bh);
    x.font = `${Math.round(11 * dpr)}px Inter, Helvetica, Arial, sans-serif`; x.fillStyle = "#3a4250";
    [...ui.ticks.children].forEach(s => { const f = parseFloat(s.style.left) / 100, tw = x.measureText(s.textContent).width; x.fillText(s.textContent, Math.min(out.width - pad2 - tw, Math.max(pad2, pad2 + f * c.width - tw / 2)), by + bh + Math.round(14 * dpr)); });
    x.fillText(`${ui.units.textContent}  ·  ERA5 hourly (Copernicus/ECMWF) via Google ARCO-ERA5  ·  langosmon.github.io/era5-hourly.html`, pad2, by + bh + Math.round(32 * dpr));
    out.toBlob((b) => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); const d = new Date(S.t); a.download = `era5_${S.v}_${isoDate(S.t)}_${pad(d.getUTCHours())}UTC.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }, "image/png");
  }
  function copyLink() {
    writeHash();
    const done = () => { ui.linkBtn.textContent = lang() === "es" ? "¡Copiado!" : "Copied!"; setTimeout(syncLabels, 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  }
  function showError(e) {
    console.error(e);
    ui.err.hidden = false;
    ui.err.textContent = String(e && e.message) === "missing"
      ? (lang() === "es" ? "Esa hora aún no está disponible en ERA5." : "That hour isn't available in ERA5 yet.")
      : (lang() === "es" ? "No se pudieron cargar los datos. Revisa tu conexión." : "Couldn't load the data. Check your connection.");
  }
  function hideError() { ui.err.hidden = true; }

  async function boot() {
    root = document.getElementById("era5-hourly-app");
    if (!root) return;
    if (!window.bloscDecode) { root.textContent = "Decoder missing."; return; }
    // the store says how far ERA5 (including the preliminary ERA5T) reaches
    try {
      const at = await (await fetch(chunkURL(".zattrs"))).json();
      const stop = at.valid_time_stop_era5t || at.valid_time_stop;
      if (stop) { const [y, m, d] = stop.split("-").map(Number); LAST = Date.UTC(y, m - 1, d, 23); }
    } catch (e) { console.warn("could not read the ERA5 time range", e); }
    readHash();
    buildUI();
    if (S.box) setAspect(S.box[2] - S.box[3], S.box[1] - S.box[0]);
    S.view = S.box ? fitView(S.box[0], S.box[1], S.box[2], S.box[3]) : regionView(S.region);
    delete S.box;
    render();
    window.addEventListener("hashchange", () => { readHash(); if (S.box) setAspect(S.box[2] - S.box[3], S.box[1] - S.box[0]); S.view = S.box ? fitView(...S.box) : regionView(S.region); delete S.box; render(); });
    document.addEventListener("langchange", () => { syncLabels(); render(); });
    document.addEventListener("themechange", () => render());
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
