// ============================================================================
// SITE CONTENT — edit this file to update every page on the site.
// ----------------------------------------------------------------------------
// Every translatable string is a { en, es } object. To add content, find the
// matching array (news, research, publications, places...) and append an entry.
// Inline markdown in body text: *italic*  and  [link text](url)
// See EDITING.md for a full guide.
// ============================================================================

window.SITE_DATA = {

  // --------------------------------------------------------------------------
  // PROFILE — appears in nav, footer, hero
  // --------------------------------------------------------------------------
  profile: {
    name: "Jose Alfredo Ocegueda Sanchez",
    short: "Jose Alfredo",
    role: {
      en: "Ph.D. Candidate · Atmospheric Sciences · Purdue",
      es: "Candidato a Ph.D. · Ciencias Atmosféricas · Purdue",
    },
    location: {
      en: "West Lafayette, IN · originally Guadalajara, Jalisco",
      es: "West Lafayette, IN · originario de Guadalajara, Jalisco",
    },
    email: "jocegue@purdue.edu",
    advisor: { name: "Dan Chavas", url: "https://web.ics.purdue.edu/~dchavas/" },
    orcid: "0009-0009-1982-2331",
    portrait: "images/profile-720.jpg",
  },

  // --------------------------------------------------------------------------
  // ANNOUNCEMENT — optional "next up" chip under the home-page hero text.
  // It hides itself automatically the day after `until`. Delete the block
  // (or set it to null) when you don't need one.
  // --------------------------------------------------------------------------
  announcement: {
    until: "2026-12-11",
    href: "places.html#agu26",
    kicker: { en: "AGU26", es: "AGU26" },
    text: {
      en: "Talk Tue 8 Dec · Poster Fri 11 Dec · San Francisco",
      es: "Charla mar 8 dic · Póster vie 11 dic · San Francisco",
    },
  },

  // --------------------------------------------------------------------------
  // ABOUT — paragraphs shown in the About section on the home page
  // --------------------------------------------------------------------------
  about: {
    en: [
      "I'm a Ph.D. candidate in the EAPS department at Purdue University, where I have been since 2022. I work with [Prof. Daniel Chavas](https://web.ics.purdue.edu/~dchavas/) to quantify the role of ITCZ breakdowns in tropical cyclogenesis in the Eastern Pacific.",
      "My research interests include weather and climate extremes such as hurricanes, monsoons, atmospheric rivers, cut-off lows, and atmospheric blocking. I enjoy formulating observation-based hypotheses and testing them by integrating theoretical frameworks with numerical modeling.",
      "I am particularly passionate about studying regions that have received relatively little scientific attention. For me, science is not only about understanding the Earth system, but also about producing knowledge that can serve people and communities.",
      "Outside of research, I'm a foodie; I see food and language as windows into other cultures and as delicious, human ways of connecting with one another.",
    ],
    es: [
      "Soy estudiante de doctorado en el Departamento de Ciencias de la Tierra, Atmosféricas y Planetarias de Purdue University, donde he estado desde 2022.",
      "Trabajo con el [Prof. Daniel Chavas](https://web.ics.purdue.edu/~dchavas/) para cuantificar el papel de los rompimientos de la ZCIT en la ciclogénesis tropical en el Pacífico Oriental. Mis intereses de investigación incluyen extremos meteorológicos y climáticos como huracanes, monzones, ríos atmosféricos, bajas segregadas y bloqueos atmosféricos.",
      "Me interesa formular hipótesis basadas en observaciones y ponerlas a prueba integrando marcos teóricos con modelación numérica.",
      "En particular, me apasiona estudiar regiones que han recibido relativamente poca atención científica, con el objetivo de mejorar nuestra comprensión del sistema Tierra y desarrollar ciencia que sirva a las personas y a sus comunidades.",
      "Fuera de la investigación, soy amante de la comida; veo la comida y el lenguaje como ventanas hacia otras culturas y como dos de las formas más deliciosas de conectar entre nosotros.",
    ],
  },

  // Mini cards shown next to the portrait. Edit freely.
  facts: [
    { label: { en: "Field",     es: "Campo" },        value: { en: "Tropical Meteorology", es: "Meteorología Tropical" } },
    { label: { en: "Lab",       es: "Laboratorio" },  value: "Chavas Group" },
    { label: { en: "Tools",     es: "Herramientas" }, value: "Python · MPAS-A · TempestExtremes · Julia" },
    { label: { en: "Languages", es: "Idiomas" },      value: "Español · English · 日本語 (少しだけ)" },
  ],

  // --------------------------------------------------------------------------
  // HOME EVIDENCE BEAT — a moment of actual science between About and News.
  // --------------------------------------------------------------------------
evidence: {
    label: { en: "From the models", es: "Desde los modelos" },
    title: {
      en: "A planet with no land",
      es: "Un planeta sin tierra",
    },
    body: {
      en: "An ocean-covered Earth simulated with MPAS-Atmosphere at 3-km spacing across the tropics: Rosimar Ríos-Berríos's runs at NSF NCAR, which I tracked during my 2026 internship. Rain glows in fire colours, storm tracks are coloured by strength, and the dashed line marks the rain belt (the ITCZ). Watch where the storms are born: about 10° north of the heaviest rain, along a strip of low-level spin.",
      es: "Una Tierra cubierta de océano simulada con MPAS-Atmosphere a 3 km de resolución en los trópicos: las corridas de Rosimar Ríos-Berríos en NSF NCAR, que rastreé durante mi pasantía de 2026. La lluvia brilla en colores de fuego, las trayectorias se colorean por intensidad y la línea punteada marca la franja de lluvia (la ZCIT). Fíjate dónde nacen las tormentas: unos 10° al norte de la lluvia más intensa, a lo largo de una franja de giro en niveles bajos.",
    },
    media: {
      src: "assets/research/aquaplanet-3km-globe.mp4",
      poster: "assets/research/aquaplanet-3km-globe-poster.jpg",
      w: 900, h: 1054,
      caption: {
        en: "MPAS-A 3-km aquaplanet (29 million cells) · precipitation, tropical cyclone tracks from TD to Cat 5, dashed ITCZ · dates follow the model calendar",
        es: "Aquaplaneta MPAS-A de 3 km (29 millones de celdas) · precipitación, trayectorias de ciclones de DT a Cat 5, ZCIT punteada · fechas del calendario del modelo",
      },
    },
    cta: {
      href: "research.html#aquaplanet",
      label: { en: "See the research", es: "Ver la investigación" },
    },
  },

  // --------------------------------------------------------------------------
  // NEWS — newest first. Date is ISO (YYYY-MM-DD).
  // To add an entry: copy a block, change the date/title/body, push.
  // Optional fields: featured, link, mediaSrc, mediaPoster, mediaCaption
  // --------------------------------------------------------------------------
  news: [
    {
      date: "2026-12-08",
      tag: { en: "Conference", es: "Congreso" },
      featured: true,
      title: {
        en: "AGU26: a talk on ITCZ breakdowns and a poster on mountains and hurricanes",
        es: "AGU26: una charla sobre rupturas de la ZCIT y un póster sobre montañas y huracanes",
      },
      body: {
        en: "Two presentations in San Francisco. *Tuesday 8 Dec* (15:25, Moscone West 3001, A23H-08): the first 44-year record of how the East Pacific ITCZ breaks down. *Friday 11 Dec* (08:30–12:00, Poster Hall, A51Z-0706): why the East Pacific produces so many tropical cyclones. Spoiler: the Andes.",
        es: "Dos presentaciones en San Francisco. *Martes 8 dic* (15:25, Moscone West 3001, A23H-08): el primer registro de 44 años de cómo se rompe la ZCIT del Pacífico Oriental. *Viernes 11 dic* (08:30–12:00, sala de pósteres, A51Z-0706): por qué el Pacífico Oriental produce tantos ciclones tropicales. Spoiler: los Andes.",
      },
      link: {
        url: "places.html#agu26",
        label: { en: "Poster, methods brief & QR", es: "Póster, resumen de métodos y QR" },
      },
    },
    {
      date: "2026-12-01",
      tag: { en: "Paper", es: "Artículo" },
      title: {
        en: "Seed-diversity paper heading to JGR: Atmospheres",
        es: "El artículo de diversidad de semillas va rumbo a JGR: Atmospheres",
      },
      body: {
        en: "With Dan Chavas and Jane Baldwin (UC Irvine). Only a quarter of East Pacific storm seeds ride on an easterly wave, and those develop 2.6× as often, yet seeds with no wave still produce about half of all tropical cyclones. Submission is imminent.",
        es: "Con Dan Chavas y Jane Baldwin (UC Irvine). Solo una cuarta parte de las semillas de tormenta del Pacífico Oriental viaja en una onda del este, y esas se desarrollan 2.6 veces más seguido; aun así, las semillas sin onda producen cerca de la mitad de todos los ciclones tropicales. El envío es inminente.",
      },
      link: {
        url: "research.html#seed-diversity",
        label: { en: "What we found", es: "Qué encontramos" },
      },
    },
    {
      date: "2026-08-31",
      tag: { en: "Internship", es: "Pasantía" },
      title: {
        en: "NSF NCAR internship: storms on a water world with Rosi Ríos-Berríos",
        es: "Pasantía en NSF NCAR: tormentas en un mundo de agua con Rosi Ríos-Berríos",
      },
      body: {
        en: "Spent August 2026 in Boulder at NCAR's Mesoscale & Microscale Meteorology Lab, tracking tropical cyclones and their seeds in Rosi's 3-km MPAS aquaplanet runs, and testing whether my ITCZ-breakdown classifier carries over to a model world. It didn't, cleanly, which taught me more about the classifier than a success would have.",
        es: "Pasé agosto de 2026 en Boulder, en el Laboratorio de Meteorología de Mesoescala y Microescala de NCAR, rastreando ciclones tropicales y sus semillas en las corridas de aquaplaneta de 3 km de Rosi con MPAS, y probando si mi clasificador de rupturas de la ZCIT funciona en un mundo modelado. No funcionó del todo, y eso me enseñó más sobre el clasificador que un éxito.",
      },
      link: {
        url: "research.html#aquaplanet",
        label: { en: "The aquaplanet project", es: "El proyecto del aquaplaneta" },
      },
    },
    {
      date: "2026-04-03",
      tag: { en: "Award", es: "Premiación" },
      featured: true,
      title: {
        en: "AMS Tropical Outstanding Student Poster Presentation",
        es: "Premio a la mejor presentación de póster estudiantil de la AMS en meteorología tropical",
      },
      body: {
        en: "I'm very honored to have received one of the Outstanding Student Poster Awards at AMS Tropical 2026. I presented my poster, *The Importance of Seed Types for Tropical Cyclone Genesis in the Eastern and Central Pacific*, where I shared my work on how different precursor disturbances may influence the likelihood of tropical cyclone genesis across the basin.",
        es: "Me siento muy honrado de haber recibido uno de los Premios al Póster Destacado para Estudiantes en el AMS Tropical 2026. Presenté mi póster titulado *La importancia de los tipos de semillas para la génesis de ciclones tropicales en el Pacífico oriental y central*, en el que compartí mi trabajo sobre cómo diferentes precursores de ciclones tropicales pueden influir en la probabilidad de génesis en todo el Pacífico este.",
      },
      link: {
        url: "assets/places/ams2026-poster.pdf",
        label: { en: "See the poster (PDF)", es: "Ver el póster (PDF)" },
      },
    },
    {
      date: "2025-12-19",
      tag: { en: "Conference", es: "Congreso" },
      title: {
        en: "AGU 2025: TC seeds poster + GeoBurst talk in New Orleans",
        es: "AGU 2025: póster de semillas de CT + charla GeoBurst en Nueva Orleans",
      },
      body: {
        en: "Presented new results on tropical cyclone seed types in the Eastern and Central Pacific (with Dan Chavas and Jane Baldwin, UC Irvine), plus a rapid-fire GeoBurst talk. The poster QR code points right back to this site.",
        es: "Presenté resultados nuevos sobre tipos de semillas de ciclones tropicales en el Pacífico Oriental y Central (con Dan Chavas y Jane Baldwin, UC Irvine), más una charla relámpago GeoBurst. El código QR del póster apunta de regreso a este sitio.",
      },
      link: {
        url: "assets/places/agu2025-poster.pdf",
        label: { en: "Poster (PDF)", es: "Póster (PDF)" },
      },
    },
    {
      date: "2025-11-08",
      tag: { en: "Outreach", es: "Divulgación" },
      featured: true,
      title: {
        en: "ClimART 2025: first Climate × Art competition at Purdue EAPS",
        es: "ClimART 2025: primer concurso de Clima × Arte en Purdue EAPS",
      },
      body: {
        en: "I finally launched the first Climate × Art competition at Purdue EAPS. ClimART exists because data can be gorgeous and art can be scientific. Plots, schematics, and paintings are all ways to say *hey, this is me*, even inside a lab.",
        es: "Finalmente lancé el primer concurso de Clima × Arte en Purdue EAPS. ClimART existe porque los datos pueden ser bellísimos y el arte puede ser científico. Gráficas, esquemas y pinturas son todas formas de decir *oye, este soy yo*, incluso dentro de un laboratorio.",
      },
      mediaSrc: "images/climart2025.mp4",
      mediaPoster: "images/climart2025-poster.jpg",
      mediaCaption: { en: "ClimART 2025 / winners reel", es: "ClimART 2025 / video de ganadores" },
    },
    {
      date: "2025-09-19",
      tag: { en: "Training", es: "Formación" },
      title: {
        en: "NCAS Climate Modelling Summer School (and a new toy: SpeedyWeather.jl)",
        es: "Escuela de Verano de Modelación Climática NCAS (y un juguete nuevo: SpeedyWeather.jl)",
      },
      body: {
        en: "Two weeks in the UK with the National Centre for Atmospheric Science, 80 hours of climate-model guts. Came home with a group project, new friends, and *SpeedyWeather.jl*, the little Julia model behind the rain-belt animation on the home page.",
        es: "Dos semanas en el Reino Unido con el National Centre for Atmospheric Science, 80 horas de entrañas de modelos climáticos. Volví con un proyecto de equipo, nuevas amistades y *SpeedyWeather.jl*, el pequeño modelo en Julia detrás de la animación de la franja de lluvia en la página de inicio.",
      },
    },
    {
      date: "2025-05-12",
      tag: { en: "Milestone", es: "Hito" },
      title: {
        en: "Passed my preliminary exam",
        es: "Aprobé mi examen preliminar",
      },
      body: {
        en: "Defended a presentation titled *Climatology of ITCZ Breakdown Events and Their Impact on East Pacific Tropical Cyclogenesis.* Expect ITCZ × TC genesis science to keep rolling out over the next couple of years.",
        es: "Defendí una presentación titulada *Climatología de eventos de ruptura de la ZCIT y su impacto en la ciclogénesis tropical del Pacífico oriental.* Esperen más ciencia de ZCIT × génesis de CT en los próximos años.",
      },
    },
    {
      date: "2025-04-03",
      tag: { en: "Publication", es: "Publicación" },
      title: {
        en: "First paper published in GRL",
        es: "Primer artículo publicado en GRL",
      },
      body: {
        en: "My first Purdue project (Eastern North Pacific tropical cyclone landfalls) landed in *Geophysical Research Letters* (with Dan Chavas and Jhordanne Jones). Headline findings: (1) ENP landfalls have a bimodal seasonal cycle set up by the region's orography; (2) in high-landfall years a northward-shifted ITCZ turns the steering winds westerly, guiding storms into vulnerable Southwest Mexico; (3) steering-wind anomalies (not storm counts) drive the year-to-year variability.",
        es: "Mi primer proyecto en Purdue (llegadas a tierra de ciclones tropicales del Pacífico Norte oriental) se publicó en *Geophysical Research Letters* (con Dan Chavas y Jhordanne Jones). Hallazgos: (1) las llegadas a tierra en el ENP tienen un ciclo estacional bimodal moldeado por la orografía de la región; (2) en años de muchas llegadas, una ZCIT desplazada al norte vuelve *westerlies* los vientos de dirección, guiando tormentas hacia el vulnerable suroeste de México; (3) las anomalías del viento de dirección (no el número de tormentas) dominan la variabilidad interanual.",
      },
      link: {
        url: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024GL113807",
        label: { en: "Read in GRL", es: "Leer en GRL" },
      },
    },
    {
      date: "2024-12-02",
      tag: { en: "Preprint", es: "Preprint" },
      title: {
        en: "ENP landfall preprint posted to ESS Open Archive",
        es: "Preprint de llegadas a tierra ENP en ESS Open Archive",
      },
      body: {
        en: "Posted the preprint version of the ENP landfalls manuscript ahead of acceptance.",
        es: "Publiqué la versión preprint del manuscrito de llegadas a tierra en el ENP antes de su aceptación.",
      },
      link: {
        url: "https://essopenarchive.org/doi/full/10.22541/essoar.173238661.14573770",
        label: { en: "Read preprint", es: "Leer preprint" },
      },
    },
  ],

  // --------------------------------------------------------------------------
  // RESEARCH — shown on research.html.
  // media: { kind: "video"|"image", src, poster, caption } (all optional)
  // quote: { text, cite } renders as an editorial pull-quote (optional)
  // --------------------------------------------------------------------------
  research: [
    {
      num: "01",
      id: "landfalls",
      short: { en: "Landfalls", es: "Llegadas a tierra" },
      status: { en: "Published · Geophysical Research Letters, 2025", es: "Publicado · Geophysical Research Letters, 2025" },
      title: {
        en: "Why Pacific Hurricanes Strike Mexico, and When",
        es: "Por qué los huracanes del Pacífico golpean México, y cuándo",
      },
      tags: ["Tropical Cyclones", "Landfall", "Steering Winds", "GRL 2025"],
      body: {
        en: "The Eastern North Pacific is the densest tropical cyclone basin on Earth, yet its landfall variability was barely studied. We found that the seasonal cycle of landfalls in the basin is *bimodal*, with a first peak in June and a second in September-October. The drought in July is associated with the Caribbean low-level jet that passes through the gap in the cordillera at Papagayo. The steering winds (not genesis density) are what decide who gets hit: when the ITCZ sits farther north, cross-equatorial winds curl into westerlies that guide hurricanes into the vulnerable Southwest Mexico. Published in [Geophysical Research Letters](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024GL113807).",
        es: "El Pacífico Norte oriental es la cuenca de ciclones tropicales más densa del planeta, y aun así la variabilidad de sus llegadas a tierra estaba apenas estudiada. Encontramos que el ciclo estacional de llegadas a tierra en la cuenca es *bimodal*, con un primer pico en junio y un segundo en septiembre-octubre. La sequía de julio está asociada al jet de bajo nivel del Caribe, que se cuela por el paso de la cordillera en Papagayo. Los vientos de dirección (no la densidad de génesis) son los que deciden a quién le toca: cuando la ZCIT se asienta más al norte, los vientos que cruzan el ecuador se curvan en *westerlies* que guían huracanes hacia el vulnerable suroeste de México. Publicado en [Geophysical Research Letters](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024GL113807).",
      },
      quote: {
        text: {
          en: "The Eastern North Pacific differs from most basins: land lies east of where storms form, so it takes a weakening of the easterlies to steer a storm onto the coast.",
          es: "El Pacífico Norte oriental es distinto a casi todas las cuencas: la tierra queda al este de donde nacen las tormentas, así que hace falta que los *easterlies* se debiliten para que una tormenta llegue a la costa.",
        },
        cite: "GRL 2025 · doi:10.1029/2024GL113807",
      },
      media: {
        kind: "image",
        src: "assets/research/grl-scheme.jpg",
        w: 1600, h: 1647,
        caption: {
          en: "The June steering tug-of-war (Fig. 4b, GRL 2025): ITCZ cross-equatorial winds (red) vs the Caribbean jet (blue) and gap winds (purple) at Tehuantepec, Papagayo, Panama",
          es: "El estira y afloja de junio (Fig. 4b, GRL 2025): vientos de la ZCIT que cruzan el ecuador (rojo) vs el jet del Caribe (azul) y los vientos de paso (morado) en Tehuantepec, Papagayo, Panamá",
        },
      },
      link: {
        url: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024GL113807",
        label: { en: "Read the paper", es: "Leer el artículo" },
      },
    },
    {
      num: "02",
      id: "seed-diversity",
      short: { en: "Seed diversity", es: "Diversidad de semillas" },
      status: { en: "Manuscript · to be submitted to JGR: Atmospheres", es: "Manuscrito · por enviarse a JGR: Atmospheres" },
      title: {
        en: "Not Every Hurricane Needs a Wave: Seed Diversity in the East Pacific",
        es: "No todo huracán necesita una onda: la diversidad de semillas en el Pacífico Oriental",
      },
      tags: ["TC Seeds", "Easterly Waves", "Cyclogenesis", "ERA5", "MERRA-2"],
      body: {
        en: "Every tropical cyclone starts as a *seed*: a weak, spinning disturbance. In the eastern and central North Pacific the textbook seed is an easterly wave arriving from the east, but plenty of seeds form without one, from ITCZ breakdowns, Central American gyres or gap-wind jets. We followed 7,416 seeds (May–November, 1981–2021) and asked which ones become storms. Seeds riding an easterly wave develop 2.6× as often, and the advantage holds even in the same thermodynamic environment, which points to the seeds' own structure: developing non-wave seeds are more *bottom-heavy*, while wave seeds carry more spin at mid levels.",
        es: "Todo ciclón tropical empieza como una *semilla*: una perturbación débil que gira. En el Pacífico Norte oriental y central la semilla de libro es una onda del este que llega desde el este, pero muchas semillas se forman sin ella: en rupturas de la ZCIT, giros centroamericanos o chorros de viento de paso. Seguimos 7,416 semillas (mayo–noviembre, 1981–2021) y preguntamos cuáles se vuelven tormentas. Las semillas que viajan en una onda del este se desarrollan 2.6 veces más seguido, y la ventaja se mantiene incluso en el mismo ambiente termodinámico, lo que apunta a la estructura de la propia semilla: las semillas sin onda que se desarrollan concentran su giro cerca de la superficie, mientras que las de onda tienen más giro en niveles medios.",
      },
      stats: [
        { num: "7,416", label: { en: "seeds tracked, 1981–2021", es: "semillas rastreadas, 1981–2021" } },
        { num: "2.6×", label: { en: "more likely to develop with a wave (12.2% vs 4.6%)", es: "más probable que se desarrollen con onda (12.2 % vs 4.6 %)" } },
        { num: "53%", label: { en: "of storm-making seeds had no wave", es: "de las semillas que formaron tormentas no tenían onda" } },
        { num: "11.2%", label: { en: "develop rate of seeds in stormy ITCZ strips, close to wave seeds", es: "tasa de desarrollo de semillas en franjas activas de la ZCIT, cerca de las de onda" } },
      ],
      body2: {
        en: "The bottom line: East Pacific cyclogenesis depends on *both* kinds of seeds, so a view that only follows easterly waves misses about half the story. With Dan Chavas and Jane Baldwin (UC Irvine). Earlier versions of this work won second place for a student poster at AMS Hurricanes 2026.",
        es: "La conclusión: la ciclogénesis del Pacífico Oriental depende de *ambos* tipos de semillas, así que una visión que solo sigue a las ondas del este se pierde cerca de la mitad de la historia. Con Dan Chavas y Jane Baldwin (UC Irvine). Versiones previas de este trabajo ganaron el segundo lugar de póster estudiantil en AMS Hurricanes 2026.",
      },
      media: {
        kind: "image",
        src: "assets/research/seed-types-examples.webp",
        w: 1500, h: 1093,
        caption: {
          en: "Four real seeds that became named storms: one riding an easterly wave (Flossie, 2019) and three with no wave, from an ITCZ breakdown (Huko, 2002), a Central American gyre (Hilary, 2005) and a gap-wind jet (Blas, 1998). Infrared satellite imagery with 850-hPa vorticity.",
          es: "Cuatro semillas reales que se volvieron tormentas con nombre: una en una onda del este (Flossie, 2019) y tres sin onda, de una ruptura de la ZCIT (Huko, 2002), un giro centroamericano (Hilary, 2005) y un chorro de viento de paso (Blas, 1998). Imágenes infrarrojas de satélite con vorticidad en 850 hPa.",
        },
      },
      link: {
        url: "assets/places/ams2026-poster.pdf",
        label: { en: "AMS 2026 poster (PDF)", es: "Póster AMS 2026 (PDF)" },
      },
    },
    {
      num: "03",
      id: "itcz-breakdown",
      short: { en: "ITCZ breakdowns", es: "Rupturas de la ZCIT" },
      status: { en: "In preparation · AGU26 talk A23H-08", es: "En preparación · charla AGU26 A23H-08" },
      title: {
        en: "When the Rain Band Breaks: Classifying ITCZ Breakdowns",
        es: "Cuando la banda de lluvia se rompe: clasificando las rupturas de la ZCIT",
      },
      tags: ["ITCZ", "Vortex Roll-up", "Easterly Waves", "CNN", "ERA5", "GridSat"],
      body: {
        en: "Every so often the East Pacific ITCZ, the band of rain hugging 10°N, stops being a band: it undulates and breaks into a row of vortices, and some of them become hurricanes. Wang & Magnusdottir (2006) sorted these *ITCZ breakdowns* by hand into two kinds: the band rolling itself up in place (*vortex roll-up*), or a breakdown triggered by a *westward-travelling disturbance* such as an easterly wave. Only five seasons had ever been classified. I built a physics-based classifier that makes that call objectively from reanalysis. Each event becomes a point on a plane (how much of the band switches from its ITCZ state to a monsoon-trough state, and how concentrated its low-level spin becomes) and a decision line splits roll-up from wave.",
        es: "De vez en cuando la ZCIT del Pacífico Oriental, la banda de lluvia pegada a los 10°N, deja de ser una banda: ondula y se rompe en una hilera de vórtices, y algunos se vuelven huracanes. Wang y Magnusdottir (2006) clasificaron estas *rupturas de la ZCIT* a mano en dos tipos: la banda que se enrolla sola en su lugar (*enrollamiento de vórtices*) o una ruptura detonada por una *perturbación que viaja al oeste*, como una onda del este. Solo se habían clasificado cinco temporadas. Construí un clasificador basado en la física que toma esa decisión de forma objetiva con reanálisis. Cada evento se vuelve un punto en un plano (qué tanto de la banda pasa de su estado de ZCIT a uno de vaguada monzónica, y qué tan concentrado se vuelve su giro en niveles bajos) y una línea de decisión separa enrollamiento de onda.",
      },
      stats: [
        { num: "1,205", label: { en: "events classified, 1980–2023", es: "eventos clasificados, 1980–2023" } },
        { num: "74%", label: { en: "accuracy on 54 hand-labelled cases (AUC 0.87)", es: "de acierto en 54 casos etiquetados a mano (AUC 0.87)" } },
        { num: "44 yr", label: { en: "first multidecadal record of breakdown mechanisms", es: "primer registro multidecadal de mecanismos de ruptura" } },
      ],
      body2: {
        en: "A wind-only version of the plane (no neural network required) shows no detectable loss of skill, so it can travel to climate models; I tried exactly that with a 3-km aquaplanet at NCAR (next project). One caveat I keep front and centre: this is a *classifier*, not a detector. It says which mechanism broke the band, not how often breakdowns happen.",
        es: "Una versión del plano que solo usa vientos (sin red neuronal) no muestra pérdida detectable de habilidad, así que puede viajar a modelos climáticos; justo eso intenté con un aquaplaneta de 3 km en NCAR (siguiente proyecto). Una advertencia que mantengo al frente: esto es un *clasificador*, no un detector. Dice qué mecanismo rompió la banda, no con qué frecuencia ocurren las rupturas.",
      },
      media: {
        kind: "video",
        src: "assets/research/itcz-rollup-2000.mp4",
        poster: "assets/research/itcz-rollup-2000-poster.jpg",
        w: 1280, h: 720,
        caption: {
          en: "Vortex roll-up, 15–26 July 2000: GridSat infrared, the ITCZ (orange) and monsoon-trough (green) axes found by a neural network, breakdown seeds, and a time–longitude strip of low-level spin. The ribbon cuts itself into vortices and one becomes Hurricane Daniel.",
          es: "Enrollamiento de vórtices, 15–26 de julio de 2000: infrarrojo GridSat, los ejes de la ZCIT (naranja) y de la vaguada monzónica (verde) detectados por una red neuronal, semillas de ruptura y una franja tiempo–longitud del giro en niveles bajos. La cinta se corta en vórtices y uno se vuelve el huracán Daniel.",
        },
      },
      link: {
        url: "places.html#agu26",
        label: { en: "AGU26 talk details", es: "Detalles de la charla en AGU26" },
      },
    },
    {
      num: "04",
      id: "aquaplanet",
      short: { en: "3-km aquaplanet", es: "Aquaplaneta de 3 km" },
      status: { en: "NSF NCAR summer internship · August 2026", es: "Pasantía de verano en NSF NCAR · agosto 2026" },
      title: {
        en: "Storms on a Water World: a 3-km Aquaplanet at NCAR",
        es: "Tormentas en un mundo de agua: un aquaplaneta de 3 km en NCAR",
      },
      tags: ["MPAS-A", "Aquaplanet", "3 km", "TempestExtremes", "NSF NCAR"],
      body: {
        en: "With Rosimar Ríos-Berríos at NCAR's Mesoscale & Microscale Meteorology Lab, I worked with her global MPAS-Atmosphere simulations of an Earth with no land: 29 million cells, 3-km spacing across the tropics, an ocean whose warmest water sits at 9.5°N, plus twin worlds 4 K warmer and 4 K cooler. I tracked every tropical cyclone and seed with TempestExtremes (after first working out why the native 3-km fields produced 27 million fake lows: lossy compression in the archive) and tested whether the ITCZ-breakdown plane carries over to a model world.",
        es: "Con Rosimar Ríos-Berríos en el Laboratorio de Meteorología de Mesoescala y Microescala de NCAR, trabajé con sus simulaciones globales de MPAS-Atmosphere de una Tierra sin continentes: 29 millones de celdas, 3 km de resolución en los trópicos, un océano cuya agua más cálida está en 9.5°N, y mundos gemelos 4 K más cálido y 4 K más frío. Rastreé cada ciclón tropical y cada semilla con TempestExtremes (después de descubrir por qué los campos nativos de 3 km producían 27 millones de bajas falsas: la compresión con pérdida del archivo) y probé si el plano de rupturas de la ZCIT funciona en un mundo modelado.",
      },
      stats: [
        { num: "137", label: { en: "tropical cyclones in six months of the control world", es: "ciclones tropicales en seis meses del mundo de control" } },
        { num: "~10°", label: { en: "storms form this far poleward of the heaviest rain", es: "así de lejos de la lluvia más intensa, hacia el polo, nacen las tormentas" } },
        { num: "+32%", label: { en: "ITCZ rainfall in the 4 K warmer world, with no shift in latitude", es: "lluvia de la ZCIT en el mundo 4 K más cálido, sin cambio de latitud" } },
      ],
      body2: {
        en: "Storms are born along a strip of low-level spin near 12°N, not under the rain belt at 2.5°N, and none formed south of the equator. The breakdown plane did *not* transfer cleanly: in the model, arbitrary method choices moved it more than the difference between model and observations. That negative result says a lot about what the classifier really measures. How warming changes storm numbers is still tentative here.",
        es: "Las tormentas nacen a lo largo de una franja de giro en niveles bajos cerca de 12°N, no bajo la franja de lluvia en 2.5°N, y ninguna se formó al sur del ecuador. El plano de rupturas *no* se transfirió limpiamente: en el modelo, decisiones arbitrarias de método lo movieron más que la diferencia entre modelo y observaciones. Ese resultado negativo dice mucho de lo que el clasificador realmente mide. Cómo cambia el número de tormentas con el calentamiento sigue siendo tentativo aquí.",
      },
      media: {
        kind: "video",
        src: "assets/research/aquaplanet-3km-globe.mp4",
        poster: "assets/research/aquaplanet-3km-globe-poster.jpg",
        w: 900, h: 1054,
        caption: {
          en: "Rosi's 3-km MPAS-A aquaplanet: precipitation, tropical cyclone tracks coloured by category, the dashed ITCZ (precipitation centroid) and a cloud-top close-up of a Cat 5. Dates follow the model calendar.",
          es: "El aquaplaneta MPAS-A de 3 km de Rosi: precipitación, trayectorias de ciclones coloreadas por categoría, la ZCIT punteada (centroide de precipitación) y un acercamiento a las nubes de un Cat 5. Las fechas siguen el calendario del modelo.",
        },
      },
    },
    {
      num: "05",
      id: "andes",
      short: { en: "Mountains & hurricanes", es: "Montañas y huracanes" },
      status: { en: "Manuscript in preparation · AGU26 poster A51Z-0706", es: "Manuscrito en preparación · póster AGU26 A51Z-0706" },
      title: {
        en: "Why the East Pacific Makes So Many Hurricanes: Ask the Andes",
        es: "Por qué el Pacífico Oriental produce tantos huracanes: pregúntale a los Andes",
      },
      tags: ["MPAS-A", "Orography", "TC Genesis", "ITCZ", "Easterly Waves"],
      body: {
        en: "Per square kilometre of ocean, the eastern North Pacific forms more tropical cyclones than anywhere on Earth: about twice any other basin. Why? In 46 global MPAS-Atmosphere simulations (refined to 15 km over the tropical Pacific and the Americas; the seasons of 2015 and 2025, three members each) we lower the Andes and the Central American mountains to a smooth ramp, together and separately, and count what's left. Remove both ranges and only about a third of the storms remain.",
        es: "Por kilómetro cuadrado de océano, el Pacífico Norte oriental forma más ciclones tropicales que ningún otro lugar del planeta: cerca del doble que cualquier otra cuenca. ¿Por qué? En 46 simulaciones globales de MPAS-Atmosphere (refinadas a 15 km sobre el Pacífico tropical y las Américas; las temporadas de 2015 y 2025, tres miembros cada una) bajamos los Andes y las montañas de Centroamérica a una rampa suave, juntas y por separado, y contamos lo que queda. Quita ambas cordilleras y solo queda cerca de un tercio de las tormentas.",
      },
      stats: [
        { num: "×0.36", label: { en: "TCs left with both ranges removed (78 → 28)", es: "CT que quedan sin ambas cordilleras (78 → 28)" } },
        { num: "5.2 → 2.6", label: { en: "m/s of cyclonic shear along the rain band", es: "m/s de cizalladura ciclónica a lo largo de la banda de lluvia" } },
        { num: "105 → 33", label: { en: "seeds born at 5–10°N", es: "semillas nacidas entre 5 y 10°N" } },
        { num: "32 → 118", label: { en: "Atlantic waves crossing in, which then stop growing", es: "ondas del Atlántico que cruzan, y que luego dejan de crecer" } },
      ],
      body2: {
        en: "The Andes do most of the work. They shelter low-level westerlies at 4–10°N that wrap the ITCZ into a strip of cyclonic shear, where seeds form and easterly waves grow. Take them away and more waves cross from the Atlantic, but they arrive into a band that no longer feeds them (eddy kinetic energy −34%). Removing Central America alone does the opposite and *adds* storms (×1.45, still uncertain). The mountains, it turns out, quietly run the basin. Methods in a [two-page brief (PDF)](agu26/methods-brief.pdf).",
        es: "Los Andes hacen la mayor parte del trabajo. Resguardan *westerlies* de niveles bajos entre 4 y 10°N que envuelven a la ZCIT en una franja de cizalladura ciclónica, donde nacen las semillas y crecen las ondas del este. Quítalos y cruzan más ondas desde el Atlántico, pero llegan a una banda que ya no las alimenta (energía cinética de remolinos −34 %). Quitar solo Centroamérica hace lo contrario y *añade* tormentas (×1.45, aún incierto). Resulta que las montañas dirigen la cuenca calladamente. Métodos en un [resumen de dos páginas (PDF)](agu26/methods-brief.pdf).",
      },
      media: {
        kind: "image",
        src: "assets/research/andes-two-worlds.webp",
        w: 1800, h: 577,
        caption: {
          en: "Real mountains (left, 78 TCs) vs both ranges lowered (right, 28 TCs): genesis density and every storm's birthplace over six simulated seasons at 60–15 km. Glass marks the lowered terrain. Tap to enlarge.",
          es: "Montañas reales (izquierda, 78 CT) vs ambas cordilleras bajadas (derecha, 28 CT): densidad de génesis y el lugar de nacimiento de cada tormenta en seis temporadas simuladas a 60–15 km. El vidrio marca el terreno bajado. Toca para ampliar.",
        },
      },
      link: {
        url: "places.html#agu26",
        label: { en: "AGU26 poster", es: "Póster de AGU26" },
      },
    },
    {
      num: "06",
      id: "rain-belt",
      short: { en: "Rain belt", es: "Franja de lluvia" },
      status: { en: "Side quest · NCAS summer school 2025", es: "Misión secundaria · escuela de verano NCAS 2025" },
      title: {
        en: "The Wandering Rain Belt (a SpeedyWeather side quest)",
        es: "La franja de lluvia errante (una misión secundaria con SpeedyWeather)",
      },
      tags: ["SpeedyWeather.jl", "Julia", "ITCZ", "Idealized Modeling"],
      body: {
        en: "Born at the NCAS Climate Modelling Summer School in the UK: a ladder of idealized experiments with *SpeedyWeather.jl*, climbing from a dry aquaplanet to Earth's continents with a slab ocean (and no mountains), all integrated on a laptop. The punchline of the final rung: the sun migrates 47° of latitude a year, but the ocean's thermal memory pins tropical rain near the equator; with continents and zero orography, 90% of tropical rain still falls over the sea, and monsoon-like reversals appear over all five classic monsoon regions anyway.",
        es: "Nació en la Escuela de Verano de Modelación Climática de NCAS en el Reino Unido: una escalera de experimentos idealizados con *SpeedyWeather.jl*, subiendo desde un aquaplaneta seco hasta los continentes de la Tierra con un océano de capa mixta (y sin montañas), todo integrado en una laptop. El remate del último peldaño: el sol migra 47° de latitud al año, pero la memoria térmica del océano ancla la lluvia tropical cerca del ecuador; con continentes y cero orografía, el 90 % de la lluvia tropical sigue cayendo sobre el mar, y aun así aparecen reversos monzónicos en las cinco regiones monzónicas clásicas.",
      },
      media: {
        kind: "video",
        src: "assets/research/speedy-itcz-healpix.mp4",
        poster: "assets/research/speedy-itcz-healpix-poster.jpg",
        w: 1280, h: 720,
        caption: {
          en: "Every polygon is a real model cell (OctaHEALPix grid). Rainfall glows teal-to-white, and the gold line tracks the rain belt against the sun",
          es: "Cada polígono es una celda real del modelo (malla OctaHEALPix). La lluvia brilla de turquesa a blanco y la línea dorada sigue la franja de lluvia frente al sol",
        },
      },
    },
    {
      num: "07",
      id: "monsoons",
      short: { en: "Monsoons × cyclones", es: "Monzones × ciclones" },
      status: { en: "Next up", es: "Lo que sigue" },
      title: {
        en: "Monsoon and Cyclone Coupling",
        es: "Acoplamiento entre monzón y ciclón",
      },
      tags: ["Monsoon", "TC", "Tropical Dynamics"],
      body: {
        en: "How monsoon onsets and breaks modulate the large-scale environment that tropical cyclones rely on (vorticity, shear, moisture) across the Northern Hemisphere basins. The dynamical-seasonality lens from the GRL paper, pointed at the rest of the tropics.",
        es: "Cómo los inicios y pausas del monzón modulan el ambiente de gran escala del que dependen los ciclones tropicales (vorticidad, cizalladura, humedad) en las cuencas del hemisferio norte. La mirada de estacionalidad dinámica del artículo en GRL, apuntada al resto de los trópicos.",
      },
    },
  ],

  // --------------------------------------------------------------------------
  // PUBLICATIONS — formal list shown at the bottom of research.html
  // --------------------------------------------------------------------------
  publications: [
    {
      year: 2026,
      authors: "Ocegueda Sanchez, J. A., Chavas, D. R., & Baldwin, J. W.",
      title: {
        en: "The Importance of Seed Diversity and Tropical Cyclone Development in the Eastern and Central North Pacific",
        es: "La importancia de la diversidad de semillas y el desarrollo de ciclones tropicales en el Pacífico Norte oriental y central",
      },
      venue: { en: "JGR: Atmospheres (to be submitted)", es: "JGR: Atmospheres (por enviarse)" },
      tag: { en: "In prep.", es: "En prep." },
      note: { en: "Soon", es: "Pronto" },   // shown instead of a "Read" link until there's a URL
    },
    {
      year: 2025,
      authors: "Ocegueda Sanchez, J. A., Chavas, D. R., & Jones, J. J.",
      title: {
        en: "Interannual Variability of Tropical Cyclone Landfalls in the Eastern North Pacific: Environmental Drivers and Implications",
        es: "Variabilidad interanual de las llegadas a tierra de ciclones tropicales en el Pacífico Norte oriental: motores ambientales e implicaciones",
      },
      venue: "Geophysical Research Letters",
      doi: "10.1029/2024GL113807",
      url: "https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2024GL113807",
      tag: { en: "Journal", es: "Revista" },
    },
    {
      year: 2024,
      authors: "Ocegueda Sanchez, J. A., Chavas, D. R., & Jones, J. J.",
      title: {
        en: "Interannual Variability of Tropical Cyclone Landfalls in the Eastern North Pacific (Preprint)",
        es: "Variabilidad interanual de las llegadas a tierra de ciclones tropicales en el Pacífico Norte oriental (Preprint)",
      },
      venue: "ESS Open Archive",
      url: "https://essopenarchive.org/doi/full/10.22541/essoar.173238661.14573770",
      tag: { en: "Preprint", es: "Preprint" },
    },
  ],

  // --------------------------------------------------------------------------
  // PLACES — entries on the world map (places.html)
  // Multiple entries per city are allowed (group via the `city` field).
  // Coordinates in lat/lon. tag examples: Conference | Workshop | Talk |
  // Summer school | Tutorial | Origin | Home base
  // remote: true marks an event attended online (pin renders hollow).
  // brief = one-liner; story = the longer reflection shown in the popup.
  // materials: array of { kind: "pdf" | "video" | "image" | "link", src, label, poster? }
  // --------------------------------------------------------------------------
  places: [
    {
      city: "Guadalajara, MX",
      lat: 20.6597, lon: -103.3496,
      entries: [
        {
          date: "1996-08-01",
          tag: { en: "Origin", es: "Origen" },
          title: { en: "Home", es: "Mi tierra" },
          brief: {
            en: "Where I'm from. Tapatío for life.",
            es: "Mi tierra natal. Tapatío de corazón.",
          },
          story: {
            en: "Physics degree at the Universidad de Guadalajara, with the Best of the Generation medal and a thesis simulating turbidity currents in a volcanic lake. Before that, industrial chemistry at CETI, where a new industrial design earned a Jalisco state innovation award (and a patent). The tacos remain undefeated.",
            es: "Licenciatura en física en la Universidad de Guadalajara, con medalla al Mejor de la Generación y una tesis simulando corrientes de turbidez en un lago volcánico. Antes, química industrial en el CETI, donde un nuevo diseño industrial ganó el premio estatal de innovación de Jalisco (y una patente). Los tacos siguen invictos.",
          },
        },
      ],
    },
    {
      city: "West Lafayette, IN",
      lat: 40.4259, lon: -86.9081,
      entries: [
        {
          date: "2022-08-15",
          tag: { en: "Home base", es: "Base actual" },
          title: { en: "Purdue · EAPS", es: "Purdue · EAPS" },
          brief: {
            en: "Where the Ph.D. is happening. Chavas Group, fourth floor of HAMP.",
            es: "Donde se está haciendo el doctorado. Chavas Group, cuarto piso de HAMP.",
          },
          story: {
            en: "Since 2022: the GRL landfall paper, the seed-diversity paper, the ITCZ-breakdown classifier, MPAS terrain-surgery runs on the Negishi cluster, plus organizing Storm Snacks, TAing the hurricanes course, and founding ClimART.",
            es: "Desde 2022: el artículo de llegadas a tierra en GRL, el artículo de diversidad de semillas, el clasificador de rupturas de la ZCIT, simulaciones de cirugía de terreno con MPAS en el clúster Negishi, además de organizar Storm Snacks, ser TA del curso de huracanes y fundar ClimART.",
          },
        },
        {
          date: "2025-11-08",
          tag: { en: "Outreach", es: "Divulgación" },
          title: { en: "ClimART 2025: Climate × Art competition", es: "ClimART 2025: Concurso Clima × Arte" },
          brief: {
            en: "Founded and organized the first Climate × Art competition at Purdue EAPS. Data can be gorgeous; art can be scientific.",
            es: "Fundé y organicé el primer concurso de Clima × Arte en Purdue EAPS. Los datos pueden ser bellísimos; el arte puede ser científico.",
          },
          materials: [
            { kind: "video", src: "images/climart2025.mp4", poster: "images/climart2025-poster.jpg",
              label: { en: "Winners reel", es: "Video de ganadores" } },
          ],
        },
      ],
    },
    {
      city: "Champaign, IL",
      lat: 40.1164, lon: -88.2434,
      entries: [
        {
          date: "2023-09-15",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "MSCAR 2023: first conference talk", es: "MSCAR 2023: primera charla en congreso" },
          brief: {
            en: "The Midwest Student Conference on Atmospheric Research: first public outing of the ENP landfall work.",
            es: "El congreso estudiantil del Medio Oeste en investigación atmosférica: primera salida pública del trabajo de llegadas a tierra en el ENP.",
          },
          story: {
            en: "Every project has a first audience. This one was students like me, which is the friendliest possible crowd to discover which slides don't work.",
            es: "Todo proyecto tiene una primera audiencia. Esta fue de estudiantes como yo, el público más amable posible para descubrir qué diapositivas no funcionan.",
          },
        },
      ],
    },
    {
      city: "San Francisco, CA",
      lat: 37.7749, lon: -122.4194,
      entries: [
        {
          date: "2023-12-11",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AGU Fall Meeting 2023: ENP landfalls iPoster", es: "AGU Fall Meeting 2023: iPóster de llegadas ENP" },
          brief: {
            en: "First AGU. Presented the landfall-variability work that became the GRL paper.",
            es: "Primer AGU. Presenté el trabajo de variabilidad de llegadas a tierra que se convirtió en el artículo de GRL.",
          },
          story: {
            en: "Twenty-five thousand geoscientists in one building is a weather system of its own. The iPoster format meant animations instead of paper, a preview of how I'd end up telling this story ever since.",
            es: "Veinticinco mil geocientíficos en un edificio son un sistema meteorológico propio. El formato iPóster permitió animaciones en vez de papel, un adelanto de cómo terminaría contando esta historia desde entonces.",
          },
        },
        {
          // The QR code on the AGU26 poster points to https://langosmon.github.io/agu26/
          // (agu26/index.html forwards to agu26/methods-brief.pdf). Keep that folder.
          id: "agu26",
          date: "2026-12-07",
          until: "2026-12-11",          // shows the "Next stop" callout + highlighted pin until this day
          when: { en: "7–11 Dec 2026", es: "7–11 dic 2026" },
          tag: { en: "Conference", es: "Congreso" },
          title: {
            en: "AGU26: an ITCZ-breakdown talk + a mountains-and-hurricanes poster",
            es: "AGU26: charla de rupturas de la ZCIT + póster de montañas y huracanes",
          },
          brief: {
            en: "Two presentations at the Moscone Center, both with Dan Chavas and Jane Baldwin (UC Irvine).",
            es: "Dos presentaciones en el Moscone Center, ambas con Dan Chavas y Jane Baldwin (UC Irvine).",
          },
          schedule: [
            {
              label: { en: "Talk", es: "Charla" },
              when: { en: "Tue 8 Dec · 15:25–15:35", es: "mar 8 dic · 15:25–15:35" },
              where: {
                en: "Moscone West, Room 3001 · A23H-08 · A Multidecadal Climatology of ITCZ Breakdown Events Using a Portable, Physics-Based Classification Framework",
                es: "Moscone West, sala 3001 · A23H-08 · A Multidecadal Climatology of ITCZ Breakdown Events Using a Portable, Physics-Based Classification Framework",
              },
            },
            {
              label: { en: "Poster", es: "Póster" },
              when: { en: "Fri 11 Dec · 08:30–12:00", es: "vie 11 dic · 08:30–12:00" },
              where: {
                en: "Moscone South, Poster Hall ABC · A51Z-0706 · Why Does the East Pacific Produce Tropical Cyclones? The Role of Orography and the ITCZ for Tropical Cyclone Genesis",
                es: "Moscone South, sala de pósteres ABC · A51Z-0706 · Why Does the East Pacific Produce Tropical Cyclones? The Role of Orography and the ITCZ for Tropical Cyclone Genesis",
              },
            },
          ],
          story: {
            en: "The poster's punchline: flatten the Andes and the Central American mountains in a global model and only about a third of East Pacific storms remain. The QR code on the poster opens the two-page methods brief, also below with the poster itself.",
            es: "El remate del póster: aplana los Andes y las montañas de Centroamérica en un modelo global y solo queda cerca de un tercio de las tormentas del Pacífico Oriental. El código QR del póster abre el resumen de métodos de dos páginas, que también está aquí abajo junto con el póster.",
          },
          openMaterials: true,          // materials start expanded for this entry
          materials: [
            { kind: "qr", src: "assets/places/agu26-qr.svg", href: "https://langosmon.github.io/agu26/",
              label: { en: "QR code on the poster", es: "Código QR del póster" },
              note: {
                en: "Scan it to open the two-page *methods in brief*: model setup, terrain experiments, tracking and statistics.",
                es: "Escanéalo para abrir el *resumen de métodos* de dos páginas: configuración del modelo, experimentos de terreno, rastreo y estadística.",
              } },
            { kind: "pdf", src: "agu26/methods-brief.pdf", preview: "agu26/methods-brief.webp",
              label: { en: "Methods in brief (2 pages)", es: "Resumen de métodos (2 páginas)" } },
            { kind: "pdf", src: "assets/places/agu2026-poster-draft.pdf", preview: "assets/places/agu2026-poster-draft.webp",
              label: { en: "Poster (draft; final version after AGU)", es: "Póster (borrador; versión final después de AGU)" } },
          ],
        },
      ],
    },
    {
      city: "Baltimore, MD",
      lat: 39.2904, lon: -76.6122,
      entries: [
        {
          date: "2024-01-29",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AMS Annual Meeting 2024: landfalls talk", es: "AMS Annual Meeting 2024: charla de llegadas a tierra" },
          brief: {
            en: "Oral presentation on ENP landfall drivers at the 6th Special Symposium on Tropical Meteorology.",
            es: "Presentación oral sobre los motores de las llegadas a tierra del ENP en el 6.º Simposio Especial de Meteorología Tropical.",
          },
        },
      ],
    },
    {
      city: "Long Beach, CA",
      lat: 33.7701, lon: -118.1937,
      entries: [
        {
          date: "2024-05-08",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AMS 36th Hurricanes & Tropical Meteorology: talk", es: "AMS 36.ª Huracanes y Meteorología Tropical: charla" },
          brief: {
            en: "The hurricanes conference: an oral on what drives ENP landfall variability, in front of the people who wrote the textbooks.",
            es: "El congreso de huracanes: una charla sobre qué controla la variabilidad de llegadas a tierra del ENP, frente a quienes escribieron los libros de texto.",
          },
        },
      ],
    },
    {
      city: "Honolulu, HI",
      lat: 21.3069, lon: -157.8583,
      entries: [
        {
          date: "2024-06-03",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "Symposium on Hurricane Risk in a Changing Climate", es: "Simposio de Riesgo de Huracanes en un Clima Cambiante" },
          brief: {
            en: "Poster on ENP landfall variability at SHRCC 2024, the risk community's take on the same coastline.",
            es: "Póster sobre la variabilidad de llegadas a tierra del ENP en SHRCC 2024, la mirada de la comunidad de riesgo al mismo litoral.",
          },
          story: {
            en: "A small, sharp meeting about who actually gets hurt by hurricanes. Presenting Mexican landfall science in the middle of the Pacific felt exactly right.",
            es: "Una reunión pequeña y afilada sobre quiénes de verdad salen lastimados por los huracanes. Presentar ciencia de llegadas a tierra mexicanas en medio del Pacífico se sintió exactamente correcto.",
          },
          materials: [
            { kind: "pdf", src: "assets/places/shrcc2024-poster.pdf", preview: "assets/places/shrcc2024-poster.webp", label: { en: "Poster (PDF)", es: "Póster (PDF)" } },
          ],
        },
      ],
    },
    {
      city: "Washington, DC",
      lat: 38.9072, lon: -77.0369,
      entries: [
        {
          date: "2024-09-30",
          tag: { en: "Tutorial", es: "Tutorial" },
          title: { en: "MPAS-Atmosphere & MPAS-JEDI tutorials (NCAR MMM)", es: "Tutoriales MPAS-Atmosphere y MPAS-JEDI (NCAR MMM)" },
          brief: {
            en: "A week at Howard University learning to build, configure, and run MPAS, the model behind the terrain-surgery experiments.",
            es: "Una semana en Howard University aprendiendo a compilar, configurar y correr MPAS, el modelo detrás de los experimentos de cirugía de terreno.",
          },
        },
        {
          date: "2024-12-09",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AGU Fall Meeting 2024: TC seeds poster", es: "AGU Fall Meeting 2024: póster de semillas de CT" },
          brief: {
            en: "Poster on how preexisting disturbance types (shallow vs deep easterly waves vs ITCZ breakdowns) shape the vertical structure of TC seeds.",
            es: "Póster sobre cómo los tipos de perturbaciones preexistentes (ondas del este someras vs profundas vs rupturas de la ZCIT) moldean la estructura vertical de las semillas de CT.",
          },
          story: {
            en: "The pivot meeting: from where storms go (landfalls) to where they come from (seeds). ITCZ-breakdown seeds turned out to spin faster and sit deeper than wave seeds.",
            es: "El congreso bisagra: de a dónde van las tormentas (llegadas a tierra) a de dónde vienen (semillas). Las semillas de rupturas de la ZCIT resultaron girar más rápido y ser más profundas que las de las ondas.",
          },
          materials: [
            { kind: "pdf", src: "assets/places/agu2024-poster.pdf", preview: "assets/places/agu2024-poster.webp", label: { en: "Poster (PDF)", es: "Póster (PDF)" } },
          ],
        },
      ],
    },
    {
      city: "Mexico City, MX",
      lat: 19.4326, lon: -99.1332,
      entries: [
        {
          date: "2025-01-20",
          tag: { en: "Workshop", es: "Taller" },
          title: { en: "ICTP-UNAM Workshop on Global Monsoons", es: "Taller ICTP-UNAM de Monzones Globales" },
          brief: {
            en: "A week at UNAM on monsoon theory, models, and observations, from Hadley cells to deep convection.",
            es: "Una semana en la UNAM sobre teoría, modelos y observaciones de monzones, de las celdas de Hadley a la convección profunda.",
          },
          story: {
            en: "Doing tropical meteorology *in* Mexico, in Spanish, at the national university. The kind of week that reminds you who the science is for.",
            es: "Hacer meteorología tropical *en* México, en español, en la universidad nacional. La clase de semana que te recuerda para quién es la ciencia.",
          },
        },
      ],
    },
    {
      city: "Boulder, CO",
      lat: 40.0150, lon: -105.2705,
      entries: [
        {
          date: "2025-07-28",
          tag: { en: "Workshop", es: "Taller" },
          title: { en: "NCAR CELCIUS: visitor week at MMM", es: "NCAR CELCIUS: semana de visita en MMM" },
          brief: {
            en: "A week at NSF NCAR's Mesoscale & Microscale Meteorology Lab: short science talk + poster on TC seed types in the Eastern and Central Pacific.",
            es: "Una semana en el laboratorio de Meteorología de Mesoescala y Microescala de NSF NCAR: charla corta + póster sobre tipos de semillas de CT en el Pacífico Oriental y Central.",
          },
          story: {
            en: "Hosted by Rosimar Ríos-Berríos. A week of hallway conversations with the people who build the models I run. The seed-types story sharpened fast here.",
            es: "Con Rosimar Ríos-Berríos como anfitriona. Una semana de conversaciones de pasillo con quienes construyen los modelos que yo corro. La historia de tipos de semillas se afiló rápido aquí.",
          },
        },
        {
          id: "ncar2026",
          date: "2026-08-01",
          when: { en: "August 2026", es: "agosto 2026" },
          tag: { en: "Internship", es: "Pasantía" },
          title: { en: "NSF NCAR internship at MMM, with Rosi Ríos-Berríos", es: "Pasantía en NSF NCAR (MMM), con Rosi Ríos-Berríos" },
          brief: {
            en: "Tracking tropical cyclones and their seeds in a 3-km MPAS aquaplanet: an Earth with no land.",
            es: "Rastreando ciclones tropicales y sus semillas en un aquaplaneta MPAS de 3 km: una Tierra sin continentes.",
          },
          story: {
            en: "A year after the CELCIUS week, back at MMM for the real thing: 29-million-cell simulations, a tracker that first found 27 million fake lows (lossy compression!), and a classifier that refused to transfer. Every one of those was a lesson. The globe on my home page comes from these runs.",
            es: "Un año después de la semana CELCIUS, de vuelta en MMM en serio: simulaciones de 29 millones de celdas, un rastreador que primero encontró 27 millones de bajas falsas (¡compresión con pérdida!) y un clasificador que se negó a transferirse. Cada una fue una lección. El globo de mi página de inicio viene de estas corridas.",
          },
          materials: [
            { kind: "video", src: "assets/research/aquaplanet-3km-globe.mp4", poster: "assets/research/aquaplanet-3km-globe-poster.jpg",
              label: { en: "The 3-km aquaplanet", es: "El aquaplaneta de 3 km" } },
          ],
        },
      ],
    },
    {
      city: "Trieste, IT",
      lat: 45.6495, lon: 13.7768,
      remote: true,
      entries: [
        {
          date: "2025-05-05",
          tag: { en: "Summer school", es: "Escuela de verano" },
          title: { en: "ICTP School on Climate Dynamics: AI & Climate Modelling (online)", es: "Escuela ICTP de Dinámica del Clima: IA y Modelación Climática (en línea)" },
          brief: {
            en: "Two weeks of hierarchical climate modelling and machine learning with ICTP (attended remotely, poster included).",
            es: "Dos semanas de modelación climática jerárquica y aprendizaje automático con el ICTP (asistencia remota, póster incluido).",
          },
        },
      ],
    },
    {
      // Held in Cambridge; organised by NCAS with the University of Leeds
      city: "Cambridge, UK",
      lat: 52.2053, lon: 0.1218,
      entries: [
        {
          date: "2025-09-07",
          when: { en: "7–19 Sep 2025", es: "7–19 sep 2025" },
          tag: { en: "Summer school", es: "Escuela de verano" },
          title: { en: "NCAS Climate Modelling Summer School", es: "Escuela de Verano de Modelación Climática NCAS" },
          brief: {
            en: "80 hours inside climate models with the National Centre for Atmospheric Science (run with the University of Leeds), where SpeedyWeather.jl entered my life.",
            es: "80 horas dentro de los modelos climáticos con el National Centre for Atmospheric Science (organizada con la Universidad de Leeds), donde SpeedyWeather.jl entró a mi vida.",
          },
          story: {
            en: "Dynamical cores by day, group project by night, trains to London on the weekend. The ITCZ experiments I started here grew into the rain-belt animation on the home page.",
            es: "Núcleos dinámicos de día, proyecto de equipo de noche, trenes a Londres el fin de semana. Los experimentos de ZCIT que empecé aquí crecieron hasta ser la animación de la franja de lluvia en la página de inicio.",
          },
        },
      ],
    },
    {
      city: "New Orleans, LA",
      lat: 29.9511, lon: -90.0715,
      entries: [
        {
          date: "2025-12-15",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AGU Fall Meeting 2025: seed types poster + GeoBurst", es: "AGU Fall Meeting 2025: póster de tipos de semillas + GeoBurst" },
          brief: {
            en: "Poster on the importance of seed types for TC genesis in the Eastern and Central Pacific (with Chavas & Baldwin), plus a GeoBurst rapid talk.",
            es: "Póster sobre la importancia de los tipos de semillas para la génesis de CT en el Pacífico Oriental y Central (con Chavas y Baldwin), más una charla relámpago GeoBurst.",
          },
          story: {
            en: "The vortex roll-up animation on the poster did the recruiting; the QR code brought people here. If that was you: welcome.",
            es: "La animación del enrollamiento de vórtices en el póster hizo el reclutamiento; el código QR trajo a la gente aquí. Si fuiste tú: bienvenido.",
          },
          materials: [
            { kind: "pdf", src: "assets/places/agu2025-poster.pdf", preview: "assets/places/agu2025-poster.webp", label: { en: "Poster (PDF)", es: "Póster (PDF)" } },
            { kind: "video", src: "assets/places/itcz-vortex-agu25.mp4", poster: "assets/places/itcz-vortex-agu25-poster.jpg",
              label: { en: "ITCZ vortex roll-up animation", es: "Animación del enrollamiento de vórtices de la ZCIT" } },
          ],
        },
      ],
    },
    {
      city: "San Diego, CA",
      lat: 32.7157, lon: -117.1611,
      entries: [
        {
          date: "2026-03-30",
          tag: { en: "Conference", es: "Congreso" },
          title: { en: "AMS 37th Hurricanes: 2nd place student poster 🏆", es: "AMS 37.ª Huracanes: 2.º lugar póster estudiantil 🏆" },
          brief: {
            en: "The seed-types poster earned second place, Outstanding Student Poster Presentation.",
            es: "El póster de tipos de semillas ganó el segundo lugar como Póster Estudiantil Sobresaliente.",
          },
          story: {
            en: "The same coastline Hurricane Hilary soaked in 2023, now full of hurricane scientists. Bringing home an AMS award for East Pacific seeds science felt like the basin finally getting its due.",
            es: "El mismo litoral que el huracán Hilary empapó en 2023, ahora lleno de científicos de huracanes. Traer a casa un premio de la AMS por ciencia de semillas del Pacífico Oriental se sintió como si por fin la cuenca recibiera lo suyo.",
          },
          materials: [
            { kind: "pdf", src: "assets/places/ams2026-poster.pdf", preview: "assets/places/ams2026-poster.webp", label: { en: "Poster (PDF)", es: "Póster (PDF)" } },
            { kind: "pdf", src: "assets/places/ams2026-award.pdf", preview: "assets/places/ams2026-award.webp", label: { en: "Award certificate", es: "Certificado del premio" } },
          ],
        },
      ],
    },
  ],

  // --------------------------------------------------------------------------
  // SCIENCE MAPS — science-maps.html. A list of `sections`; each one holds
  // either `apps` (Streamlit apps: embedded only when the visitor clicks
  // "Launch", so the page itself loads instantly) or `links` (cards that
  // point to other sites). `feature: true` makes a link card full-width.
  // For an app: keep `?embed=true` on embedUrl (it hides Streamlit's menu).
  // --------------------------------------------------------------------------
  scienceMaps: {
    intro: {
      en: "Interactive maps of the atmosphere: an instant ERA5 monthly explorer, an hourly ERA5 app, and the Chavas lab's map tools, including the home of the ventilated potential intensity (vPI) maps.",
      es: "Mapas interactivos de la atmósfera: un explorador mensual de ERA5 al instante, una app de ERA5 por hora y las herramientas de mapas del laboratorio Chavas, incluido el hogar de los mapas de intensidad potencial ventilada (vPI).",
    },
    // Shown on every app's launch screen (an app can override it with its own `note`)
    launchNote: {
      en: "This app reads ERA5 live from NCAR's GDEX archive, so the first map can take 30–60 s, longer if the app has been asleep.",
      es: "Esta app lee ERA5 en vivo del archivo GDEX de NCAR, así que el primer mapa puede tardar de 30 a 60 s, más si la app estaba dormida.",
    },
    sections: [
      {
        key: "era5",
        label: { en: "My apps", es: "Mis apps" },
        title: { en: "ERA5, *any month or hour.*", es: "ERA5, *cualquier mes u hora.*" },
        desc: {
          en: "Both explorers open instantly and never go to sleep: the monthly one reads precomputed maps, the hourly one reads ERA5 straight from the cloud. The classic app below covers pressure levels.",
          es: "Ambos exploradores abren al instante y nunca se duermen: el mensual lee mapas precalculados y el horario lee ERA5 directo de la nube. La app clásica de abajo cubre los niveles de presión.",
        },
        links: [
          {
            feature: true,
            kicker: { en: "New · instant", es: "Nuevo · al instante" },
            title: { en: "ERA5 monthly explorer", es: "Explorador mensual de ERA5" },
            desc: {
              en: "21 variables (precipitation, OLR, SST, winds at three levels, 850–200 hPa shear, mid-level humidity, ω, vorticity…) for every month of 1979–2022. Anomalies against 1991–2020 with significance stippling, wind arrows, region zoom, and a seasonal-cycle chart for any point you click.",
              es: "21 variables (precipitación, OLR, SST, vientos en tres niveles, cizalladura 850–200 hPa, humedad en niveles medios, ω, vorticidad…) para cada mes de 1979–2022. Anomalías respecto a 1991–2020 con punteado de significancia, flechas de viento, zoom por región y una gráfica del ciclo anual en cualquier punto que toques.",
            },
            img: "images/era5-explorer.jpg", w: 1600, h: 900,
            links: [
              { label: { en: "Open the explorer", es: "Abrir el explorador" }, url: "era5.html" },
              { label: { en: "Data & build scripts", es: "Datos y scripts" }, url: "https://github.com/Langosmon/era5-monthly-data" },
            ],
          },
          {
            feature: true,
            kicker: { en: "New · instant · always on", es: "Nuevo · al instante · siempre disponible" },
            title: { en: "ERA5 hourly explorer", es: "Explorador horario de ERA5" },
            desc: {
              en: "Any hour from 1940 to about a week ago at full 0.25° resolution: precipitation, OLR, clouds, water vapour, IVT, CAPE, sea-level pressure with isobars, winds, gusts and temperatures. Your browser reads ERA5 straight from Google's cloud copy (ARCO-ERA5), so there's no server to wake up. Press play to watch a day unfold.",
              es: "Cualquier hora desde 1940 hasta hace una semana a resolución completa de 0.25°: precipitación, OLR, nubes, vapor de agua, IVT, CAPE, presión a nivel del mar con isobaras, vientos, ráfagas y temperaturas. Tu navegador lee ERA5 directo de la copia en la nube de Google (ARCO-ERA5), así que no hay servidor que despertar. Dale play para ver pasar un día.",
            },
            img: "images/era5-hourly.jpg", w: 1600, h: 900,
            links: [
              { label: { en: "Open the hourly explorer", es: "Abrir el explorador horario" }, url: "era5-hourly.html" },
            ],
          },
        ],
        apps: [
          {
            title: { en: "Pressure levels, any hour (classic app)", es: "Niveles de presión, cualquier hora (app clásica)" },
            desc: {
              en: "For upper-air fields the browser can't stream (winds, geopotential, humidity, PV on 11 pressure levels), this app computes maps on demand from NCAR's archive. Slower to start, but every level is there.",
              es: "Para los campos en altura que el navegador no puede transmitir (vientos, geopotencial, humedad, PV en 11 niveles de presión), esta app calcula mapas bajo demanda desde el archivo de NCAR. Tarda más en arrancar, pero ahí están todos los niveles.",
            },
            embedUrl: "https://era5hourlyapp-alfredocegueda.streamlit.app/?embed=true&embed_options=hide_loading_screen",
            openUrl:  "https://era5hourlyapp-alfredocegueda.streamlit.app/",
            repo:     "https://github.com/Langosmon/ERA5_hourly_streamlit",
          },
        ],
      },
      {
        key: "vpi",
        label: { en: "Tropical cyclone potential intensity", es: "Intensidad potencial de ciclones tropicales" },
        title: { en: "vPI, PI, ventilation & GPIv, *from the source.*", es: "vPI, PI, ventilación y GPIv, *desde la fuente.*" },
        desc: {
          en: "These diagnostics used to have their own app here. They now point to their home: Dan Chavas's explorer, built on his ventilated potential intensity theory (*Chavas, Camargo & Tippett 2025, J. Climate*) and his archived dataset. It is faster, and it stays up to date.",
          es: "Estos diagnósticos tenían su propia app aquí. Ahora apuntan a su hogar: el explorador de Dan Chavas, construido sobre su teoría de intensidad potencial ventilada (*Chavas, Camargo y Tippett 2025, J. Climate*) y su conjunto de datos archivado. Es más rápido y se mantiene al día.",
        },
        links: [
          {
            feature: true,
            kicker: { en: "Chavas lab · tcpyVPI", es: "Laboratorio Chavas · tcpyVPI" },
            title: { en: "Ventilated potential intensity explorer", es: "Explorador de intensidad potencial ventilada" },
            desc: {
              en: "Monthly maps of ventilated potential intensity (vPI), potential intensity (PI), the ventilation index and the ventilated genesis potential index (GPIv) from ERA5, with anomalies against a baseline you choose, computed right in your browser.",
              es: "Mapas mensuales de intensidad potencial ventilada (vPI), intensidad potencial (PI), el índice de ventilación y el índice de potencial de génesis ventilado (GPIv) a partir de ERA5, con anomalías respecto a la línea base que elijas, calculadas directo en tu navegador.",
            },
            links: [
              { label: { en: "Open the explorer", es: "Abrir el explorador" }, url: "https://web.ics.purdue.edu/~dchavas/extremewx/tc/tcvpi.html#every-month" },
              { label: { en: "tcpyVPI code", es: "Código tcpyVPI" }, url: "https://github.com/drchavas/tcpyVPI" },
              { label: { en: "Dataset (Zenodo DOI)", es: "Datos (DOI de Zenodo)" }, url: "https://doi.org/10.5281/zenodo.23962176" },
            ],
          },
        ],
      },
      {
        key: "lab",
        label: { en: "Elsewhere in the lab", es: "En otras partes del laboratorio" },
        title: { en: "More maps from *the Chavas lab.*", es: "Más mapas del *laboratorio Chavas.*" },
        desc: {
          en: "These apps precompute their data and draw every map right in your browser, so they open instantly.",
          es: "Estas apps precalculan sus datos y dibujan cada mapa directo en tu navegador, así que abren al instante.",
        },
        links: [
          {
            kicker: { en: "Hub", es: "Portal" },
            title: { en: "ExtremeWX", es: "ExtremeWX" },
            desc: {
              en: "The lab's hub for weather and climate extremes, including EarthVis: an animated globe of ERA5 monthly climatologies with flowing 850-hPa winds.",
              es: "El portal del laboratorio sobre extremos del tiempo y el clima, con EarthVis: un globo animado de climatologías mensuales de ERA5 con vientos de 850 hPa en movimiento.",
            },
            url: "https://extremewx.org",
          },
          {
            kicker: { en: "Tropical cyclones", es: "Ciclones tropicales" },
            title: { en: "TC Viewer", es: "TC Viewer" },
            desc: {
              en: "Every storm in the IBTrACS best-track archive: one storm, a day in history, a month or any date range, refreshed every six hours.",
              es: "Cada tormenta del archivo IBTrACS: una tormenta, un día de la historia, un mes o cualquier rango de fechas, actualizado cada seis horas.",
            },
            url: "https://tcviewer.org",
          },
          {
            kicker: { en: "ENSO", es: "ENOS" },
            title: { en: "El Niño / La Niña", es: "El Niño / La Niña" },
            desc: {
              en: "Type a place and see how El Niño and La Niña typically shift its weather, with side-by-side composite maps.",
              es: "Escribe un lugar y ve cómo El Niño y La Niña suelen cambiar su clima, con mapas compuestos lado a lado.",
            },
            url: "https://elninolanina.org",
          },
        ],
      },
    ],
  },


  // --------------------------------------------------------------------------
  // CV — embedded PDF
  // --------------------------------------------------------------------------
  cv: {
    intro: {
      en: "My CV is embedded below. Use the download button to save a copy.",
      es: "Mi CV está incrustado abajo. Usa el botón de descarga para guardar una copia.",
    },
    pdf: "files/cv.pdf",
  },

  // --------------------------------------------------------------------------
  // SITE LINKS — navigation labels + footer. `num` is the chapter number the
  // sub-pages show in their section labels (keep in nav order).
  // --------------------------------------------------------------------------
  nav: [
    { href: "index.html",    key: "home",     label: { en: "Home",         es: "Inicio" } },
    { href: "research.html", key: "research", num: "01", label: { en: "Research",     es: "Investigación" } },
    { href: "science-maps.html", key: "science", num: "02", label: { en: "Science Maps", es: "Mapas Científicos" } },
    { href: "places.html",   key: "places",   num: "03", label: { en: "Places",       es: "Lugares" } },
    { href: "cv.html",       key: "cv",       num: "04", label: { en: "CV",           es: "CV" } },
  ],

  links: {
    elsewhere: [
      { label: "GitHub",   href: "https://github.com/Langosmon" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/josé-alfredo-ocegueda-sanchez-a3598b122/" },
      { label: "ORCID",    href: "https://orcid.org/0009-0009-1982-2331" },
      { label: "Twitter",  href: "https://twitter.com/joceguedasan" },
    ],
  },

  // --------------------------------------------------------------------------
  // FOOTER — the closing line. Lean foodie/Jalisco here.
  // --------------------------------------------------------------------------
  footer: {
    cta: {
      en: "Always up to talk *cyclones, ITCZ, or tacos.*",
      es: "Siempre dispuesto a hablar de *ciclones, ZCIT o tacos.*",
    },
  },
};
