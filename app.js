// BAHARD MIRATI — Aplicación Web-to-APK & Google Play Ready (PE360)
(function () {
  const DATA = window.BAHARD_DATA || {};

  // --- I18N DICTIONARY ---
  const I18N = {
    es: {
      tagline: "El resplandor que abre camino al diseño divino",
      biblicalBtn: "Estándar Bíblico",
      navHome: "Inicio", navSocial: "Red", navDecrees: "Decretos", navAI: "Soporte IA", navProfile: "Perfil",
      menuInfo: "Acerca de / Pilares", menuProfile: "Perfil del usuario",
      homeTitle: "Página de inicio",
      menuSection: "Menú / Inicio"
    },
    en: {
      tagline: "The radiance that opens the way to divine design",
      biblicalBtn: "Biblical Standard",
      navHome: "Home", navSocial: "Network", navDecrees: "Decrees", navAI: "AI Support", navProfile: "Profile",
      menuInfo: "About / Pillars", menuProfile: "User Profile",
      homeTitle: "Home Page",
      menuSection: "Menu / Home"
    },
    pt: {
      tagline: "O resplendor que abre caminho ao desenho divino",
      biblicalBtn: "Padrão Bíblico",
      navHome: "Início", navSocial: "Rede", navDecrees: "Decretos", navAI: "Suporte IA", navProfile: "Perfil",
      menuInfo: "Sobre / Pilares", menuProfile: "Perfil do usuário",
      homeTitle: "Página Inicial",
      menuSection: "Menu / Início"
    },
    fr: {
      tagline: "L'éclat qui ouvre la voie au dessein divin",
      biblicalBtn: "Standard Biblique",
      navHome: "Accueil", navSocial: "Réseau", navDecrees: "Décrets", navAI: "Support IA", navProfile: "Profil",
      menuInfo: "À propos / Piliers", menuProfile: "Profil utilisateur",
      homeTitle: "Page d'accueil",
      menuSection: "Menu / Accueil"
    }
  };

  // --- HISTORY STACK & ANDROID BACK HANDLER ---
  let historyStack = ["inicio"];

  // --- STATE ---
  let state = {
    route: "inicio",
    soundMuted: false,
    lang: "es",
    user: null,
    users: [],
    blockedUsers: [],
    reportedPosts: [],
    reportedAI: [],
    posts: [
      {
        id: "post_1",
        author: "Juan Carlos Farías",
        role: "Líder de Comunidad 🇻🇪",
        time: "Hace 2 horas",
        text: "«¡Unidos en el diseño divino! Hoy activamos con la comunidad el decreto de ASENTAMIENTO en nuestra región. La semilla celestial sigue brotando con fuerza en la tierra de gracia. No somos espectadores, somos sal de la tierra.» #BahardMirati #PE360 #GobernanzaEspiritual #Venezuela",
        image: "assets/images/visual_01.jpg",
        location: "Asamblea Territorial · Caracas, VE",
        likes: 1248,
        comments: [
          { author: "María Elena", text: "¡Amén! Firmeza y fidelidad en lo poco y en lo mucho." },
          { author: "Gabriel V.", text: "Presentes desde Miranda, Venezuela." }
        ],
        shares: 185
      },
      {
        id: "post_2",
        author: "Elena Vásquez",
        role: "Vigía Territorial",
        time: "Hace 4 horas",
        text: "Agradecida por la revelación de los Códigos Lingüísticos PE360. El decreto de Paz y Kairos ha traído un orden extraordinario en nuestras reuniones. ¡Es el tiempo señalado!",
        decree: "Méh káios saláh, míah sáh lah.",
        likes: 542,
        comments: [],
        shares: 45
      }
    ],
    notifications: [
      { id: 1, title: "Nuevo Decreto Activado", desc: "Manifestación · Sakína Masái Lanáa Sinbóo", time: "Hace 15 min", unread: true },
      { id: 2, title: "12 Encuestas Oficiales PE360", desc: "Tu participación fortalece la Luz Pública 3.0", time: "Hace 1 hora", unread: true },
      { id: 3, title: "Álbum Sentidos Disponible", desc: "Escúchalo en 11 idiomas en YouTube Music", time: "Hoy", unread: false }
    ],
    countryStats: {
      "Venezuela": 642, "Colombia": 184, "España": 129, "Estados Unidos": 118,
      "México": 95, "Argentina": 82, "Chile": 64, "Perú": 58, "Brasil": 47, "Otros": 91
    },
    completedSurveys: [],
    activeSurvey: 1,
    aiMessages: [
      {
        id: "ai_welcome",
        role: "bot",
        text: "¡Shalom y bendiciones! Soy el Asistente IA Oficial de BAHARD MIRATI (PE360). Tengo indexados los 8 documentos oficiales (Teo-Mayordomía, CADEI, Ecosistema Global de Impacto 360, Compendio de Decretos, las 12 Encuestas, El Latido que Nos Falta y Libro PE360). ¿Qué deseas consultar hoy?"
      }
    ]
  };

  function loadLocalState() {
    try {
      const saved = localStorage.getItem("bahard_mirati_state_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.user) state.user = parsed.user;
        if (parsed.users) state.users = parsed.users;
        if (parsed.blockedUsers) state.blockedUsers = parsed.blockedUsers;
        if (parsed.reportedPosts) state.reportedPosts = parsed.reportedPosts;
        if (parsed.posts && parsed.posts.length) state.posts = parsed.posts;
        if (parsed.countryStats) state.countryStats = parsed.countryStats;
        if (parsed.completedSurveys) state.completedSurveys = parsed.completedSurveys;
        if (parsed.lang) state.lang = parsed.lang;
      }
    } catch (e) {}
  }

  function saveLocalState() {
    try {
      localStorage.setItem("bahard_mirati_state_v1", JSON.stringify({
        user: state.user,
        users: state.users,
        blockedUsers: state.blockedUsers,
        reportedPosts: state.reportedPosts,
        posts: state.posts,
        countryStats: state.countryStats,
        completedSurveys: state.completedSurveys,
        lang: state.lang
      }));
    } catch (e) {}
  }

  // --- NATIVE DOWNLOAD ADAPTER (APK / APPMINT + WEB FALLBACK) ---
  window.descargarArchivoNativo = async function (data, fileName, mimeType) {
    try {
      const mime = mimeType || "application/octet-stream";
      if (typeof data === "string" && (data.startsWith("assets/") || data.startsWith("./assets/"))) {
        if (window.AppMint && typeof window.AppMint.downloadFile === "function") {
          const res = await fetch(data);
          if (res.ok) {
            const blob = await res.blob();
            const reader = new FileReader();
            reader.onloadend = function () {
              window.AppMint.downloadFile(reader.result, fileName, mime);
              showToast("Guardado en Descargas: " + fileName);
            };
            reader.readAsDataURL(blob);
            return;
          }
        }
        const a = document.createElement("a");
        a.href = data;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast("Descargando: " + fileName);
        return;
      }
      if (window.AppMint && typeof window.AppMint.downloadFile === "function") {
        window.AppMint.downloadFile(data, fileName, mime);
        showToast("Descargando en tu dispositivo: " + fileName);
        return;
      }
      const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 250);
      showToast("Descarga iniciada: " + fileName);
    } catch (err) {
      showToast("No se pudo iniciar la descarga de " + fileName);
    }
  };

  window.openImageModal = function (src, title, desc) {
    const body = document.getElementById("action-modal-body");
    const modal = document.getElementById("action-modal");
    if (!body || !modal) return;
    body.innerHTML = `
      <div class="space-y-3">
        <div class="flex items-center justify-between gap-2">
          <button onclick="closeModal('action-modal')" class="btn-back-premium">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>
            <span>${esc(t("back", "Volver"))}</span>
          </button>
          <span class="text-xs font-bold text-amber-300 truncate">${esc(title || "Vista ampliada")}</span>
          <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white text-lg">✕</button>
        </div>
        <img src="${esc(src)}" alt="${esc(title || "")}" class="w-full max-h-[65vh] object-contain rounded-xl border border-amber-400/35 bg-slate-950/70" />
        ${desc ? `<p class="text-xs text-slate-200 leading-relaxed text-center">${esc(desc)}</p>` : ""}
      </div>
    `;
    modal.classList.remove("hidden");
  };

  window.descargarDocumentoPDF = async function (relativeUrl, fileName) {
    try {
      if (window.AppMint && typeof window.AppMint.downloadFile === "function") {
        const res = await fetch(relativeUrl);
        if (res.ok) {
          const blob = await res.blob();
          const reader = new FileReader();
          reader.onloadend = function () {
            window.AppMint.downloadFile(reader.result, fileName, "application/pdf");
            showToast("Guardado en Descargas: " + fileName);
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
      const a = document.createElement("a");
      a.href = relativeUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast("Descargando " + fileName);
    } catch (e) {
      const a = document.createElement("a");
      a.href = relativeUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // --- UTILITIES ---
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  window.showToast = function (msg) {
    const box = document.getElementById("toast-box");
    if (!box) return;
    box.textContent = msg;
    box.classList.remove("hidden");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => box.classList.add("hidden"), 2800);
  };

  window.navigate = function (route, pushToHistory) {
    if (pushToHistory !== false && state.route !== route) {
      historyStack.push(route);
      try {
        history.pushState({ route }, "", "#" + route);
      } catch (e) {}
    }
    state.route = route;
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.goBack = function () {
    // 1. Close open modals/menus first
    const openModals = ["search-modal", "notif-modal", "action-modal"];
    for (const mid of openModals) {
      const el = document.getElementById(mid);
      if (el && !el.classList.contains("hidden")) {
        el.classList.add("hidden");
        return true;
      }
    }
    const langDrop = document.getElementById("lang-dropdown");
    const menuDrop = document.getElementById("main-menu-dropdown");
    if (langDrop && !langDrop.classList.contains("hidden")) {
      langDrop.classList.add("hidden");
      return true;
    }
    if (menuDrop && !menuDrop.classList.contains("hidden")) {
      menuDrop.classList.add("hidden");
      return true;
    }

    // 2. Step back in view stack
    if (historyStack.length > 1) {
      historyStack.pop();
      const prev = historyStack[historyStack.length - 1] || "inicio";
      state.route = prev;
      try {
        history.replaceState({ route: prev }, "", "#" + prev);
      } catch (e) {}
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
      return true;
    }

    if (state.route !== "inicio") {
      historyStack = ["inicio"];
      state.route = "inicio";
      render();
      return true;
    }
    return false;
  };

  // Sync with browser popstate & Android WebView back handlers
  window.addEventListener("popstate", () => {
    if (historyStack.length > 1) {
      historyStack.pop();
      state.route = historyStack[historyStack.length - 1] || "inicio";
      render();
    } else if (state.route !== "inicio") {
      state.route = "inicio";
      render();
    }
  });

  window.addEventListener("appmint:back", (ev) => {
    if (window.goBack()) {
      if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
    }
  });

  if (window.AppMint && typeof window.AppMint.setBackHandler === "function") {
    try {
      window.AppMint.setBackHandler(() => window.goBack());
    } catch (e) {}
  }

  window.toggleLangMenu = function () {
    document.getElementById("lang-dropdown").classList.toggle("hidden");
    document.getElementById("main-menu-dropdown").classList.add("hidden");
  };

  window.toggleMainMenu = function () {
    document.getElementById("main-menu-dropdown").classList.toggle("hidden");
    document.getElementById("lang-dropdown").classList.add("hidden");
  };

  function t(key, fallback) {
    const gDict = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const lDict = (I18N && I18N[state.lang]) || {};
    return gDict[key] || lDict[key] || ((window.BAHARD_I18N && window.BAHARD_I18N.es && window.BAHARD_I18N.es[key]) || fallback || key);
  }
  window.t = t;

  const LOC_IMG_MAP = {
    banner:       { es: "assets/images/placa_bahard_mirati.png", file: "01_banner_bahard_mirati.png" },
    logo:         { es: "assets/images/logo_pe360_header.png",   file: "02_logo_pe360.png" },
    decretos:     { es: "assets/images/btn_decretos.png",        file: "03_decretos.png" },
    libros:       { es: "assets/images/btn_libros_musica.png",   file: "04_libros_musica.png" },
    redes:        { es: "assets/images/btn_redes.png",           file: "05_redes_sociales.png" },
    entrevista:   { es: "assets/images/btn_entrevista.png",      file: "06_entrevista_pe360.png" },
    encuestas:    { es: "assets/images/btn_encuestas.png",       file: "07_encuestas.png" },
    soporte_ia:   { es: "assets/images/btn_contacto_ia.png",     file: "08_contacto_soporte_ia.png" },
    somos:        { es: "assets/images/btn_somos.png",           file: "09_somos.png" },
    proyecciones: { es: "assets/images/btn_proyecciones.png",    file: "10_proyecciones.png" }
  };
  function locImg(key) {
    const entry = LOC_IMG_MAP[key];
    if (!entry) return "";
    const lang = state.lang || "es";
    if (lang === "es") return entry.es;
    return "assets/images/i18n/" + lang + "/" + entry.file;
  }
  window.locImg = locImg;


  window.setLang = function (lang) {
    const valid = (window.BAHARD_LANGS || []).map((l) => l.code);
    const chosen = valid.includes(lang) ? lang : "en";
    state.lang = chosen;
    try { localStorage.setItem("bahard_lang", chosen); } catch (e) {}
    const meta = window.getLangMeta ? window.getLangMeta(chosen) : { code: chosen, dir: "ltr", native: chosen.toUpperCase(), flag: "🌐" };
    document.documentElement.lang = chosen;
    document.documentElement.dir = meta.dir || "ltr";
    const badge = document.getElementById("current-lang-badge");
    if (badge) badge.textContent = chosen.toUpperCase();
    document.querySelectorAll("[data-lang-opt]").forEach((btn) => {
      btn.classList.toggle("active-lang", btn.getAttribute("data-lang-opt") === chosen);
    });
    const dd = document.getElementById("lang-dropdown");
    if (dd) dd.classList.add("hidden");
    applyI18n();
    saveLocalState();
    render();
    showToast((meta.flag || "🌐") + " " + (meta.native || chosen.toUpperCase()));
  };

  function applyI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      const val = t(k, "");
      if (val) el.textContent = val;
    });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
      const k = el.getAttribute("data-i18n-ph");
      const val = t(k, "");
      if (val) el.placeholder = val;
    });
    const searchInp = document.getElementById("global-search-input");
    if (searchInp) searchInp.placeholder = t("searchModalPh", t("searchPlaceholder", searchInp.placeholder));
    const footerVerse = document.querySelector("footer > div:first-child");
    if (footerVerse) footerVerse.textContent = t("footerVerse", footerVerse.textContent);
    const footerP = document.querySelector("footer > p");
    if (footerP) footerP.innerHTML = "<strong>" + esc(t("footerDisclaimerTitle")) + "</strong> " + esc(t("footerDisclaimer"));
    const hLogo = document.getElementById("header-logo-img");
    if (hLogo && typeof locImg === "function") hLogo.src = locImg("logo");
    if (typeof applySoundMuteState === "function") applySoundMuteState();
  }

  window.downloadLocalizedDoc = function (docPrefix, langCode) {
    const code = langCode || state.lang || "es";
    const fileName = docPrefix + "_" + code + ".pdf";
    const relPath = "assets/docs/i18n/" + fileName;
    if (typeof window.descargarArchivoNativo === "function") {
      window.descargarArchivoNativo(relPath, fileName, "application/pdf");
    } else if (typeof window.descargarDocumentoPDF === "function") {
      window.descargarDocumentoPDF(relPath, fileName);
    }
  };

  function docDownloadWidget(docPrefix, labelKey) {
    const lang = state.lang || "es";
    const meta = window.getLangMeta ? window.getLangMeta(lang) : { native: lang.toUpperCase(), flag: "🌐" };
    const langs = window.BAHARD_LANGS || [];
    const selId = "sel-" + docPrefix.replace(/[^a-zA-Z0-9]/g, "");
    return `
      <div class="doc-dl-widget">
        <button type="button" onclick="downloadLocalizedDoc('${docPrefix}', '${lang}')" class="gold-btn px-3.5 py-2 rounded-xl text-[11px] font-bold">
          📥 ${esc(t(labelKey))} (PDF · ${esc(meta.native)})
        </button>
        <div class="flex items-center gap-1.5">
          <select id="${selId}" class="doc-lang-select" aria-label="${esc(t("otherLangLabel"))}" onchange="if(this.value){ downloadLocalizedDoc('${docPrefix}', this.value); this.value=''; }">
            <option value="">🌐 ${esc(t("otherLangLabel"))}</option>
            ${langs.map((l) => `<option value="${l.code}">${l.flag} ${esc(l.native)} (${l.short})</option>`).join("")}
          </select>
        </div>
      </div>
    `;
  }

  window.closeModal = function (id) {
    document.getElementById(id).classList.add("hidden");
  };

  window.openSearchModal = function () {
    document.getElementById("search-modal").classList.remove("hidden");
    document.getElementById("global-search-input").focus();
    runGlobalSearch("");
  };

  window.runGlobalSearch = function (q) {
    const container = document.getElementById("global-search-results");
    const term = q.trim().toLowerCase();
    const items = [
      { title: "Somos · Los 3 Pilares Fundacionales", route: "somos", cat: "Acerca de" },
      { title: "Pilar I · Teo-Mayordomía Global", route: "teo-mayordomia", cat: "Constitución" },
      { title: "Pilar II · Corporación CADEI", route: "cadei", cat: "Autonomía" },
      { title: "Pilar III · Ecosistema Global de Impacto 360 (23 Proyectos)", route: "ecosistema", cat: "Venture Builder" },
      { title: "Decretos · Códigos Lingüísticos Espirituales PE360", route: "decretos", cat: "11 Decretos" },
      { title: "Encuestas · Las Primeras 12 Encuestas Oficiales", route: "encuestas", cat: "Participación" },
      { title: "Entrevista PE360 · El Latido que Nos Falta (P00–P35)", route: "entrevista", cat: "Documental" },
      { title: "Estándar Bíblico de Liderazgo (2 Pedro 1:5-7)", route: "estandar-biblico", cat: "8 Atributos" },
      { title: "Libros (4) y Álbum Sentidos (11 Idiomas)", route: "libros-musica", cat: "Biblioteca" },
      { title: "Proyecciones · Visión Futuro 5 y 10 Años", route: "proyecciones", cat: "Futuro" },
      { title: "Redes Sociales · YouTube, TikTok, WhatsApp, GoFundMe", route: "redes", cat: "Comunidad" },
      { title: "Soporte IA · Asistente Virtual PE360", route: "soporte-ia", cat: "Inteligencia Artificial" },
      { title: "Política de Privacidad y Términos de Uso", route: "privacidad", cat: "Legal" }
    ];
    const matches = term
      ? items.filter((i) => i.title.toLowerCase().includes(term) || i.cat.toLowerCase().includes(term))
      : items;

    let html = matches.map((m) => `
      <button onclick="navigate('${m.route}'); closeModal('search-modal')" class="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-amber-500/20 border border-white/10 flex items-center justify-between gap-2">
        <span class="font-medium text-white">${esc(m.title)}</span>
        <span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 shrink-0">${esc(m.cat)}</span>
      </button>
    `).join("");

    if (term.length >= 3 && DATA.decrees) {
      const decMatches = DATA.decrees.filter((d) =>
        (d.phase + " " + d.code + " " + d.interpretation).toLowerCase().includes(term)
      );
      html += decMatches.map((d) => `
        <button onclick="navigate('decretos'); closeModal('search-modal')" class="w-full text-left p-2.5 rounded-xl bg-amber-900/20 hover:bg-amber-500/20 border border-amber-400/30">
          <div class="font-bold text-amber-300">📜 Decreto: ${esc(d.phase)}</div>
          <div class="text-slate-300 truncate">${esc(d.code)}</div>
        </button>
      `).join("");
    }
    container.innerHTML = html || '<div class="text-slate-400 text-center py-4">Sin resultados para "' + esc(q) + '"</div>';
  };

  window.openNotifModal = function () {
    const list = document.getElementById("notif-list");
    list.innerHTML = state.notifications.map((n) => `
      <div class="p-3 rounded-xl bg-white/5 border ${n.unread ? "border-amber-400/50" : "border-white/10"}">
        <div class="flex justify-between items-center gap-2">
          <span class="font-bold text-amber-300">${esc(n.title)}</span>
          <span class="text-[10px] text-slate-400 shrink-0">${esc(n.time)}</span>
        </div>
        <p class="text-slate-300 mt-1">${esc(n.desc)}</p>
      </div>
    `).join("");
    const dot = document.getElementById("notif-dot");
    if (dot) dot.classList.add("hidden");
    document.getElementById("notif-modal").classList.remove("hidden");
  };

  window.openSecurityModal = function () {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="closeModal('action-modal')" class="btn-back-premium"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <h3 class="font-bold text-amber-300 text-sm">🛡️ Seguridad y Privacidad</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed mb-3">
        Tus datos en <strong>BAHARD MIRATI</strong> se almacenan localmente en tu dispositivo sin rastreadores publicitarios de terceros.
      </p>
      <div class="space-y-2 text-xs">
        <label class="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
          <span>Perfil visible en la Red Social</span>
          <input type="checkbox" checked class="accent-amber-400" />
        </label>
        <label class="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
          <span>Alertas de nuevos Decretos</span>
          <input type="checkbox" checked class="accent-amber-400" />
        </label>
      </div>
      <button onclick="closeModal('action-modal'); showToast('Preferencias guardadas')" class="gold-btn w-full py-2.5 rounded-xl mt-4 text-sm">Guardar</button>
    `;
    document.getElementById("action-modal").classList.remove("hidden");
  };

  window.openPasswordModal = function () {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="closeModal('action-modal')" class="btn-back-premium"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <h3 class="font-bold text-amber-300 text-sm">🔑 Cambio de Contraseña</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <form onsubmit="handleChangePassword(event)" class="space-y-3 text-xs">
        <input type="password" id="new-pass-1" required minlength="6" placeholder="Nueva contraseña (mín. 6 caracteres)" class="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white" />
        <input type="password" id="new-pass-2" required minlength="6" placeholder="Confirmar nueva contraseña" class="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white" />
        <button type="submit" class="gold-btn w-full py-2.5 rounded-xl text-sm">Actualizar Contraseña</button>
      </form>
    `;
    document.getElementById("action-modal").classList.remove("hidden");
  };

  window.handleChangePassword = function (e) {
    e.preventDefault();
    const p1 = document.getElementById("new-pass-1").value;
    const p2 = document.getElementById("new-pass-2").value;
    if (p1 !== p2) return showToast("Las contraseñas no coinciden");
    if (state.user) {
      state.user.password = p1;
      saveLocalState();
    }
    closeModal("action-modal");
    showToast("Contraseña actualizada correctamente");
  };

  // Clears ONLY temporary cache without destroying active session or blocked users
  window.clearLocalCache = function () {
    try {
      localStorage.removeItem("bahard_mirati_temp_cache");
      sessionStorage.removeItem("bahard_mirati_temp_cache");
    } catch (e) {}
    showToast("Caché temporal limpiada (tu sesión y bloqueos se mantienen intactos)");
  };

  window.logoutUser = function () {
    state.user = null;
    saveLocalState();
    showToast("Sesión cerrada");
    navigate("login");
  };

  // Two-step account deletion for Google Play Store compliance
  window.deleteAccountPrompt = function () {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="closeModal('action-modal')" class="btn-back-premium"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <h3 class="font-bold text-red-400 text-sm">⚠️ Eliminar Cuenta (Paso 1 de 2)</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed mb-4">
        Esta acción eliminará de forma permanente tu perfil, publicaciones locales y preferencias almacenadas en este dispositivo.
      </p>
      <div class="flex gap-2">
        <button onclick="closeModal('action-modal')" class="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-semibold">Cancelar</button>
        <button onclick="deleteAccountStep2()" class="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs">Continuar →</button>
      </div>
    `;
    document.getElementById("action-modal").classList.remove("hidden");
  };

  window.deleteAccountStep2 = function () {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="deleteAccountPrompt()" class="touch-target rounded-xl bg-white/10 text-amber-200 px-2.5 text-xs font-bold">← Atrás</button>
        <h3 class="font-bold text-red-400 text-sm">Confirmación Final (Paso 2 de 2)</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <p class="text-xs text-slate-300 leading-relaxed mb-3">
        ¿Confirmas el borrado definitivo de todos tus datos locales (<code>localStorage</code> y <code>sessionStorage</code>)?
      </p>
      <div class="p-3 rounded-xl bg-white/5 border border-white/10 text-[11px] text-slate-300 mb-4">
        Para solicitar el borrado externo de datos de comunidad, visita nuestro enlace público de contacto:
        <a href="https://zoningo.app/juan-carlos-farias-salazar" target="_blank" rel="noopener" class="text-amber-300 underline block mt-1 break-all">https://zoningo.app/juan-carlos-farias-salazar</a>
      </div>
      <div class="flex gap-2">
        <button onclick="closeModal('action-modal')" class="flex-1 py-2.5 rounded-xl bg-white/10 text-xs font-semibold">No, conservar</button>
        <button onclick="executeAccountDeletion()" class="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs">Sí, eliminar todo</button>
      </div>
    `;
  };

  window.executeAccountDeletion = function () {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {}
    state.user = null;
    state.users = [];
    state.blockedUsers = [];
    state.completedSurveys = [];
    closeModal("action-modal");
    showToast("Todos tus datos locales han sido eliminados");
    navigate("inicio");
  };

  function subpageHeader(title, subtitle) {
    return `
      <div class="flex items-center gap-3 mb-4">
        <button onclick="goBack()" class="btn-back-premium shrink-0"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <div class="min-w-0">
          <h2 class="font-serif-royal text-lg sm:text-2xl font-bold gold-gradient-text leading-tight">${esc(title)}</h2>
          ${subtitle ? `<p class="text-xs text-slate-300 truncate">${esc(subtitle)}</p>` : ""}
        </div>
      </div>
    `;
  }

  // --- VIEW RENDERERS ---

  function renderInicio() {
    const dict = I18N[state.lang] || I18N.es;
    return `
      <!-- HERO PORTAL BANNER -->
      <section class="relative mb-4">
        <img src="assets/images/hero_bahard_espejo.jpg" alt="Portal BAHARD MIRATI" class="w-full max-w-[540px] h-auto object-contain mx-auto block rounded-2xl" />
        <div class="w-full max-w-[540px] mx-auto mt-1 px-1">
          <img src="${locImg('banner')}" alt="BAHARD MIRATI — El resplandor que abre camino al diseño divino" class="w-full h-auto block mx-auto gold-plaque-glow" style="mix-blend-mode: lighten;" />
        </div>
      </section>

      <!-- ANTEPORTADA PROFÉTICA -->
      <section class="ornate-quote-box rounded-2xl p-4 sm:p-6 mb-5 relative overflow-hidden">
        <div class="text-xs sm:text-sm text-slate-100 leading-relaxed space-y-3 text-center max-w-3xl mx-auto">
          <p class="italic text-amber-50">
            «${esc(t('manifesto1'))}»
          </p>
          <p>
            ${esc(t('manifesto2'))}
          </p>
          <p class="font-medium text-amber-100">
            ${esc(t('manifesto3'))}
          </p>
          <div class="pt-1 text-xs font-bold text-amber-300 tracking-wide">
            ${esc(t('manifestoRef'))}
          </div>
        </div>
        <div class="mt-4 pt-3 border-t border-amber-400/25 text-center">
          <span class="font-serif-royal text-base sm:text-lg font-extrabold text-amber-400 tracking-widest">ROI SAMA ELI</span>
          <div class="text-[11px] text-slate-300">«El Dios que me ve, mi Dios escucha»</div>
        </div>
      </section>

      <!-- MENÚ PRINCIPAL 8 MÓDULOS -->
      <section class="mb-5">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-serif-royal text-lg font-bold text-amber-300 flex items-center gap-2">✨ ${dict.menuSection}</h2>
          <button onclick="navigate('estandar-biblico')" class="text-xs text-amber-300 underline hover:text-amber-200 py-1 px-2">⚖️ ${esc(t("biblicalBtn", "Estándar Bíblico"))}</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button onclick="navigate('somos')" class="nav-card menu-btn">
            <img src="${locImg('somos')}" alt="Somos - Misión y Visión" />
          </button>
          <button onclick="navigate('encuestas')" class="nav-card menu-btn">
            <img src="${locImg('encuestas')}" alt="Encuestas - Formularios de Preguntas" />
          </button>
          <button onclick="navigate('decretos')" class="nav-card menu-btn">
            <img src="${locImg('decretos')}" alt="Decretos - Secretos Espirituales" />
          </button>
          <button onclick="navigate('entrevista')" class="nav-card menu-btn">
            <img src="${locImg('entrevista')}" alt="Entrevista PE360 - Página Ilustrada" />
          </button>
          <button onclick="navigate('redes')" class="nav-card menu-btn">
            <img src="${locImg('redes')}" loading="lazy" alt="Redes Sociales - Contenido Multimedia" />
          </button>
          <button onclick="navigate('soporte-ia')" class="nav-card menu-btn">
            <img src="${locImg('soporte_ia')}" loading="lazy" alt="Contacto y Soporte IA - Asistente Virtual" />
          </button>
          <button onclick="navigate('libros-musica')" class="nav-card menu-btn">
            <img src="${locImg('libros')}" loading="lazy" alt="Libros y Música - Biblioteca y Alabanza" />
          </button>
          <button onclick="navigate('proyecciones')" class="nav-card menu-btn">
            <img src="${locImg('proyecciones')}" loading="lazy" alt="Proyecciones - Visión y Futuro" />
          </button>
        </div>
      </section>

      <!-- ACCESO RÁPIDO A RED SOCIAL Y SESIÓN -->
      <section class="spiritual-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3 mb-4">
        <div>
          <h3 class="font-bold text-amber-300 text-sm">👥 Red Social & Comunidad Bahard Mirati</h3>
          <p class="text-xs text-slate-300 mt-0.5">Comparte testimonios, decretos diarios y conéctate con vigías de todo el mundo.</p>
        </div>
        <div class="flex gap-2 w-full sm:w-auto">
          <button onclick="navigate('red')" class="gold-btn flex-1 sm:flex-initial px-4 py-2.5 rounded-xl text-xs">Ir a la Red</button>
          <button onclick="navigate('registro')" class="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold">Crear Cuenta</button>
        </div>
      </section>
    `;
  }

  function renderRegistro() {
    const langObj = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const rels = langObj.relOpts || ["Cristianismo / Fe en el Altísimo","Evangélica / Protestante","Católica","Mesiánica / Raíces Hebreas","Judaísmo","Islam","Espiritual / Sin denominación","Otra"];
    return `
      ${subpageHeader(t("regTitle", "Crear Cuenta"), t("regSub", "Únete al diseño divino y la comunidad Bahard Mirati"))}
      <div class="max-w-lg mx-auto spiritual-card p-5">
        <form onsubmit="handleRegister(event)" class="space-y-3 text-xs">
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblUser", "Usuario"))}</label>
            <input id="reg-user" required placeholder="${esc(t("phUser", "Nombre de usuario"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblEmail", "Email"))}</label>
            <input id="reg-email" type="email" required placeholder="${esc(t("phEmail", "correo@ejemplo.com"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblPhone", "Teléfono"))}</label>
            <div class="flex gap-2">
              <select id="reg-code" class="px-2.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white">
                <option value="+58">🇻🇪 +58</option>
                <option value="+57">🇨🇴 +57</option>
                <option value="+34">🇪🇸 +34</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+52">🇲🇽 +52</option>
                <option value="+54">🇦🇷 +54</option>
                <option value="+55">🇧🇷 +55</option>
              </select>
              <input id="reg-phone" required placeholder="${esc(t("phPhone", "Número de teléfono"))}" class="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white min-w-0" />
            </div>
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblPass", "Contraseña / Clave"))}</label>
            <input id="reg-pass" type="password" required minlength="6" placeholder="${esc(t("phPass", "Crea tu contraseña (mín. 6 caracteres)"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblDob", "Fecha de nacimiento"))}</label>
              <input id="reg-dob" type="date" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
            </div>
            <div>
              <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblSex", "Sexo"))}</label>
              <select id="reg-sex" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white">
                <option value="">${esc(t("optSelect", "Selecciona..."))}</option>
                <option value="Masculino">${esc(t("optMale", "Masculino"))}</option>
                <option value="Femenino">${esc(t("optFemale", "Femenino"))}</option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblCountry", "Nacionalidad / País"))}</label>
            <select id="reg-country" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white">
              <option value="Venezuela">🇻🇪 Venezuela</option>
              <option value="Colombia">🇨🇴 Colombia</option>
              <option value="España">🇪🇸 España</option>
              <option value="Estados Unidos">🇺🇸 Estados Unidos</option>
              <option value="México">🇲🇽 México</option>
              <option value="Argentina">🇦🇷 Argentina</option>
              <option value="Chile">🇨🇱 Chile</option>
              <option value="Perú">🇵🇪 Perú</option>
              <option value="Brasil">🇧🇷 Brasil</option>
              <option value="Otro">🌍 ${esc(t("optOther", "Otro"))}</option>
            </select>
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblReligion", "Religión / Denominación"))}</label>
            <select id="reg-religion" required class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white">
              ${rels.map((r) => `<option value="${esc(r)}">${esc(r)}</option>`).join("")}
            </select>
          </div>
          <label class="flex items-start gap-2 pt-1 cursor-pointer">
            <input type="checkbox" required class="accent-amber-400 mt-0.5" />
            <span class="text-slate-300">${esc(t("termsAcceptPre", "Acepto los"))} <button type="button" onclick="navigate('terminos')" class="text-amber-300 underline">${esc(t("termsTitle", "Términos de Uso"))}</button> ${esc(t("termsAnd", "y la"))} <button type="button" onclick="navigate('privacidad')" class="text-amber-300 underline">${esc(t("privacyTitle", "Política de Privacidad"))}</button>.</span>
          </label>
          <button type="submit" class="gold-btn w-full py-3 rounded-xl text-sm">${esc(t("btnRegisterSubmit", "Registrarse →"))}</button>
          <div class="text-center pt-2 text-slate-300">
            ${esc(t("haveAccount", "¿Ya tienes cuenta?"))} <button type="button" onclick="navigate('login')" class="text-amber-300 font-bold underline">${esc(t("btnGoLogin", "Iniciar Sesión"))}</button>
          </div>
        </form>
      </div>
    `;
  }

  window.handleRegister = function (e) {
    e.preventDefault();
    const user = {
      username: document.getElementById("reg-user").value.trim(),
      email: document.getElementById("reg-email").value.trim(),
      phone: document.getElementById("reg-code").value + " " + document.getElementById("reg-phone").value.trim(),
      password: document.getElementById("reg-pass").value,
      dob: document.getElementById("reg-dob").value,
      sex: document.getElementById("reg-sex").value,
      country: document.getElementById("reg-country").value,
      religion: document.getElementById("reg-religion").value,
      points: 360,
      joined: "2026"
    };
    state.user = user;
    state.users.push(user);
    saveLocalState();
    showToast("¡Cuenta registrada con éxito!");
    navigate("perfil");
  };

  function renderLogin() {
    return `
      ${subpageHeader(t("loginTitle", "Iniciar Sesión"), t("loginPageSub", "Accede a tu cuenta de Bahard Mirati"))}
      <div class="max-w-md mx-auto spiritual-card p-6">
        <div class="text-center mb-5">
          <img src="assets/images/avatar_login.png" class="w-24 h-24 mx-auto object-contain mb-3 drop-shadow-[0_0_14px_rgba(247,208,96,0.38)]" alt="Emblema PE360" />
          <h3 class="font-serif-royal text-xl font-bold text-white">${esc(t("welcomeBack", "Bienvenido de Nuevo"))}</h3>
        </div>
        <form onsubmit="handleLogin(event)" class="space-y-3 text-xs">
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblEmailOrUser", "Email o Usuario"))}</label>
            <input id="login-email" required placeholder="${esc(t("phEmailOrUser", "correo@ejemplo.com o usuario"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white" />
          </div>
          <div>
            <label class="block text-amber-200 font-semibold mb-1">${esc(t("lblPass", "Contraseña / Clave"))}</label>
            <input id="login-pass" type="password" required placeholder="••••••••" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/15 text-white" />
          </div>
          <button type="submit" class="gold-btn w-full py-3 rounded-xl text-sm">${esc(t("btnEnterPortal", "Entrar al Portal →"))}</button>
          <button type="button" onclick="demoLogin()" class="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-amber-200 font-semibold">${esc(t("btnDemoLogin", "⚡ Entrar como Líder de Comunidad (Demo)"))}</button>
        </form>
        <div class="text-center mt-4 text-xs text-slate-300">
          ${esc(t("noAccount", "¿No tienes cuenta?"))} <button onclick="navigate('registro')" class="text-amber-300 font-bold underline">${esc(t("btnGoRegister", "Registrarse aquí"))}</button>
        </div>
      </div>
    `;
  }

  window.handleLogin = function (e) {
    e.preventDefault();
    const id = document.getElementById("login-email").value.trim().toLowerCase();
    const pass = document.getElementById("login-pass").value;
    const found = state.users.find((u) => (u.email.toLowerCase() === id || u.username.toLowerCase() === id) && u.password === pass);
    if (found) {
      state.user = found;
    } else {
      state.user = {
        username: id.split("@")[0] || "Usuario Activo",
        email: id.includes("@") ? id : id + "@bahardmirati.org",
        country: "Venezuela",
        religion: "Fe en el Altísimo",
        points: 360,
        joined: "2026"
      };
    }
    saveLocalState();
    showToast("Sesión iniciada correctamente");
    navigate("perfil");
  };

  window.demoLogin = function () {
    state.user = {
      username: "Juan Carlos Farías",
      email: "jcfsalazar@gmail.com",
      phone: "+58 426-163-3705",
      country: "Venezuela",
      religion: "Fe en el Altísimo",
      points: 360,
      joined: "2024"
    };
    saveLocalState();
    showToast("Sesión iniciada como Juan Carlos Farías");
    navigate("perfil");
  };

  // --- v11 THEMES & LOCAL PROFILE ---
  const BM_THEMES = [
    { id: "original", src: "assets/images/background.jpg" },
    { id: "theme_01", src: "assets/images/themes/theme_01.jpg" },
    { id: "theme_02", src: "assets/images/themes/theme_02.jpg" },
    { id: "theme_03", src: "assets/images/themes/theme_03.jpg" },
    { id: "theme_04", src: "assets/images/themes/theme_04.jpg" },
    { id: "theme_05", src: "assets/images/themes/theme_05.jpg" },
    { id: "theme_06", src: "assets/images/themes/theme_06.jpg" },
    { id: "theme_07", src: "assets/images/themes/theme_07.jpg" },
    { id: "theme_08", src: "assets/images/themes/theme_08.jpg" },
    { id: "theme_09", src: "assets/images/themes/theme_09.jpg" },
    { id: "theme_10", src: "assets/images/themes/theme_10.jpg" },
    { id: "theme_11", src: "assets/images/themes/theme_11.jpg" },
    { id: "theme_12", src: "assets/images/themes/theme_12.jpg" }
  ];

  function getActiveThemeId() {
    try {
      const saved = localStorage.getItem("bm_theme") || "original";
      return BM_THEMES.some((th) => th.id === saved) ? saved : "original";
    } catch (_) {
      return "original";
    }
  }

  function applyThemeById(themeId, notify) {
    const th = BM_THEMES.find((x) => x.id === themeId) || BM_THEMES[0];
    document.documentElement.style.setProperty("--app-bg-image", "url('../" + th.src + "')");
    try { localStorage.setItem("bm_theme", th.id); } catch (_) {}
    if (notify) {
      const names = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang] && window.BAHARD_I18N[state.lang].themeNames) || [];
      const idx = BM_THEMES.indexOf(th);
      const label = names[idx] || th.id;
      showToast(t("themeApplyToast", "Tema aplicado") + ": " + label);
    }
  }
  window.selectTheme = function (themeId) {
    applyThemeById(themeId, true);
    render();
  };

  function getLocalProfile() {
    try {
      const raw = localStorage.getItem("bm_local_profile");
      return raw ? JSON.parse(raw) : { name: "", email: "" };
    } catch (_) {
      return { name: "", email: "" };
    }
  }
  window.saveLocalProfile = function (e) {
    if (e && e.preventDefault) e.preventDefault();
    const nameEl = document.getElementById("lp-name");
    const emailEl = document.getElementById("lp-email");
    const prof = {
      name: nameEl ? nameEl.value.trim() : "",
      email: emailEl ? emailEl.value.trim() : ""
    };
    try { localStorage.setItem("bm_local_profile", JSON.stringify(prof)); } catch (_) {}
    showToast(t("profileSavedMsg", "Perfil guardado en tu dispositivo"));
    render();
  };

  function getReflections() {
    try {
      const raw = localStorage.getItem("bm_reflections");
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }
  function saveReflections(list) {
    try { localStorage.setItem("bm_reflections", JSON.stringify(list)); } catch (_) {}
  }

  window.saveReflectionEntry = function () {
    const ta = document.getElementById("journal-text");
    const txt = ta ? ta.value.trim() : "";
    if (!txt) {
      showToast(t("journalNeedText", "Escribe primero una reflexión para guardar o compartir."));
      return;
    }
    const list = getReflections();
    list.unshift({
      id: Date.now(),
      text: txt,
      date: new Date().toLocaleDateString(state.lang || "es")
    });
    saveReflections(list);
    if (ta) ta.value = "";
    showToast(t("journalSavedToast", "Reflexión guardada localmente"));
    render();
  };

  window.deleteReflectionEntry = function (id) {
    const list = getReflections().filter((r) => String(r.id) !== String(id));
    saveReflections(list);
    showToast(t("journalDeletedToast", "Reflexión eliminada"));
    render();
  };

  window.shareReflectionText = function (explicitText) {
    const ta = document.getElementById("journal-text");
    const txt = (explicitText !== undefined && explicitText !== null ? String(explicitText) : (ta ? ta.value.trim() : ""));
    if (!txt) {
      showToast(t("journalNeedText", "Escribe primero una reflexión para guardar o compartir."));
      return;
    }
    const invite = t("journalShareInvite", "Descubre BAHARD MIRATI | PE360 — El resplandor que abre camino al diseño divino.");
    const fullText = txt + "\n\n— " + invite;
    if (navigator.share) {
      navigator.share({ title: "BAHARD MIRATI | PE360", text: fullText }).catch(() => {
        window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(fullText), "_blank", "noopener");
      });
    } else {
      window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(fullText), "_blank", "noopener");
    }
  };

  window.resetLocalDataPrompt = function () {
    if (confirm(t("resetConfirm", "¿Deseas borrar tu nombre, reflexiones, encuestas locales y restablecer el tema original?"))) {
      try {
        localStorage.removeItem("bm_local_profile");
        localStorage.removeItem("bm_reflections");
        localStorage.removeItem("bm_theme");
        localStorage.removeItem("bahard_state_v1");
      } catch (_) {}
      state.completedSurveys = [];
      state.user = null;
      applyThemeById("original", false);
      showToast(t("resetDone", "Datos locales restablecidos"));
      render();
    }
  };

  function renderTemas() {
    const activeId = getActiveThemeId();
    const langObj = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const names = Array.isArray(langObj.themeNames) ? langObj.themeNames : [];
    return `
      ${subpageHeader(t("themesTitle", "Temas y Fondos Culturales"), t("themesSub", "Elige la piel visual de toda la aplicación (se guarda localmente)"))}
      <div class="theme-grid pb-6">
        ${BM_THEMES.map((th, idx) => {
          const isAct = th.id === activeId;
          const label = names[idx] || th.id;
          return `
            <button type="button" onclick="selectTheme('${th.id}')" class="theme-card ${isAct ? "active" : ""}">
              <img src="${th.src}" alt="${esc(label)}" class="theme-thumb" loading="lazy" />
              ${isAct ? `<span class="theme-badge">${esc(t("themeActiveBadge", "✓ Activo"))}</span>` : ""}
              <div class="theme-label">${esc(label)}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderPerfil() {
    const prof = getLocalProfile();
    const refs = getReflections();
    const greetingName = prof.name ? prof.name : t("quickProfile", "Mi Perfil");
    const initials = (prof.name || "PE").trim().slice(0, 2).toUpperCase();
    return `
      ${subpageHeader(t("profileTitle", "Mi Perfil"), t("profileSub", "Personalización 100% local y privada"))}
      <div class="space-y-4 pb-4">
        <div class="spiritual-card p-5">
          <div class="flex flex-col sm:flex-row items-center gap-4 mb-4">
            <div class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 to-amber-600 flex items-center justify-center text-2xl font-extrabold text-slate-950 shrink-0 shadow-lg">
              ${esc(initials)}
            </div>
            <div class="text-center sm:text-left min-w-0">
              <div class="text-xs text-emerald-300 font-bold">● ${esc(t("profileGreeting", "Bienvenido"))}</div>
              <h3 class="font-serif-royal text-xl font-bold text-amber-300 truncate">${esc(greetingName)}</h3>
              ${prof.email ? `<div class="text-xs text-slate-300 truncate">${esc(prof.email)}</div>` : ""}
            </div>
          </div>

          <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-400/35 text-[11px] text-amber-100 leading-relaxed mb-4">
            🔒 ${esc(t("profilePrivacyNote", "Tus datos de perfil se guardan únicamente en tu dispositivo de forma local y privada."))}
          </div>

          <form onsubmit="saveLocalProfile(event)" class="space-y-3 text-xs">
            <div>
              <label class="block text-amber-200 font-semibold mb-1">${esc(t("profileNameLabel", "Nombre o Alias del lector"))}</label>
              <input id="lp-name" value="${esc(prof.name || "")}" placeholder="${esc(t("profileNamePh", "Ej. Lector PE360"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
            </div>
            <div>
              <label class="block text-amber-200 font-semibold mb-1">${esc(t("profileEmailLabel", "Correo electrónico (OPCIONAL)"))}</label>
              <input id="lp-email" type="email" value="${esc(prof.email || "")}" placeholder="${esc(t("profileEmailPh", "correo@ejemplo.com (opcional)"))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white" />
            </div>
            <button type="submit" class="gold-btn w-full py-2.5 rounded-xl text-xs font-bold">${esc(t("profileSaveBtn", "Guardar Perfil Local"))}</button>
          </form>
        </div>

        <div class="spiritual-card p-4">
          <div class="grid grid-cols-3 gap-2.5 text-center">
            <div class="p-3 rounded-xl bg-white/5 border border-white/10">
              <div class="text-[11px] text-slate-300">${esc(t("statDecrees", "Decretos"))}</div>
              <div class="text-lg font-extrabold text-amber-300">11</div>
            </div>
            <div class="p-3 rounded-xl bg-white/5 border border-white/10">
              <div class="text-[11px] text-slate-300">${esc(t("statSurveys", "Encuestas"))}</div>
              <div class="text-lg font-extrabold text-white">${state.completedSurveys.length} / 12</div>
            </div>
            <div class="p-3 rounded-xl bg-white/5 border border-white/10">
              <div class="text-[11px] text-slate-300">${esc(t("statReflections", "Reflexiones"))}</div>
              <div class="text-lg font-extrabold text-white">${refs.length}</div>
            </div>
          </div>
        </div>

        <div class="spiritual-card p-4 space-y-2.5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <button type="button" onclick="navigate('temas')" class="p-3 rounded-xl bg-amber-500/15 border border-amber-400/40 hover:bg-amber-500/25 text-left flex items-center justify-between text-amber-200 font-bold"><span>${esc(t("btnOpenThemes", "🎨 Cambiar Tema / Fondo"))}</span><span>→</span></button>
            <button type="button" onclick="toggleSoundMute()" class="p-3 rounded-xl bg-white/5 border border-white/15 hover:bg-white/10 text-left flex items-center justify-between text-amber-100 font-semibold"><span id="perfil-sound-label">${state.soundMuted ? esc(t("sndMuted", "🔇 Música Silenciada (Activar)")) : esc(t("sndActive", "🔊 Sonido Activado (Silenciar)"))}</span><span>♪</span></button>
            <button type="button" onclick="clearLocalCache()" class="p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left flex items-center justify-between"><span>${esc(t("btnClearCache", "🧹 Limpiar caché temporal"))}</span><span>→</span></button>
            <button type="button" onclick="resetLocalDataPrompt()" class="p-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-300 text-left flex items-center justify-between font-semibold"><span>${esc(t("btnResetLocal", "🗑️ Restablecer / Borrar datos locales"))}</span><span>→</span></button>
          </div>
        </div>
      </div>
    `;
  }

  function renderRedSocial() {
    const refs = getReflections();
    const links = (DATA.social_links || []).filter((l) => !/gofundme/i.test(l.name) && !/gofund\.me/i.test(l.url || ""));
    return `
      ${subpageHeader(t("journalTitle", "Cuaderno de Reflexión y Canales Oficiales"), t("journalSub", "Tu diario personal local + Canales oficiales PE360"))}
      <div class="space-y-5 pb-4">
        <div class="spiritual-card p-5 space-y-3 border border-amber-400/40">
          <h3 class="font-serif-royal text-base font-bold text-amber-300">${esc(t("journalCardTitle", "✍️ Nueva Reflexión / Decreto / Testimonio"))}</h3>
          <textarea id="journal-text" rows="4" placeholder="${esc(t("journalPh", "Escribe aquí tu reflexión, decreto personal o testimonio..."))}" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-white/15 text-white text-xs sm:text-sm focus:outline-none focus:border-amber-300"></textarea>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="button" onclick="saveReflectionEntry()" class="gold-btn py-2.5 px-4 rounded-xl text-xs font-bold">💾 ${esc(t("journalSaveBtn", "Guardar en mi Cuaderno"))}</button>
            <button type="button" onclick="shareReflectionText()" class="py-2.5 px-4 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 text-white text-xs font-bold border border-emerald-400/40 transition">📲 ${esc(t("journalShareBtn", "Compartir en WhatsApp / Redes"))}</button>
          </div>
          <p class="text-[11px] text-slate-300">🔒 ${esc(t("profilePrivacyNote", "Tus datos de perfil se guardan únicamente en tu dispositivo de forma local y privada."))}</p>
        </div>

        <div class="spiritual-card p-4 space-y-3">
          <h3 class="font-bold text-amber-300 text-sm">📓 ${esc(t("journalSavedList", "Mis Reflexiones Guardadas"))} (${refs.length})</h3>
          ${refs.length === 0 ? `<div class="text-xs text-slate-400 italic py-2">${esc(t("journalEmpty", "Aún no tienes reflexiones guardadas. Escribe la primera arriba."))}</div>` : refs.map((r) => `
            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-white/10 space-y-2">
              <div class="text-[10px] text-amber-300/80 font-semibold">${esc(r.date || "")}</div>
              <p class="text-xs sm:text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">${esc(r.text)}</p>
              <div class="flex gap-2 pt-1">
                <button type="button" onclick="shareReflectionText(${JSON.stringify(r.text).replace(/"/g, '&quot;')})" class="px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white text-[11px] font-bold">📲 ${esc(t("btnShare", "Compartir"))}</button>
                <button type="button" onclick="deleteReflectionEntry(${r.id})" class="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-300 text-[11px] font-semibold">🗑️ ${esc(t("journalDeleteBtn", "Eliminar"))}</button>
              </div>
            </div>
          `).join("")}
        </div>

        <div class="space-y-3">
          <h3 class="font-serif-royal text-base font-bold text-amber-300 px-1">🌐 ${esc(t("socialCatMain", "Redes Sociales"))}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${links.map((l) => {
              const catLabel = /otras/i.test(l.category || "") ? t("socialCatOther", "Otras Plataformas") : t("socialCatMain", "Redes Sociales");
              return `
              <div class="spiritual-card p-4 flex items-center justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div class="w-11 h-11 rounded-xl flex items-center justify-center text-xl bg-white/10 border border-white/15 shrink-0">${l.icon}</div>
                  <div class="min-w-0">
                    <div class="text-[10px] text-amber-300 font-bold uppercase">${esc(catLabel)}</div>
                    <div class="font-bold text-sm text-white truncate">${esc(l.name)}</div>
                    <div class="text-xs text-slate-400 truncate">${esc(l.handle)}</div>
                  </div>
                </div>
                <div class="flex gap-1.5 shrink-0">
                  <a href="${esc(l.url)}" target="_blank" rel="noopener" class="gold-btn px-3 py-2 rounded-lg text-xs">${esc(t("btnOpen", "Abrir"))}</a>
                  <button onclick="shareUrl('${esc(l.url)}', '${esc(l.name)}')" class="touch-target rounded-lg bg-white/10 hover:bg-white/20 text-xs" title="${esc(t("btnShare", "Compartir"))}">🔗</button>
                </div>
              </div>
            `;
            }).join("")}
          </div>
        </div>

        <div class="spiritual-card p-5 border-2 border-amber-400/70 shadow-[0_0_24px_rgba(245,185,66,0.22)]" style="background: linear-gradient(135deg, rgba(180,123,43,0.26) 0%, rgba(11,19,38,0.94) 65%);">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center text-2xl shrink-0">💛</div>
            <div>
              <h3 class="font-serif-royal text-lg font-bold text-amber-300">${esc(t("donateTitle", "Donar / Patrocinar"))}</h3>
              <p class="text-xs text-slate-200">${esc(t("donateSub", "Apoya el crecimiento, la obra educativa y la expansión global de Bahard Mirati | PE360."))}</p>
            </div>
          </div>

          <div class="space-y-2.5 mt-4">
            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div class="text-xs font-bold text-amber-200">🌍 ${esc(t("donateGoFundMeTitle", "GoFundMe Oficial"))}</div>
                <div class="text-[11px] text-slate-300">${esc(t("donateGoFundMeDesc", "Apoya nuestra campaña internacional de patrocinio"))}</div>
              </div>
              <a href="https://gofund.me/2ca59e5f3" target="_blank" rel="noopener" class="gold-btn px-4 py-2 rounded-xl text-xs text-center shrink-0">${esc(t("donateGoFundMeBtn", "Apoyar en GoFundMe →"))}</a>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/30 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-amber-300 uppercase">💳 ${esc(t("donatePaypalLabel", "PayPal / Zinli"))}</div>
                <div class="text-sm font-mono text-white truncate">jcfsalazar@gmail.com</div>
              </div>
              <button type="button" onclick="copyDonateValue('jcfsalazar@gmail.com', this)" class="px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-200 text-xs font-bold shrink-0">${esc(t("btnCopy", "Copiar"))}</button>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/30 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-amber-300 uppercase">🟡 ${esc(t("donateBinanceLabel", "Binance ID"))}</div>
                <div class="text-sm font-mono text-white truncate">912638730</div>
              </div>
              <button type="button" onclick="copyDonateValue('912638730', this)" class="px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-200 text-xs font-bold shrink-0">${esc(t("btnCopy", "Copiar"))}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  let pendingPostImage = null;
  let pendingPostAttachmentName = null;

  window.handlePostFileSelect = function (input) {
    pendingPostImage = null;
    pendingPostAttachmentName = null;
    const lbl = document.getElementById("post-file-label");
    if (!input || !input.files || !input.files.length) {
      if (lbl) lbl.textContent = "";
      return;
    }
    const file = input.files[0];
    if (file.size > 10 * 1024 * 1024) {
      showToast("El archivo supera el límite de 10 MB");
      input.value = "";
      if (lbl) lbl.textContent = "";
      return;
    }
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => { pendingPostImage = reader.result; };
      reader.onerror = () => { showToast("No se pudo leer la imagen"); };
      reader.readAsDataURL(file);
    } else {
      pendingPostAttachmentName = file.name;
    }
    if (lbl) lbl.textContent = file.name;
  };

  window.handleNewPost = function (e) {
    e.preventDefault();
    const chk = document.getElementById("ugc-terms-check");
    if (!chk || !chk.checked) {
      return showToast("Debes aceptar las Normas Comunitarias antes de publicar");
    }
    const text = document.getElementById("new-post-text").value.trim();
    if (!text) return showToast("Escribe un mensaje antes de publicar");
    const decree = document.getElementById("new-post-decree").value;
    const post = {
      id: "post_" + Date.now(),
      author: state.user ? state.user.username : "Vigía Bahard Mirati",
      role: state.user ? `${state.user.country} · Miembro Activo` : "Comunidad Global",
      time: "Justo ahora",
      text,
      image: pendingPostImage || undefined,
      attachmentName: pendingPostAttachmentName || undefined,
      decree: decree || undefined,
      likes: 1,
      comments: [],
      shares: 0
    };
    pendingPostImage = null;
    pendingPostAttachmentName = null;
    state.posts.unshift(post);
    saveLocalState();
    showToast("Publicación compartida en la Red");
    render();
  };

  window.openReportPostModal = function (postId) {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="closeModal('action-modal')" class="btn-back-premium"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <h3 class="font-bold text-amber-300 text-sm">🚩 Reportar Contenido</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <form onsubmit="submitPostReport(event, '${esc(postId)}')" class="space-y-2.5 text-xs">
        <p class="text-slate-300">Selecciona el motivo del reporte:</p>
        <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 cursor-pointer"><input type="radio" name="report_reason" value="Spam o publicidad" required class="accent-amber-400" /> Spam o publicidad</label>
        <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 cursor-pointer"><input type="radio" name="report_reason" value="Contenido ofensivo o acoso" class="accent-amber-400" /> Contenido ofensivo o acoso</label>
        <label class="flex items-center gap-2 p-2.5 rounded-xl bg-white/5 cursor-pointer"><input type="radio" name="report_reason" value="Información falsa" class="accent-amber-400" /> Información falsa</label>
        <button type="submit" class="gold-btn w-full py-2.5 rounded-xl text-xs mt-2">Enviar Reporte</button>
      </form>
    `;
    document.getElementById("action-modal").classList.remove("hidden");
  };

  window.submitPostReport = function (e, postId) {
    e.preventDefault();
    const reason = e.target.report_reason.value;
    state.reportedPosts.push({ postId, reason, date: new Date().toISOString() });
    saveLocalState();
    closeModal("action-modal");
    showToast("Contenido reportado (" + reason + "). Gracias por cuidar la comunidad.");
  };

  window.blockUser = function (author) {
    if (!state.blockedUsers.includes(author)) {
      state.blockedUsers.push(author);
      saveLocalState();
    }
    showToast("Usuario bloqueado: " + author);
    render();
  };

  window.unblockUser = function (author) {
    state.blockedUsers = state.blockedUsers.filter((u) => u !== author);
    saveLocalState();
    openBlockedUsersModal();
    render();
    showToast("Usuario desbloqueado: " + author);
  };

  window.openBlockedUsersModal = function () {
    const body = document.getElementById("action-modal-body");
    body.innerHTML = `
      <div class="flex justify-between items-center mb-3">
        <button onclick="closeModal('action-modal')" class="btn-back-premium"><svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg><span>${esc(t("back", "Volver"))}</span></button>
        <h3 class="font-bold text-amber-300 text-sm">🚫 Usuarios Bloqueados</h3>
        <button onclick="closeModal('action-modal')" class="touch-target text-slate-400 hover:text-white">✕</button>
      </div>
      <div class="space-y-2 text-xs">
        ${state.blockedUsers.length ? state.blockedUsers.map((u) => `
          <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10">
            <span class="font-semibold text-white">${esc(u)}</span>
            <button onclick="unblockUser('${esc(u).replace(/'/g, "\\'")}')" class="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px]">Desbloquear</button>
          </div>
        `).join("") : '<p class="text-slate-400 text-center py-4">No tienes usuarios bloqueados.</p>'}
      </div>
    `;
    document.getElementById("action-modal").classList.remove("hidden");
  };

  window.interactPost = function (id, action) {
    const p = state.posts.find((x) => x.id === id);
    if (!p) return;
    if (action === "like") p.likes++;
    if (action === "share") {
      p.shares++;
      showToast("Enlace de publicación copiado para compartir");
    }
    saveLocalState();
    render();
  };

  window.toggleCommentBox = function (id) {
    document.getElementById("comments-" + id).classList.toggle("hidden");
  };

  window.submitComment = function (e, id) {
    e.preventDefault();
    const inp = document.getElementById("comment-input-" + id);
    const text = inp.value.trim();
    if (!text) return;
    const p = state.posts.find((x) => x.id === id);
    const author = state.user ? state.user.username : "Miembro";
    if (p) {
      p.comments = p.comments || [];
      p.comments.push({ author, text });
      saveLocalState();
      render();
      document.getElementById("comments-" + id).classList.remove("hidden");
    }
  };

  function renderSomos() {
    return `
      ${subpageHeader("Somos · Los 3 Pilares Fundacionales", "Acerca de BAHARD MIRATI / PE360")}
      <div class="space-y-4">
        <div class="spiritual-card p-4 text-center text-xs sm:text-sm italic text-amber-100">
          «No somos simples espectadores de la decadencia; somos la sal de la tierra llamada a establecer la libertad gloriosa sobre esta generación.»
        </div>

        <div class="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/35 text-xs text-slate-200 text-center">
          <strong>Acerca de esta plataforma:</strong> BAHARD MIRATI / PE360 es una plataforma privada y comunitaria. No está afiliada, asociada ni representa a ninguna entidad gubernamental oficial.
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="spiritual-card p-4 flex flex-col justify-between gap-3">
            <div>
              <img src="assets/images/logo_teo_mayordomia.jpg" loading="lazy" class="w-20 h-20 rounded-2xl mx-auto object-cover border border-amber-400/50 mb-3" alt="Teo-Mayordomía" />
              <div class="text-[10px] font-bold text-amber-300 uppercase text-center">Pilar I · Gobierno del Altísimo</div>
              <h3 class="font-serif-royal text-lg font-bold text-white text-center mt-1">Teo-Mayordomía</h3>
              <p class="text-xs text-slate-300 mt-2 leading-relaxed">
                Gobernanza fundamentada en el servicio, idoneidad moral y auditoría ciudadana en tiempo real (Luz Pública 3.0).
              </p>
            </div>
            <button onclick="navigate('teo-mayordomia')" class="gold-btn w-full py-2.5 rounded-xl text-xs">Explorar Pilar I →</button>
          </div>

          <div class="spiritual-card p-4 flex flex-col justify-between gap-3">
            <div>
              <img src="assets/images/logo_cadei.jpg" loading="lazy" class="w-20 h-20 rounded-2xl mx-auto object-cover border border-amber-400/50 mb-3" alt="CADEI" />
              <div class="text-[10px] font-bold text-cyan-300 uppercase text-center">Pilar II · Autonomía Productiva</div>
              <h3 class="font-serif-royal text-lg font-bold text-white text-center mt-1">CADEI</h3>
              <p class="text-xs text-slate-300 mt-2 leading-relaxed">
                Corporación Autónoma para el Desarrollo Estratégico Integral. Puente operativo bilateral entre el sector público y privado.
              </p>
            </div>
            <button onclick="navigate('cadei')" class="gold-btn w-full py-2.5 rounded-xl text-xs">Explorar Pilar II →</button>
          </div>

          <div class="spiritual-card p-4 flex flex-col justify-between gap-3">
            <div>
              <img src="assets/images/logo_pe360.jpg" loading="lazy" class="w-20 h-20 rounded-2xl mx-auto object-cover border border-amber-400/50 mb-3" alt="Ecosistema 360" />
              <div class="text-[10px] font-bold text-emerald-300 uppercase text-center">Pilar III · Venture Builder Global</div>
              <h3 class="font-serif-royal text-lg font-bold text-white text-center mt-1">Ecosistema Global de Impacto 360</h3>
              <p class="text-xs text-slate-300 mt-2 leading-relaxed">
                Impulsa 23 proyectos estratégicos interconectados en soberanía alimentaria, infraestructura modular, energía limpia y legado social.
              </p>
            </div>
            <button onclick="navigate('ecosistema')" class="gold-btn w-full py-2.5 rounded-xl text-xs">Explorar Pilar III →</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderTeoMayordomia() {
    const titles = DATA.const_titles || [];
    return `
      ${subpageHeader("Pilar I · Teo-Mayordomía Global", "Constitución de la Teo-Mayordomía Global")}
      <div class="space-y-4">
        <div class="spiritual-card p-5 flex flex-col sm:flex-row items-center gap-4">
          <img src="assets/images/logo_teo_mayordomia.jpg" class="w-24 h-24 rounded-2xl object-cover border border-amber-400/50 shrink-0" alt="Teo-Mayordomía" />
          <div class="flex-1 text-center sm:text-left">
            <h3 class="font-serif-royal text-xl font-bold text-white">Constitución de la Teo-Mayordomía Global</h3>
            <p class="text-xs text-slate-300 mt-1">«El poder es una carga de servicio, no un privilegio de dominio.» · Luz Pública 3.0</p>
          </div>
          ${docDownloadWidget("Teo_Mayordomia_Global", "dlConstBtn")}
        </div>

        <div class="space-y-3">
          ${titles.map((t, idx) => `
            <details class="spiritual-card p-4" ${idx === 0 || idx === 1 ? "open" : ""}>
              <summary class="font-bold text-amber-300 text-sm cursor-pointer">${esc(t.title)}</summary>
              <div class="mt-2.5 text-xs text-slate-200 leading-relaxed whitespace-pre-line">${esc(t.content)}</div>
            </details>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderCadei() {
    return `
      ${subpageHeader("Pilar II · Corporación CADEI", "Corporación Autónoma para el Desarrollo Estratégico Integral")}
      <div class="space-y-4">
        <div class="spiritual-card p-5 flex flex-col sm:flex-row items-center gap-4">
          <img src="assets/images/logo_cadei.jpg" class="w-24 h-24 rounded-2xl object-cover border border-cyan-400/50 shrink-0" alt="CADEI" />
          <div class="flex-1 text-center sm:text-left">
            <h3 class="font-serif-royal text-xl font-bold text-white">CADEI — Pilar II</h3>
            <p class="text-xs text-slate-300 mt-1">Eje articulador bilateral entre el sector público y el privado · Principios «Moral y Luces»</p>
          </div>
          ${docDownloadWidget("CADEI_Pilar_II", "dlCadeiBtn")}
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="spiritual-card p-4 space-y-2">
            <h3 class="font-bold text-amber-300 text-sm">Naturaleza y Autonomía Institucional</h3>
            <ul class="text-xs text-slate-200 space-y-1.5 list-disc pl-4">
              <li>Patrimonio propio y capacidad jurídica plena.</li>
              <li>Autonomía técnica, administrativa y financiera.</li>
              <li>Gestión de recursos soberanos y generación de ingresos propios.</li>
            </ul>
          </div>
          <div class="spiritual-card p-4 space-y-2">
            <h3 class="font-bold text-amber-300 text-sm">Principios Rectores — Moral y Luces</h3>
            <ul class="text-xs text-slate-200 space-y-1.5 list-disc pl-4">
              <li><strong>Integridad Absoluta:</strong> Auditoría permanente y contratos inteligentes.</li>
              <li><strong>Conciencia Colectiva:</strong> Proyectos priorizados por impacto social.</li>
              <li><strong>Justicia y Equidad:</strong> Distribución territorial equitativa.</li>
              <li><strong>Transparencia Bilateral:</strong> Registro inmutable en blockchain.</li>
            </ul>
          </div>
        </div>

        <div class="spiritual-card p-4 overflow-x-auto">
          <h3 class="font-bold text-amber-300 text-sm mb-3">Estructura Organizativa de Alto Nivel</h3>
          <table class="w-full text-xs text-left border-collapse">
            <thead>
              <tr class="border-b border-amber-400/30 text-amber-200">
                <th class="py-2 pr-3">Nivel</th>
                <th class="py-2 pr-3">Unidad Organizativa</th>
                <th class="py-2">Responsabilidad Clave</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/10 text-slate-200">
              <tr><td class="py-2 pr-3 font-semibold">Superior</td><td class="py-2 pr-3">Presidencia y Junta Directiva</td><td class="py-2">Representación y decisiones estratégicas</td></tr>
              <tr><td class="py-2 pr-3 font-semibold">Asesoría</td><td class="py-2 pr-3">Departamento Jurídico</td><td class="py-2">Consultoría legal y defensa del patrimonio</td></tr>
              <tr><td class="py-2 pr-3 font-semibold">Control</td><td class="py-2 pr-3">Administración y Auditoría</td><td class="py-2">Contabilidad, auditoría de fondos y finanzas</td></tr>
              <tr><td class="py-2 pr-3 font-semibold">Operativo</td><td class="py-2 pr-3">Dpto. Proyecciones e Infraestructura</td><td class="py-2">Diseño de proyectos, ingeniería y arquitectura</td></tr>
              <tr><td class="py-2 pr-3 font-semibold">Apoyo</td><td class="py-2 pr-3">RR.HH. y Relaciones Públicas</td><td class="py-2">Reclutamiento, capacitación y enlaces</td></tr>
              <tr><td class="py-2 pr-3 font-semibold">Técnico</td><td class="py-2 pr-3">Informática y Seguridad</td><td class="py-2">Soporte tecnológico y Luz Pública 3.0</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderEcosistema() {
    const projects = DATA.projects_23 || [];
    return `
      ${subpageHeader("Pilar III · Ecosistema Global de Impacto 360", "23 Proyectos Estratégicos Interconectados")}
      <div class="space-y-4">
        <div class="spiritual-card p-5 flex flex-col sm:flex-row items-center gap-4">
          <img src="assets/images/logo_pe360.jpg" class="w-24 h-24 rounded-2xl object-cover border border-emerald-400/50 shrink-0" alt="PE360" />
          <div class="flex-1 text-center sm:text-left">
            <h3 class="font-serif-royal text-xl font-bold text-white">Venture Builder para la Soberanía Productiva</h3>
            <p class="text-xs text-slate-300 mt-1">Motores de Efectivo · Infraestructura Estratégica · Pipeline de Talento</p>
          </div>
          ${docDownloadWidget("Ecosistema_Global_Impacto_360", "dlEcoBtn")}
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div class="spiritual-card p-3"><div class="text-xs text-slate-400">Ronda Semilla</div><div class="text-lg font-extrabold text-amber-300">$3.0M USD</div></div>
          <div class="spiritual-card p-3"><div class="text-xs text-slate-400">Valuación Pre-Money</div><div class="text-lg font-extrabold text-white">$12.0M USD</div></div>
          <div class="spiritual-card p-3"><div class="text-xs text-slate-400">TIR Proyectada</div><div class="text-lg font-extrabold text-emerald-400">34%</div></div>
          <div class="spiritual-card p-3"><div class="text-xs text-slate-400">Año 5 Ingresos</div><div class="text-lg font-extrabold text-cyan-300">$45.2M USD</div></div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${projects.map((pr) => `
            <div class="spiritual-card p-3.5 flex items-start gap-3">
              <img src="${esc(pr.logo)}" loading="lazy" class="w-14 h-14 rounded-xl object-cover border border-amber-400/30 shrink-0" alt="${esc(pr.name)}" />
              <div class="min-w-0">
                <div class="text-[10px] text-amber-300 font-semibold truncate">${esc(pr.axis)}</div>
                <div class="font-bold text-sm text-white">${esc(pr.name)}</div>
                <div class="text-xs text-slate-300">${esc(pr.desc)}</div>
                <div class="text-[11px] text-emerald-300 mt-1">✓ ${esc(pr.adv)} · <strong>${esc(pr.inv)}</strong></div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  function renderEncuestas() {
    const surveys = DATA.surveys || [];
    const current = surveys.find((s) => s.number === state.activeSurvey) || surveys[0];
    const stats = state.countryStats || {};
    const totalVotes = Object.values(stats).reduce((a, b) => a + b, 0);
    const sortedCountries = Object.entries(stats).sort((a, b) => b[1] - a[1]);

    return `
      ${subpageHeader("Las Primeras 12 Encuestas Oficiales PE360", "Participación Ciudadana y Validación Global")}
      <div class="space-y-4">
        <div class="spiritual-card p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>🟢 Encuestas Activas: <strong>12</strong></span>
          <span>📡 Participación Global: <strong>${totalVotes.toLocaleString()} votos</strong></span>
          <button onclick="descargarDocumentoPDF('assets/docs/Primeras_12_Encuestas_PE360.pdf', 'Primeras_12_Encuestas_PE360.pdf')" class="text-amber-300 underline font-semibold">📥 Descargar PDF Oficial</button>
        </div>

        <div class="flex gap-2 overflow-x-auto pb-1">
          ${surveys.map((s) => {
            const done = state.completedSurveys.includes(s.number);
            const active = s.number === current.number;
            return `
              <button onclick="state.activeSurvey=${s.number}; render()" class="px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${active ? "gold-btn" : "bg-white/5 border-white/15 text-slate-200 hover:border-amber-400/50"}">
                ${done ? "✅ " : ""}#${s.number}
              </button>
            `;
          }).join("")}
        </div>

        ${current ? `
          <form onsubmit="submitSurvey(event, ${current.number})" class="spiritual-card p-4 sm:p-5 space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-amber-300 uppercase">ENCUESTA N° ${current.number} · ${esc(current.category)}</div>
                <h3 class="font-serif-royal text-lg font-bold text-white">${esc(current.title)}</h3>
                <p class="text-xs text-slate-300 mt-0.5">${esc(current.objective)}</p>
              </div>
              <select id="survey-country" class="px-3 py-2 rounded-xl bg-slate-900 border border-amber-400/40 text-xs text-amber-200">
                <option value="Venezuela">🇻🇪 Venezuela</option>
                <option value="Colombia">🇨🇴 Colombia</option>
                <option value="España">🇪🇸 España</option>
                <option value="Estados Unidos">🇺🇸 Estados Unidos</option>
                <option value="México">🇲🇽 México</option>
                <option value="Argentina">🇦🇷 Argentina</option>
                <option value="Chile">🇨🇱 Chile</option>
                <option value="Perú">🇵🇪 Perú</option>
                <option value="Brasil">🇧🇷 Brasil</option>
                <option value="Otros">🌍 Otros</option>
              </select>
            </div>

            <div class="space-y-4">
              ${current.questions.map((q) => `
                <div class="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                  <div class="text-xs sm:text-sm font-semibold text-white">${q.number}. ${esc(q.text)}</div>
                  ${q.options && q.options.length ? `
                    <div class="space-y-1.5">
                      ${q.options.map((o) => `
                        <label class="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-900/70 hover:bg-amber-500/15 border border-white/10 cursor-pointer text-xs">
                          <input type="radio" name="${q.id}" value="${esc(o.key)}" required class="accent-amber-400" />
                          <span><strong>${esc(o.key)})</strong> ${esc(o.label)}</span>
                        </label>
                      `).join("")}
                    </div>
                  ` : `
                    <div class="flex items-center gap-3 pt-1">
                      <span class="text-[11px] text-slate-400">1</span>
                      <input type="range" name="${q.id}" min="1" max="10" value="9" oninput="this.nextElementSibling.textContent=this.value" class="flex-1 accent-amber-400" />
                      <span class="text-sm font-bold text-amber-300 w-6 text-center">9</span>
                    </div>
                  `}
                </div>
              `).join("")}
            </div>

            <button type="submit" class="gold-btn w-full py-3 rounded-xl text-sm">Enviar Respuestas de la Encuesta #${current.number} →</button>
          </form>
        ` : ""}

        <div class="spiritual-card p-4 sm:p-5">
          <h3 class="font-bold text-amber-300 text-sm mb-3">🌎 Estadísticas de Participación por País</h3>
          <div class="space-y-2">
            ${sortedCountries.map(([country, count]) => {
              const pct = Math.round((count / totalVotes) * 100);
              return `
                <div class="text-xs">
                  <div class="flex justify-between mb-1">
                    <span class="font-semibold text-white">${esc(country)}</span>
                    <span class="text-amber-300">${count} respuestas (${pct}%)</span>
                  </div>
                  <div class="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-amber-500 to-yellow-300" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  }

  window.submitSurvey = function (e, num) {
    e.preventDefault();
    const country = document.getElementById("survey-country").value;
    state.countryStats[country] = (state.countryStats[country] || 0) + 1;
    if (!state.completedSurveys.includes(num)) state.completedSurveys.push(num);
    if (state.user) state.user.points = (state.user.points || 360) + 30;
    saveLocalState();
    showToast(`¡Encuesta #${num} registrada para ${country}! +30 puntos`);
    if (num < 12) state.activeSurvey = num + 1;
    render();
  };

  function renderDecretos() {
    const decrees = DATA.decrees || [];
    return `
      ${subpageHeader("Decretos · Códigos Espirituales PE360", "Compendio de Códigos Lingüísticos y Gobernanza")}
      <div class="space-y-4">
        <div class="text-center">
          ${docDownloadWidget("Compendio_Decretos_PE360", "dlDecreesBtn")}
        </div>

        <div class="space-y-4">
          ${decrees.map((d) => `
            <div class="parchment-card p-5 text-center space-y-2">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#131c33] text-amber-300 text-[11px] font-bold tracking-wider">
                <span>${d.icon}</span>
                <span>${esc(d.phase)} · ${esc(d.badge)}</span>
              </div>
              <div class="text-xs font-bold text-amber-900">${esc(d.date)}</div>
              <div class="font-serif-royal text-lg sm:text-xl font-extrabold text-[#1a1103] py-1">
                «${esc(d.code)}»
              </div>
              <div class="text-xs bg-amber-900/10 rounded-lg p-2 text-amber-950">
                <strong>Fonética / Semántica:</strong> ${esc(d.semantics)}
              </div>
              <p class="text-xs sm:text-sm text-[#2c1e09] leading-relaxed">
                <strong>Interpretación Espiritual:</strong> ${esc(d.interpretation)}
              </p>
              <button onclick="copyDecree('${esc(d.code).replace(/'/g, "\\'")}')" class="mt-1 px-3.5 py-1.5 rounded-lg bg-[#131c33] text-amber-300 text-[11px] font-semibold hover:bg-[#1f2d52]">📋 Copiar Decreto</button>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  window.copyDecree = function (txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    showToast("Decreto copiado al portapapeles");
  };

  function renderEntrevista() {
    const vignettes = DATA.vignettes || [];
    const lang = state.lang || "es";
    const locTitles = (window.ENTREVISTA_TITLES && window.ENTREVISTA_TITLES[lang]) || [];
    const locCap = (window.ENTREVISTA_CAPTIONS && window.ENTREVISTA_CAPTIONS[lang]) || "";
    return `
      ${subpageHeader(t("interviewTitle", "Entrevista PE360 · El Latido que Nos Falta"), t("interviewSub", "36 Viñetas Ilustradas y Guion Oficial Multilingüe (P00–P35)"))}
      <div class="space-y-4">
        <div class="spiritual-card p-3.5 flex flex-col items-center gap-2">
          ${docDownloadWidget("Entrevista_PE360", "dlEntrevistaBtn")}
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          ${vignettes.map((v, i) => {
            const pcode = v.p_code || ("P" + String(i).padStart(2, "0"));
            const displayTitle = (lang !== "es" && locTitles[i]) ? locTitles[i] : v.title;
            const displayBody = (lang !== "es" && locCap) ? locCap : (v.accion || "");
            const displayScript = (lang === "es" && v.guion) ? v.guion : "";
            return `
            <article class="spiritual-card p-3.5 space-y-2.5 flex flex-col">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold shrink-0">${esc(pcode)}</span>
                <h4 class="font-bold text-xs sm:text-sm text-white flex-1 min-w-0 leading-snug">${esc(displayTitle)}</h4>
              </div>
              <img src="assets/images/entrevista/${esc(pcode)}.jpg" loading="lazy" onclick="openImageModal('assets/images/entrevista/${esc(pcode)}.jpg', this.dataset.mTitle, this.dataset.mBody)" data-m-title="${esc(pcode + ' · ' + displayTitle)}" data-m-body="${esc(displayBody)}" class="w-full h-44 sm:h-48 object-cover rounded-xl border border-amber-400/25 cursor-pointer bg-slate-950/60" alt="${esc(displayTitle)}" />
              <p class="text-[11px] text-slate-200 leading-relaxed">${esc(displayBody)}</p>
              ${displayScript ? `<details class="text-[11px] text-slate-300 bg-white/5 rounded-lg p-2 border border-white/10"><summary class="cursor-pointer font-semibold text-amber-300">Ver guion completo (${esc(pcode)})</summary><p class="mt-1.5 whitespace-pre-line leading-relaxed">${esc(displayScript)}</p></details>` : ""}
            </article>
            `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderRedes() {
    const links = (DATA.social_links || []).filter((l) => !/gofundme/i.test(l.name) && !/gofund\.me/i.test(l.url || ""));
    return `
      ${subpageHeader(t("socialTitle", "Redes Sociales & Plataformas"), t("socialPageSub", "Conéctate y comparte el mensaje de Bahard Mirati"))}
      <div class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${links.map((l) => {
            const catLabel = /otras/i.test(l.category || "") ? t("socialCatOther", "Otras Plataformas") : t("socialCatMain", "Redes Sociales");
            return `
            <div class="spiritual-card p-4 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-11 h-11 rounded-xl flex items-center justify-center text-xl bg-white/10 border border-white/15 shrink-0">${l.icon}</div>
                <div class="min-w-0">
                  <div class="text-[10px] text-amber-300 font-bold uppercase">${esc(catLabel)}</div>
                  <div class="font-bold text-sm text-white truncate">${esc(l.name)}</div>
                  <div class="text-xs text-slate-400 truncate">${esc(l.handle)}</div>
                </div>
              </div>
              <div class="flex gap-1.5 shrink-0">
                <a href="${esc(l.url)}" target="_blank" rel="noopener" class="gold-btn px-3 py-2 rounded-lg text-xs">${esc(t("btnOpen", "Abrir"))}</a>
                <button onclick="shareUrl('${esc(l.url)}', '${esc(l.name)}')" class="touch-target rounded-lg bg-white/10 hover:bg-white/20 text-xs" title="${esc(t("btnShare", "Compartir"))}">🔗</button>
              </div>
            </div>
          `;
          }).join("")}
        </div>

        <div class="spiritual-card p-5 border-2 border-amber-400/70 shadow-[0_0_24px_rgba(245,185,66,0.22)]" style="background: linear-gradient(135deg, rgba(180,123,43,0.26) 0%, rgba(11,19,38,0.94) 65%);">
          <div class="flex items-center gap-3 mb-2">
            <div class="w-11 h-11 rounded-xl bg-amber-400/20 border border-amber-300/60 flex items-center justify-center text-2xl shrink-0">💛</div>
            <div>
              <h3 class="font-serif-royal text-lg font-bold text-amber-300">${esc(t("donateTitle", "Donar / Patrocinar"))}</h3>
              <p class="text-xs text-slate-200">${esc(t("donateSub", "Apoya el crecimiento, la obra educativa y la expansión global de Bahard Mirati | PE360."))}</p>
            </div>
          </div>

          <div class="space-y-2.5 mt-4">
            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/35 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <div class="text-xs font-bold text-amber-200">🌍 ${esc(t("donateGoFundMeTitle", "GoFundMe Oficial"))}</div>
                <div class="text-[11px] text-slate-300">${esc(t("donateGoFundMeDesc", "Apoya nuestra campaña internacional de patrocinio"))}</div>
              </div>
              <a href="https://gofund.me/2ca59e5f3" target="_blank" rel="noopener" class="gold-btn px-4 py-2 rounded-xl text-xs text-center shrink-0">${esc(t("donateGoFundMeBtn", "Apoyar en GoFundMe →"))}</a>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/30 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-amber-300 uppercase">💳 ${esc(t("donatePaypalLabel", "PayPal / Zinli"))}</div>
                <div class="text-sm font-mono text-white truncate">jcfsalazar@gmail.com</div>
              </div>
              <button type="button" onclick="copyDonateValue('jcfsalazar@gmail.com', this)" class="px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-200 text-xs font-bold shrink-0">${esc(t("btnCopy", "Copiar"))}</button>
            </div>

            <div class="p-3.5 rounded-xl bg-slate-950/60 border border-amber-300/30 flex items-center justify-between gap-3">
              <div class="min-w-0">
                <div class="text-[11px] font-bold text-amber-300 uppercase">🟡 ${esc(t("donateBinanceLabel", "Binance ID"))}</div>
                <div class="text-sm font-mono text-white truncate">912638730</div>
              </div>
              <button type="button" onclick="copyDonateValue('912638730', this)" class="px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-200 text-xs font-bold shrink-0">${esc(t("btnCopy", "Copiar"))}</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  window.shareUrl = function (url, title) {
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
      showToast("Enlace copiado: " + title);
    }
  };


  window.copyDonateValue = function (val, btn) {
    const orig = btn ? btn.textContent : "";
    const done = () => {
      showToast(t("btnCopied", "✓ Copiado") + ": " + val);
      if (btn) {
        btn.textContent = t("btnCopied", "✓ Copiado");
        setTimeout(() => { btn.textContent = orig || t("btnCopy", "Copiar"); }, 1800);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val).then(done).catch(() => fallbackCopy(val, done));
    } else {
      fallbackCopy(val, done);
    }
  };

  function renderSoporteAI() {
    return `
      ${subpageHeader("Contacto & Soporte IA PE360", "Asistente inteligente con los 8 documentos oficiales")}
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="spiritual-card p-4 flex flex-col h-[62vh]">
          <div id="ai-chat-log" class="flex-1 overflow-y-auto space-y-3 pr-1 text-xs sm:text-sm">
            ${state.aiMessages.map((m) => `
              <div class="flex flex-col ${m.role === "user" ? "items-end" : "items-start"} gap-1">
                <div class="max-w-[88%] p-3 rounded-2xl ${m.role === "user" ? "bg-amber-400 text-slate-950 font-medium" : "bg-white/10 text-slate-100 border border-amber-400/30"} whitespace-pre-line">
                  ${esc(m.text)}
                </div>
                ${m.role === "bot" ? `<button onclick="reportAIResponse('${esc(m.id)}')" class="text-[10px] text-slate-400 hover:text-amber-300 px-2 py-0.5">🚩 Reportar respuesta de IA</button>` : ""}
              </div>
            `).join("")}
          </div>

          <div class="flex flex-wrap gap-1.5 my-2.5">
            <button onclick="askAIPreset('¿Qué es la Teo-Mayordomía y el Concilio de los Siete Siervos?')" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-amber-500/20 text-[11px] text-amber-200">🏛️ Teo-Mayordomía</button>
            <button onclick="askAIPreset('¿Cuáles son los 23 proyectos del Ecosistema 360?')" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-amber-500/20 text-[11px] text-amber-200">🚀 23 Proyectos</button>
            <button onclick="askAIPreset('¿Qué es CADEI y Luz Pública 3.0?')" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-amber-500/20 text-[11px] text-amber-200">⚖️ CADEI</button>
            <button onclick="askAIPreset('¿Cuáles son los 8 atributos del Estándar Bíblico?')" class="px-2.5 py-1 rounded-full bg-white/10 hover:bg-amber-500/20 text-[11px] text-amber-200">📖 Estándar Bíblico</button>
          </div>

          <form onsubmit="handleAIQuestion(event)" class="flex gap-2 pt-2 border-t border-white/10">
            <input id="ai-input" required maxlength="500" placeholder="Pregúntale a la IA (máx. 500 caracteres)..." class="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-amber-400/40 text-white text-xs focus:outline-none min-w-0" />
            <button type="submit" class="gold-btn px-4 py-2.5 rounded-xl text-xs shrink-0">Enviar ✨</button>
          </form>
        </div>
      </div>
    `;
  }

  window.reportAIResponse = function (msgId) {
    state.reportedAI.push({ msgId, date: new Date().toISOString() });
    saveLocalState();
    showToast("Respuesta de IA reportada para revisión técnica");
  };

  window.askAIPreset = function (q) {
    const inp = document.getElementById("ai-input");
    if (inp) inp.value = q;
    handleAIQuestion({ preventDefault: () => {} });
  };

  window.handleAIQuestion = function (e) {
    e.preventDefault();
    const inp = document.getElementById("ai-input");
    const q = inp ? inp.value.trim() : "";
    if (!q) return showToast("Por favor escribe una pregunta válida");
    if (q.length > 500) return showToast("La pregunta supera el máximo de 500 caracteres");
    state.aiMessages.push({ id: "u_" + Date.now(), role: "user", text: q });
    const answer = queryKnowledgeBase(q);
    state.aiMessages.push({ id: "b_" + Date.now(), role: "bot", text: answer });
    render();
    const log = document.getElementById("ai-chat-log");
    if (log) log.scrollTop = log.scrollHeight;
  };

  function queryKnowledgeBase(question) {
    const qNorm = question.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const tokens = qNorm.split(/\W+/).filter((t) => t.length >= 3);
    const chunks = DATA.kb_chunks || [];
    const scored = chunks.map((c) => {
      const txt = c.text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      let score = 0;
      for (const t of tokens) {
        if (txt.includes(t)) score += 2;
      }
      return { chunk: c, score };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);

    if (!scored.length) {
      return "Puedo ayudarte con información detallada sobre los 3 Pilares (Teo-Mayordomía, CADEI, Ecosistema Global de Impacto 360), los 11 Decretos Espirituales, las 12 Encuestas Oficiales, la Entrevista PE360, los 4 Libros, el Álbum Sentidos en 11 idiomas y las Proyecciones.";
    }

    const top = scored.slice(0, 2);
    return top.map((item) => {
      const snippet = item.chunk.text.slice(0, 460).replace(/\n+/g, " ");
      return `📄 Fuente: ${item.chunk.doc} (Pág. ${item.chunk.page})\n${snippet}...`;
    }).join("\n\n");
  }

  function renderLibrosMusica() {
    const books = DATA.books || [];
    const album = DATA.album_sentidos || [];
    return `
      ${subpageHeader(t("booksTitle", "Libros y Música · Biblioteca & Alabanza"), "6 Libros Oficiales (ES/EN Offline) y Álbum Sentidos")}
      <div class="space-y-5">
        <section class="space-y-3">
          <h3 class="font-bold text-amber-300 text-base">📚 Libros Oficiales</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            ${books.map((b) => `
              <div class="spiritual-card p-3.5 flex flex-col justify-between gap-3">
                <div class="flex gap-3 items-start">
                  ${b.cover ? `<div class="book-cover-wrap"><img src="${esc(b.cover)}" alt="${esc(b.title)}" loading="lazy" class="book-cover-img" /></div>` : ""}
                  <div class="min-w-0 flex-1">
                    <span class="inline-block text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold">${esc(b.badge)}</span>
                    <h4 class="font-serif-royal text-sm sm:text-base font-bold text-white mt-1.5 leading-snug">${esc(b.title)}</h4>
                    <p class="text-[11px] sm:text-xs text-slate-300 mt-1 leading-relaxed">${esc(b.desc)}</p>
                  </div>
                </div>
                ${(b.pdfEs && b.pdfEn) ? `
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button onclick="descargarArchivoNativo('${esc(b.pdfEs)}', '${esc(b.pdfEsName)}', 'application/pdf')" class="gold-btn text-center py-2.5 px-2.5 rounded-xl text-[11px] font-bold">📥 Descargar Español (PDF)</button>
                    <button onclick="descargarArchivoNativo('${esc(b.pdfEn)}', '${esc(b.pdfEnName)}', 'application/pdf')" class="py-2.5 px-2.5 rounded-xl text-[11px] font-bold border border-amber-400/60 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 transition">📥 Descargar English (PDF)</button>
                  </div>
                ` : `
                  <a href="${esc(b.url)}" target="_blank" rel="noopener" class="gold-btn text-center py-2.5 rounded-xl text-xs">📖 Leer / Adquirir Libro →</a>
                `}
              </div>
            `).join("")}
          </div>
        </section>

        <section class="space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-amber-300 text-base">🎵 Álbum «Sentidos» — Colección Multilingüe</h3>
            <span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 font-semibold">11 Activos · 1 En espera</span>
          </div>
          <div class="album-grid-12">
            ${album.map((a) => a.pending ? `
              <div class="album-card-12 is-pending" title="Versión Español — En espera / Próximamente">
                <div class="relative w-full">
                  <img src="${esc(a.cover)}" alt="Versión ${esc(a.lang)}" loading="lazy" class="album-cover-img grayscale-[35%]" />
                  <span class="absolute top-1 left-1 right-1 text-[8px] sm:text-[9px] px-1 py-0.5 rounded bg-slate-950/90 border border-amber-400/50 text-amber-300 font-bold leading-tight">En espera</span>
                </div>
                <div class="mt-1.5 w-full min-w-0">
                  <div class="font-bold text-[10px] sm:text-xs text-slate-200 truncate">Español</div>
                  <div class="text-[8px] sm:text-[9px] text-amber-300/90 leading-tight mt-0.5">Próximamente</div>
                </div>
              </div>
            ` : `
              <a href="${esc(a.url)}" target="_blank" rel="noopener" class="album-card-12" title="Escuchar Versión ${esc(a.lang)}">
                <img src="${esc(a.cover)}" alt="Versión ${esc(a.lang)}" loading="lazy" class="album-cover-img" />
                <div class="mt-1.5 w-full min-w-0">
                  <div class="font-bold text-[10px] sm:text-xs text-white truncate">${esc(a.lang)}</div>
                  <div class="text-[8px] sm:text-[9px] text-amber-300 truncate mt-0.5">▶️ Escuchar</div>
                </div>
              </a>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderProyecciones() {
    const gallery = DATA.proyecciones_gallery || [];
    return `
      ${subpageHeader(t("projTitle", "Proyecciones · Visión Futuro"), "Horizonte 5 y 10 Años · Infraestructura, Energía y Galería")}
      <div class="space-y-4">
        <div class="spiritual-card p-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-base text-amber-300">🏛️ Distrito Multimodal La Orquídea & CADEI</h3>
            <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">Auditoría Luz Pública 3.0</span>
          </div>
          <img src="assets/images/visual_01.jpg" loading="lazy" onclick="openImageModal('assets/images/visual_01.jpg', 'Distrito Multimodal La Orquídea', 'Terminal nacional de transporte (95,000 m², 129 locales), energía solar EcoPower e hidrógeno verde H2-Ven.')" class="w-full h-56 sm:h-72 object-cover rounded-xl border border-amber-400/30 cursor-pointer" alt="Distrito Multimodal La Orquídea" />
          <p class="text-xs text-slate-200 leading-relaxed">
            Terminal nacional de transporte (95,000 m², 129 locales), arquitectura sostenible con energía solar EcoPower, hidrógeno verde H2-Ven y trazabilidad digital en tiempo real.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="spiritual-card p-4 space-y-2">
            <img src="assets/images/visual_03.jpg" loading="lazy" onclick="openImageModal('assets/images/visual_03.jpg', 'Tecnología e Innovación', 'Soberanía de datos con Venezuela Data Hub, red blockchain Luz Pública 3.0 y Andean Space Tech.')" class="w-full h-40 object-cover rounded-xl cursor-pointer" alt="Tecnología e Innovación" />
            <h4 class="font-bold text-sm text-white">💻 Tecnología e Innovación</h4>
            <p class="text-xs text-slate-300">Soberanía de datos con Venezuela Data Hub, red blockchain Luz Pública 3.0 y desarrollo aeroespacial con Andean Space Tech.</p>
          </div>
          <div class="spiritual-card p-4 space-y-2">
            <img src="assets/images/visual_04.jpg" loading="lazy" onclick="openImageModal('assets/images/visual_04.jpg', 'Energía Limpia y Ecosistema', 'Granjas solares EcoPower Venezuela y producción de hidrógeno verde H2-Ven.')" class="w-full h-40 object-cover rounded-xl cursor-pointer" alt="Energía y Ecosistema" />
            <h4 class="font-bold text-sm text-white">⚡ Energía Limpia y Ecosistema</h4>
            <p class="text-xs text-slate-300">Granjas solares EcoPower Venezuela y producción de hidrógeno verde H2-Ven con costo energético cercano a cero.</p>
          </div>
        </div>

        <section class="space-y-3 pt-1">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="font-bold text-base text-amber-300">✨ Galería «Más Proyecciones» (${gallery.length} Imágenes)</h3>
            <span class="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/35 text-amber-200 font-semibold">${esc(t("tapZoom", "Toca para ampliar"))}</span>
          </div>
          <div class="proy-gallery-grid">
            ${gallery.map((g) => `
              <button type="button" class="proy-card" onclick="openImageModal('${esc(g.img)}', '${esc(g.title).replace(/'/g, "\'")}', '${esc(g.desc).replace(/'/g, "\'")}')">
                <img src="${esc(g.img)}" alt="${esc(g.title)}" loading="lazy" class="proy-thumb" />
                <div class="p-2.5">
                  <div class="font-bold text-[11px] sm:text-xs text-amber-200 leading-snug line-clamp-2">${esc(g.title)}</div>
                  <div class="text-[10px] text-slate-300 mt-0.5 line-clamp-2 leading-tight">${esc(g.desc)}</div>
                </div>
              </button>
            `).join("")}
          </div>
        </section>
      </div>
    `;
  }

  function renderEstandarBiblico() {
    const attrs = DATA.biblical_standard || [];
    const langObj = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const locAttrs = Array.isArray(langObj.biblicalAttrs) ? langObj.biblicalAttrs : [];
    const verse = t("biblicalVerse", "«Añadid a vuestra fe virtud; a la virtud, conocimiento; al conocimiento, dominio propio; al dominio propio, paciencia; a la paciencia, piedad; a la piedad, afecto fraternal; y al afecto fraternal, amor.»");
    const ref = t("biblicalRef", "2 Pedro 1:5-7");
    return `
      ${subpageHeader(t("biblicalTitle", "Estándar Bíblico de Liderazgo"), ref)}
      <div class="space-y-4">
        <div class="spiritual-card p-4 text-center italic text-xs sm:text-sm text-amber-100">
          ${esc(verse)} — <strong>${esc(ref)}</strong>
        </div>

        <div class="space-y-2.5">
          ${attrs.map((a, idx) => {
            const loc = locAttrs[idx] || {};
            return `
            <div class="p-3.5 rounded-xl border border-white/15 flex items-center gap-3 text-white shadow-md" style="background: linear-gradient(90deg, ${a.color}cc 0%, rgba(11,19,38,0.95) 100%);">
              <div class="w-10 h-10 rounded-full bg-black/30 flex items-center justify-center text-xl shrink-0">${a.icon}</div>
              <div class="text-xs sm:text-sm">
                <strong class="text-amber-200">${esc(loc.name || a.name)}</strong> · ${esc(loc.desc || a.desc)}
              </div>
            </div>
          `;
          }).join("")}
        </div>
      </div>
    `;
  }

  function renderPrivacidad() {
    const langObj = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const items = Array.isArray(langObj.privacyBody) ? langObj.privacyBody : [];
    return `
      ${subpageHeader(t("privacyTitle", "Política de Privacidad"), t("privacySub", "Transparencia y protección de datos de la comunidad"))}
      <div class="spiritual-card p-5 space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
        ${items.map((p) => `<p>${esc(p)}</p>`).join("")}
        <p class="pt-1"><a href="https://zoningo.app/juan-carlos-farias-salazar" target="_blank" rel="noopener" class="text-amber-300 underline">zoningo.app/juan-carlos-farias-salazar</a></p>
      </div>
    `;
  }

  function renderTerminos() {
    const langObj = (window.BAHARD_I18N && window.BAHARD_I18N[state.lang]) || {};
    const items = Array.isArray(langObj.termsBody) ? langObj.termsBody : [];
    return `
      ${subpageHeader(t("termsTitle", "Términos de Uso y Normas Comunitarias"), t("termsSub", "Reglas de convivencia y moderación UGC"))}
      <div class="spiritual-card p-5 space-y-3 text-xs sm:text-sm text-slate-200 leading-relaxed">
        ${items.map((p) => `<p>${esc(p)}</p>`).join("")}
      </div>
    `;
  }


  // --- SAFE CREATIVE LICENSES (PROPIEDAD INTELECTUAL) ---
  let _scActiveCat = "todas";
  let _scSearchQuery = "";

  const SC_CAT_META = {
    libros: { icon: "📚", label: "Libros Oficiales" },
    musica: { icon: "🎵", label: "Álbum Sentidos y Obras Musicales" },
    logotipos: { icon: "✨", label: "Logotipos, Iconos e Identidad Visual" },
    proyecciones: { icon: "🖼️", label: "Proyecciones, Ilustraciones y Viñetas" },
    documentos: { icon: "📜", label: "Documentos Fundacionales, Decretos y Guiones PE360" }
  };

  function getLicenseItemsHtml() {
    const SC = window.SAFE_CREATIVE_LICENSES || { items: [] };
    const q = (_scSearchQuery || "").trim().toLowerCase();
    const filtered = (SC.items || []).filter((it) => {
      if (_scActiveCat !== "todas" && it.cat !== _scActiveCat) return false;
      if (!q) return true;
      return (it.t && it.t.toLowerCase().includes(q)) ||
             (it.c && it.c.toLowerCase().includes(q)) ||
             (it.v && it.v.toLowerCase().includes(q)) ||
             (it.d && it.d.toLowerCase().includes(q));
    });

    const countEl = document.getElementById("sc-result-count");
    if (countEl) countEl.textContent = filtered.length + " registro" + (filtered.length === 1 ? "" : "s") + " mostrado" + (filtered.length === 1 ? "" : "s");

    if (!filtered.length) {
      return `<div class="spiritual-card p-6 text-center text-xs text-slate-300 col-span-full">No se encontraron certificados que coincidan con tu búsqueda.</div>`;
    }

    return filtered.map((it) => {
      const meta = SC_CAT_META[it.cat] || { icon: "📜", label: "Obra Registrada" };
      const safeCode = esc(it.c);
      return `
        <article class="sc-cert-card">
          <div class="space-y-2 min-w-0">
            <div class="flex items-start gap-2.5">
              <div class="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/35 flex items-center justify-center text-lg shrink-0">${meta.icon}</div>
              <div class="min-w-0 flex-1">
                <div class="text-[10px] font-semibold text-amber-300/90 uppercase tracking-wide truncate">${esc(meta.label)}</div>
                <h4 class="text-xs sm:text-sm font-bold text-white leading-snug break-words mt-0.5">${esc(it.t)}</h4>
              </div>
            </div>
          </div>
          <div class="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div class="min-w-0 space-y-1">
              <div class="sc-id-badge">ID: ${safeCode}</div>
              <div class="text-[10px] text-slate-300">📅 ${esc(it.d || "Registrado")}</div>
            </div>
            <button type="button" onclick="copyLicenseCode('${safeCode}', this)" class="sc-copy-btn">${esc(t("copyCode", "Copiar Código"))}</button>
          </div>
        </article>
      `;
    }).join("");
  }

  window.setLicenseCategory = function (cat) {
    _scActiveCat = cat || "todas";
    document.querySelectorAll(".sc-filter-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sc-cat") === _scActiveCat);
    });
    const grid = document.getElementById("sc-licenses-grid");
    if (grid) grid.innerHTML = getLicenseItemsHtml();
  };

  window.filterLicenses = function (query) {
    _scSearchQuery = query || "";
    const grid = document.getElementById("sc-licenses-grid");
    if (grid) grid.innerHTML = getLicenseItemsHtml();
  };

  window.copyLicenseCode = function (code, btnEl) {
    const done = () => {
      if (btnEl) {
        const prev = btnEl.textContent;
        btnEl.textContent = "✓ Copiado";
        btnEl.classList.add("copied");
        setTimeout(() => {
          btnEl.textContent = prev;
          btnEl.classList.remove("copied");
        }, 1600);
      }
      showToast("Código Safe Creative copiado: " + code);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(code).then(done).catch(() => fallbackCopy(code, done));
    } else {
      fallbackCopy(code, done);
    }
  };

  function fallbackCopy(text, cb) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    if (typeof cb === "function") cb();
  }

  function renderLicencias() {
    const SC = window.SAFE_CREATIVE_LICENSES || { total: 0, holder: "Juan Carlos Farías Salazar / BAHARD MIRATI | PE360", categories: [], items: [] };
    return `
      ${subpageHeader(t("menuLicenses", "Licencias y Propiedad Intelectual"), "Hoja de Registro Oficial · Safe Creative")}
      <div class="space-y-4 w-full overflow-x-hidden">
        <section class="sc-seal-card space-y-2">
          <div class="sc-seal-emblem">🛡️</div>
          <div class="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-300">Certificación Internacional</div>
          <h2 class="font-serif-royal text-base sm:text-xl font-bold text-white leading-tight">
            ${esc(t("scTitle", "Registro Oficial de Propiedad Intelectual — Safe Creative"))}
          </h2>
          <p class="text-xs text-slate-200 max-w-xl mx-auto">
            Titular oficial: <strong class="text-amber-300">${esc(SC.holder)}</strong>
          </p>
          <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span class="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-xs font-bold">📜 ${SC.total} Obras Protegidas</span>
            <span class="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-semibold">Todos los derechos reservados</span>
          </div>
          <p class="text-[11px] text-slate-300/90 max-w-xl mx-auto pt-1 leading-relaxed">
            Las obras literarias, musicales, identidades visuales, ilustraciones y documentos listados cuentan con sellado de tiempo interno y externo (Firmaprofesional QTSA). Queda prohibida su reproducción o uso no autorizado.
          </p>
        </section>

        <section class="spiritual-card p-3.5 space-y-3">
          <div class="relative">
            <input id="sc-search-input" type="search" value="${esc(_scSearchQuery)}" oninput="filterLicenses(this.value)" placeholder="Buscar por canción, libro, logo o código (ej. 260923...)" class="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-amber-400/40 text-white text-xs sm:text-sm focus:outline-none focus:border-amber-300" />
          </div>
          <div class="sc-filter-strip">
            <button type="button" data-sc-cat="todas" onclick="setLicenseCategory('todas')" class="sc-filter-pill ${_scActiveCat === 'todas' ? 'active' : ''}">Todas (${SC.total})</button>
            ${(SC.categories || []).map((cat) => `
              <button type="button" data-sc-cat="${esc(cat.id)}" onclick="setLicenseCategory('${esc(cat.id)}')" class="sc-filter-pill ${_scActiveCat === cat.id ? 'active' : ''}">${cat.icon} ${esc(cat.short)} (${cat.count})</button>
            `).join("")}
          </div>
          <div class="flex items-center justify-between text-[11px] text-slate-300 px-0.5">
            <span id="sc-result-count">${SC.total} registros mostrados</span>
            <span class="text-amber-300/90 font-semibold">Orden alfabético por categoría</span>
          </div>
        </section>

        <section id="sc-licenses-grid" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${getLicenseItemsHtml()}
        </section>
      </div>
    `;
  }

  // --- MAIN RENDER ---
  window.render = function () {
    const view = document.getElementById("app-view");
    if (!view) return;



    document.querySelectorAll(".nav-item").forEach((el) => {
      el.classList.toggle("active", el.getAttribute("data-nav") === state.route);
    });

    const routes = {
      "inicio": renderInicio,
      "registro": renderPerfil,
      "login": renderPerfil,
      "perfil": renderPerfil,
      "temas": renderTemas,
      "red": renderRedSocial,
      "somos": renderSomos,
      "teo-mayordomia": renderTeoMayordomia,
      "cadei": renderCadei,
      "ecosistema": renderEcosistema,
      "encuestas": renderEncuestas,
      "decretos": renderDecretos,
      "entrevista": renderEntrevista,
      "redes": renderRedes,
      "soporte-ia": renderSoporteAI,
      "libros-musica": renderLibrosMusica,
      "proyecciones": renderProyecciones,
      "estandar-biblico": renderEstandarBiblico,
      "privacidad": renderPrivacidad,
      "terminos": renderTerminos,
      "licencias": renderLicencias
    };

    const fn = routes[state.route] || renderInicio;
    view.innerHTML = fn();
  };

  // --- INIT ---
  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace("#", "");
    if (h && h !== state.route) {
      navigate(h, false);
    }
  });

  loadLocalState();
  applyThemeById(getActiveThemeId(), false);
  if (typeof window.detectInitialLang === "function") {
    state.lang = window.detectInitialLang();
    const _initMeta = window.getLangMeta ? window.getLangMeta(state.lang) : { dir: "ltr" };
    document.documentElement.lang = state.lang;
    document.documentElement.dir = _initMeta.dir || "ltr";
    const _b = document.getElementById("current-lang-badge");
    if (_b) _b.textContent = state.lang.toUpperCase();
    document.querySelectorAll("[data-lang-opt]").forEach((btn) => {
      btn.classList.toggle("active-lang", btn.getAttribute("data-lang-opt") === state.lang);
    });
    const _hLogo = document.getElementById("header-logo-img");
    if (_hLogo) _hLogo.src = locImg("logo");
  }
  const initHash = window.location.hash.replace("#", "");
  if (initHash && initHash !== "inicio") {
    state.route = initHash;
    historyStack = ["inicio", initHash];
  }
  applyI18n();
  render();

  // --- SOUND / MUTE CONTROL (WEB + ANDROID WEBVIEW BRIDGE) ---
  function applySoundMuteState() {
    const muted = Boolean(state.soundMuted);
    document.querySelectorAll("audio, video").forEach((el) => {
      try {
        el.muted = muted;
        if (muted && !el.paused) el.pause();
      } catch (_) {}
    });
    const bridges = [window.AppMint, window.WebToApk, window.Android];
    bridges.forEach((b) => {
      if (!b) return;
      try {
        if (typeof b.setMuted === "function") b.setMuted(muted);
        else if (typeof b.muteAudio === "function") b.muteAudio(muted);
        else if (typeof b.setAudioEnabled === "function") b.setAudioEnabled(!muted);
        else if (typeof b.setMusicEnabled === "function") b.setMusicEnabled(!muted);
      } catch (_) {}
    });
    const labelHtml = muted ? "<span>🔇</span> <span>Silenciar Música (Activa)</span>" : "<span>🔊</span> <span>Sonido Activado</span>";
    const menuBtn = document.getElementById("menu-sound-btn");
    if (menuBtn) menuBtn.innerHTML = muted ? "<span>🔇</span> <span>Música Silenciada</span>" : "<span>🔊</span> <span>Sonido Activado</span>";
    const notifBtn = document.getElementById("notif-sound-btn");
    if (notifBtn) notifBtn.textContent = muted ? "🔇 Música Silenciada" : "🔊 Sonido Activado";
    const perfilLbl = document.getElementById("perfil-sound-label");
    if (perfilLbl) perfilLbl.textContent = muted ? "🔇 Música Silenciada (Activar)" : "🔊 Sonido Activado (Silenciar)";
  }

  window.toggleSoundMute = function () {
    state.soundMuted = !state.soundMuted;
    try { localStorage.setItem("bahard_sound_muted", String(state.soundMuted)); } catch (_) {}
    applySoundMuteState();
    showToast(state.soundMuted ? "🔇 Música silenciada" : "🔊 Sonido activado");
  };

  try {
    state.soundMuted = localStorage.getItem("bahard_sound_muted") === "true";
  } catch (_) {}
  window.addEventListener("DOMContentLoaded", applySoundMuteState);
  setTimeout(applySoundMuteState, 150);

})();
