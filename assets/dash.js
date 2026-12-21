/* AETHER OS — Spatial Glass Dashboard, YouTube iframe Modal, Cards/Tabela, Favoritos, Dock e Spotlight Ctrl+K.
   So acrescenta camada visual e interativa; os links das paginas ficam intactos. */
(function () {
  const eu = document.currentScript;
  const raiz = eu.dataset.raiz || "";
  const base = new URL(raiz || "./", location.href);
  let atual = decodeURIComponent(location.href.replace(/[?#].*$/, "").slice(base.href.length));
  if (!atual || atual.endsWith("/")) atual += "index.html";

  const E = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = t => (String(t).match(/\d+/) || ["0"])[0];
  const mapa = window.MAPA || [];

  // ---- favoritos persistidos no navegador
  const FAV_KEY = "aether_links_favs_v1";
  const VIEW_KEY = "aether_links_view_v1";
  let favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem(FAV_KEY) || "[]")); } catch {}
  function saveFavs() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch {}
  }

  // ---- icones e cores por categoria (sidebar futurista)
  const catMeta = {
    "Consoles": { c: "#22d3ee", short: "Consoles", svg: '<rect x="2" y="6" width="20" height="12" rx="4"/><path d="M6 12h4M8 10v4M15 11h.01M18 13h.01"/>' },
    "Servidores de jogos online": { c: "#60a5fa", short: "Servidores", svg: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>' },
    "Tutos-Design-Produto-Padrõe-Code": { c: "#f472b6", short: "Design & Code", svg: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>' },
    "IA": { c: "#a855f7", short: "IA & Agentes", svg: '<path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/><circle cx="12" cy="12" r="3"/>' },
    "Ports & mods de jogos": { c: "#fb923c", short: "Ports & Mods", svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
    "Windows & software": { c: "#34d399", short: "Software", svg: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>' },
    "Estudos & livros": { c: "#fbbf24", short: "Estudos", svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>' },
  };
  const homeSvg = '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>';

  // ---- menu lateral futurista
  let grupoAtual = null, pastaAtual = null;
  const nav =
    `<div class="dash-g"><a href="${raiz}index.html" class="${atual === "index.html" ? "on" : ""}" style="--c:#38bdf8"><span class="dash-g-left"><span class="dash-ic"><svg viewBox="0 0 24 24">${homeSvg}</svg></span><span class="dash-g-label">Início</span></span></a></div>` +
    mapa.map(g => {
      const dentro = atual === g.href || g.itens.some(i => i.href === atual);
      if (dentro) grupoAtual = g;
      const meta = catMeta[g.nome] || { c: "#38bdf8", short: g.nome, svg: '<circle cx="12" cy="12" r="6"/>' };
      const subs = g.itens.map(i => {
        if (i.href === atual) pastaAtual = i;
        return `<a href="${raiz}${E(i.href)}" class="${i.href === atual ? "on" : ""}"><span>${E(i.nome)}</span><span class="dash-n">${num(i.num)}</span></a>`;
      }).join("");
      return `<div class="dash-g"><a href="${raiz}${E(g.href)}" class="${atual === g.href ? "on" : ""}" style="--c:${meta.c}" title="${E(g.nome)}"><span class="dash-g-left"><span class="dash-ic"><svg viewBox="0 0 24 24">${meta.svg}</svg></span><span class="dash-g-label">${E(meta.short)}</span></span><span class="dash-n">${num(g.num)}</span></a>` +
        (subs && dentro ? `<div class="dash-sub">${subs}</div>` : "") + "</div>";
    }).join("");

  const total = window.MAPA_TOTAL || mapa.reduce((s, g) => s + Number(num(g.num)), 0);
  const totalPastas = mapa.reduce((s, g) => s + Math.max(g.itens.length, 1), 0);
  const lateral = document.createElement("aside");
  lateral.className = "dash-lateral";
  lateral.innerHTML =
    `<a class="dash-marca" href="${raiz}index.html"><span class="dash-logo">N</span><span><b>AETHER // LINKS</b><small>ONLINE · ${total} projetos</small></span></a>` +
    `<button class="dash-side-search" id="aetherSideCmd" type="button"><span>✦ Busca rápida…</span><kbd>Ctrl K</kbd></button>` +
    `<nav class="dash-nav"><div class="dash-rot">Módulos do Sistema</div>${nav}</nav>` +
    `<div class="dash-rodape"><div class="dash-rodape-top"><span>● ${total} LINKS</span><span>${totalPastas} PASTAS</span></div><div class="dash-rodape-bar"><div></div></div></div>`;

  const veu = document.createElement("div");
  veu.className = "dash-veu";
  veu.onclick = () => document.body.classList.remove("dash-menu");

  // ---- topo com trilha + botao Ctrl+K
  const topo = document.createElement("div");
  topo.className = "dash-topo";
  const h1 = document.querySelector("header h1");
  let trilha = `<a href="${raiz}index.html">Início</a>`;
  if (grupoAtual) {
    trilha += ` / ` + (pastaAtual
      ? `<a href="${raiz}${E(grupoAtual.href)}">${E(grupoAtual.nome)}</a> / <b>${E(pastaAtual.nome)}</b>`
      : `<b>${E(grupoAtual.nome)}</b>`);
  } else if (atual !== "index.html" && h1) {
    trilha += ` / <b>${E(h1.textContent)}</b>`;
  }
  topo.innerHTML =
    `<div class="dash-topo-esq"><button class="dash-abre" aria-label="Menu">☰</button><div class="dash-trilha">${trilha}</div></div>` +
    `<div class="dash-topo-dir"><button class="aether-cmd-btn" id="aetherCmdOpen" type="button"><span>✦ Buscar em tudo…</span><kbd>Ctrl K</kbd></button></div>`;
  topo.querySelector(".dash-abre").onclick = () => document.body.classList.toggle("dash-menu");

  document.body.prepend(lateral, veu, topo);

  // ---- numeros na pagina inicial
  if (atual === "index.html" && typeof LISTA !== "undefined") {
    const lista = LISTA;
    const pastas = mapa.reduce((s, g) => s + Math.max(g.itens.length, 1), 0);
    const comVideo = lista.filter(i => i.video).length;
    const maior = mapa.slice().sort((a, b) => num(b.num) - num(a.num))[0];
    const pct = lista.length ? Math.round(comVideo * 100 / lista.length) : 0;
    const kpis = document.createElement("div");
    kpis.className = "dash-kpis";
    kpis.innerHTML =
      `<div class="dash-kpi"><span>Projetos</span><b>${lista.length}</b><i>indexados no catálogo</i></div>` +
      `<div class="dash-kpi"><span>Módulos</span><b>${mapa.length}</b><i>${pastas} pastas organizadas</i></div>` +
      `<div class="dash-kpi"><span>Com Tutorial YT</span><b>${comVideo}</b><i>${pct}% com vídeo no player</i><div class="dash-barra"><div style="width:${pct}%"></div></div></div>` +
      (maior ? `<div class="dash-kpi"><span>Maior Setor</span><b>${num(maior.num)}</b><i>${E(maior.nome)}</i></div>` : "");
    const head = document.querySelector("header");
    if (head) head.after(kpis);
    const cats = document.querySelector(".categorias");
    if (cats) {
      // Secao de recentes com cards Spatial + player iframe direto na Home
      const recentes = lista.slice(-6).reverse();
      if (recentes.length) {
        const secRec = document.createElement("div");
        secRec.className = "dash-sec";
        secRec.textContent = "Adicionados Recentemente";
        const gridRec = document.createElement("div");
        gridRec.className = "aether-cards";
        gridRec.innerHTML = recentes.map(it => `
          <article class="aether-card ${it.video ? "has-video" : ""}">
            <div class="aether-media">
              ${it.img
                ? `<a href="${E(it.url)}" target="_blank" rel="noopener"><img src="${raiz}img/${E(it.img)}" loading="lazy" alt=""></a>`
                : `<div class="aether-media-empty">${E(it.nome)}</div>`}
              ${it.video
                ? `<button type="button" class="aether-play-badge" data-homeyt="${E(it.video)}" data-hometitle="${E(it.nome)}">▶ Assistir Tutorial</button>`
                : ""}
            </div>
            <div class="aether-body">
              <a class="aether-title" href="${E(it.url)}" target="_blank" rel="noopener">${E(it.nome)}</a>
              <div class="aether-desc">${E(it.desc)}</div>
              <div class="aether-foot">
                <span class="aether-pasta" title="${E(it.cat)}">${E(it.cat)}</span>
                <div class="aether-acts">
                  ${it.video ? `<button type="button" class="aether-act" data-homeyt="${E(it.video)}" data-hometitle="${E(it.nome)}">▶ Vídeo</button>` : ""}
                  <a class="aether-act" href="${E(it.url)}" target="_blank" rel="noopener">Abrir ↗</a>
                </div>
              </div>
            </div>
          </article>
        `).join("");
        gridRec.addEventListener("click", e => {
          const btn = e.target.closest("[data-homeyt]");
          if (btn) {
            const card = btn.closest(".aether-card");
            const ytUrl = "https://www.youtube.com/watch?v=" + btn.dataset.homeyt;
            if (card) playInlineInCard(card, btn.dataset.homeyt, btn.dataset.hometitle, ytUrl);
            else openYtModal(btn.dataset.homeyt, btn.dataset.hometitle, ytUrl);
          }
        });
        cats.before(secRec, gridRec);
      }

      const t = document.createElement("div");
      t.className = "dash-sec";
      t.textContent = "Módulos & Categorias";
      cats.before(t);
    }
  }

  // =========================================================================
  // JANELA FLUTUANTE PLAYER YOUTUBE (IFRAME) — menor, arrastavel, redimensionavel e maximizavel
  // =========================================================================
  const ytModal = document.createElement("div");
  ytModal.className = "aether-modal";
  ytModal.innerHTML = `
    <div class="aether-yt-box" id="aetherYtBox" role="dialog" aria-modal="false" aria-label="Player de vídeo">
      <div class="aether-yt-head" id="aetherYtHead" title="Arraste para mover · Duplo clique para maximizar">
        <div class="aether-yt-title" id="aetherYtTitle">Tutorial em Vídeo</div>
        <div class="aether-yt-acts">
          <a class="aether-yt-ext" id="aetherYtExt" href="#" target="_blank" rel="noopener">YouTube ↗</a>
          <button class="aether-yt-btn" id="aetherYtSize" type="button" title="Aumentar / Reduzir janela">⤢</button>
          <button class="aether-yt-btn" id="aetherYtMax" type="button" title="Maximizar / Restaurar">⛶</button>
          <button class="aether-yt-close" id="aetherYtClose" type="button" aria-label="Fechar" title="Fechar (Esc)">✕</button>
        </div>
      </div>
      <div class="aether-yt-frame">
        <iframe id="aetherYtIframe" src="" title="YouTube tutorial" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
      <div class="aether-yt-note" id="aetherYtNote">
        Você está abrindo o arquivo direto do disco (<code>file://</code>). No GitHub Pages (HTTPS) o player toca normalmente aqui dentro; localmente, use o botão <b>YouTube ↗</b> acima se o YouTube bloquear o embed.
      </div>
      <div class="aether-yt-resize" id="aetherYtResize" title="Arraste para redimensionar"></div>
    </div>
  `;
  document.body.appendChild(ytModal);

  const ytBox = document.getElementById("aetherYtBox");
  const ytHead = document.getElementById("aetherYtHead");
  const ytIframe = document.getElementById("aetherYtIframe");
  const ytTitle = document.getElementById("aetherYtTitle");
  const ytExt = document.getElementById("aetherYtExt");
  const ytNote = document.getElementById("aetherYtNote");
  const ytSizeBtn = document.getElementById("aetherYtSize");
  const ytMaxBtn = document.getElementById("aetherYtMax");
  const ytResizeHandle = document.getElementById("aetherYtResize");

  function extractYtId(url) {
    try {
      const u = new URL(url, location.href);
      if (u.hostname.includes("youtube.com")) {
        if (u.pathname === "/watch") return u.searchParams.get("v");
        const m = u.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{6,})/);
        if (m) return m[1];
      }
      if (u.hostname === "youtu.be") {
        const m = u.pathname.match(/^\/([A-Za-z0-9_-]{6,})/);
        if (m) return m[1];
      }
    } catch {}
    return null;
  }

  function resetYtWinPos() {
    ytBox.style.left = "";
    ytBox.style.top = "";
    ytBox.style.right = "";
    ytBox.style.bottom = "";
    ytBox.style.width = "";
  }

  // ---- Player inline DENTRO do proprio card onde o usuario clicou
  let activeInline = null;
  function stopInlinePlayer() {
    if (!activeInline) return;
    const { media, originalHtml } = activeInline;
    media.classList.remove("is-playing");
    media.innerHTML = originalHtml;
    activeInline = null;
  }

  function playInlineInCard(card, videoId, title, originalUrl) {
    const media = card.querySelector(".aether-media");
    if (!media) return openYtModal(videoId, title, originalUrl);
    if (activeInline && activeInline.media === media) return;
    stopInlinePlayer();
    const originalHtml = media.innerHTML;
    activeInline = { media, originalHtml };
    media.classList.add("is-playing");
    media.innerHTML = `
      <div class="aether-inline-player">
        <div class="aether-inline-bar">
          <button type="button" class="aether-in-max" title="Maximizar vídeo">⛶ Maximizar</button>
          <a href="${E(originalUrl || ("https://www.youtube.com/watch?v=" + videoId))}" target="_blank" rel="noopener" title="Abrir no YouTube">↗ YT</a>
          <button type="button" class="aether-in-close" title="Fechar vídeo">✕</button>
        </div>
        <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0" title="${E(title || "Tutorial")}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
      </div>
    `;
    media.querySelector(".aether-in-close").onclick = e => {
      e.stopPropagation();
      stopInlinePlayer();
    };
    media.querySelector(".aether-in-max").onclick = e => {
      e.stopPropagation();
      stopInlinePlayer();
      openYtModal(videoId, title, originalUrl, true);
    };
  }

  function openYtModal(videoId, title, originalUrl, startMax = false) {
    stopInlinePlayer();
    ytTitle.textContent = title || "Vídeo Tutorial";
    ytExt.href = originalUrl || ("https://www.youtube.com/watch?v=" + videoId);
    ytIframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
    ytNote.style.display = location.protocol === "file:" ? "block" : "none";
    ytModal.classList.toggle("is-max", !!startMax);
    ytMaxBtn.textContent = startMax ? "❐" : "⛶";
    ytModal.classList.add("open");
  }

  function closeYtModal() {
    ytModal.classList.remove("open", "is-max", "is-med");
    resetYtWinPos();
    ytIframe.src = "";
  }

  function toggleMaxYt() {
    const maxed = ytModal.classList.toggle("is-max");
    ytModal.classList.remove("is-med");
    ytMaxBtn.textContent = maxed ? "❐" : "⛶";
    ytMaxBtn.title = maxed ? "Restaurar janela menor" : "Maximizar";
  }

  ytSizeBtn.onclick = () => {
    ytModal.classList.remove("is-max");
    ytMaxBtn.textContent = "⛶";
    ytBox.style.width = "";
    const med = ytModal.classList.toggle("is-med");
    ytSizeBtn.title = med ? "Voltar para janela menor" : "Aumentar janela";
  };
  ytMaxBtn.onclick = toggleMaxYt;
  ytHead.ondblclick = e => {
    if (e.target.closest("button, a")) return;
    toggleMaxYt();
  };

  // Arrastar janela pela barra de titulo
  ytHead.addEventListener("pointerdown", e => {
    if (e.target.closest("button, a") || ytModal.classList.contains("is-max")) return;
    e.preventDefault();
    const rect = ytBox.getBoundingClientRect();
    const ox = e.clientX - rect.left;
    const oy = e.clientY - rect.top;
    ytBox.style.left = rect.left + "px";
    ytBox.style.top = rect.top + "px";
    ytBox.style.right = "auto";
    ytBox.style.bottom = "auto";
    ytBox.classList.add("dragging");

    const onMove = ev => {
      const maxX = Math.max(0, window.innerWidth - ytBox.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - 48);
      const nx = Math.min(Math.max(0, ev.clientX - ox), maxX);
      const ny = Math.min(Math.max(0, ev.clientY - oy), maxY);
      ytBox.style.left = nx + "px";
      ytBox.style.top = ny + "px";
    };
    const onUp = () => {
      ytBox.classList.remove("dragging");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  });

  // Redimensionar janela pelo canto inferior direito
  ytResizeHandle.addEventListener("pointerdown", e => {
    if (ytModal.classList.contains("is-max")) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = ytBox.getBoundingClientRect();
    const startX = e.clientX;
    const startW = rect.width;
    ytBox.style.left = rect.left + "px";
    ytBox.style.top = rect.top + "px";
    ytBox.style.right = "auto";
    ytBox.style.bottom = "auto";
    ytModal.classList.remove("is-med");
    ytBox.classList.add("dragging");

    const onMove = ev => {
      const nw = Math.min(Math.max(320, startW + (ev.clientX - startX)), window.innerWidth - 20);
      ytBox.style.width = nw + "px";
    };
    const onUp = () => {
      ytBox.classList.remove("dragging");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  });

  document.getElementById("aetherYtClose").onclick = closeYtModal;
  ytModal.addEventListener("click", e => {
    if (e.target === ytModal) closeYtModal();
  });

  // Intercepta qualquer clique em link de vídeo do YouTube no site
  document.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    const a = e.target.closest("a[href]");
    if (!a || a.id === "aetherYtExt") return;
    const vid = extractYtId(a.href);
    if (!vid) return;
    e.preventDefault();
    const t = a.getAttribute("title") || a.querySelector(".titulo-video")?.textContent || a.textContent.trim() || "Tutorial em Vídeo";
    openYtModal(vid, t, a.href);
  });

  // =========================================================================
  // MODO CARDS SPATIAL + FILTROS (em todas as paginas de tabela)
  // =========================================================================
  const corpo = document.getElementById("corpo");
  const tabela = corpo ? corpo.closest("table") : null;
  if (corpo && tabela) {
    const linhas = [...corpo.querySelectorAll("tr")];
    const itens = linhas.map(tr => {
      const vidA = tr.querySelector("td.video a");
      const vidUrl = vidA ? vidA.href : "";
      const vidId = vidUrl ? extractYtId(vidUrl) : "";
      const vidTitle = vidA ? (vidA.getAttribute("title") || vidA.querySelector(".titulo-video")?.textContent || "Tutorial") : "";
      const imgEl = tr.querySelector("td.thumb img");
      const imgSrc = imgEl ? imgEl.getAttribute("src") : "";
      const nomeA = tr.querySelector("td:nth-child(3) a");
      const nome = nomeA ? nomeA.textContent.trim() : "";
      const url = nomeA ? nomeA.href : "";
      const descEl = tr.querySelector("td.desc");
      const descHtml = descEl ? descEl.innerHTML : "";
      const pastaEl = tr.querySelector("td.pasta");
      const pasta = pastaEl ? pastaEl.textContent.trim() : "";
      const busca = (tr.dataset.busca || (nome + " " + pasta)).toLowerCase();
      return { tr, vidId, vidUrl, vidTitle, imgSrc, nome, url, descHtml, pasta, busca };
    });

    let filtro = "all"; // all | video | fav
    let view = "cards";
    try {
      const saved = localStorage.getItem(VIEW_KEY);
      if (saved === "table" || saved === "cards") view = saved;
    } catch {}

    const bar = document.createElement("div");
    bar.className = "aether-bar";
    bar.innerHTML = `
      <div class="aether-pills">
        <button type="button" class="aether-pill on" data-f="all">Todos (${itens.length})</button>
        <button type="button" class="aether-pill" data-f="video">▶ Com vídeo (${itens.filter(i => i.vidId).length})</button>
        <button type="button" class="aether-pill" data-f="fav" id="aetherFavPill">★ Favoritos</button>
      </div>
      <div class="aether-views">
        <button type="button" class="aether-vbtn ${view === "cards" ? "on" : ""}" data-v="cards">▦ Cards</button>
        <button type="button" class="aether-vbtn ${view === "table" ? "on" : ""}" data-v="table">☰ Tabela</button>
      </div>
    `;
    tabela.before(bar);

    const grid = document.createElement("div");
    grid.className = "aether-cards";
    tabela.after(grid);

    const buscaInput = document.querySelector(".busca");
    const contagemEl = document.getElementById("contagem");

    function applyFilterAndRender() {
      const termo = (buscaInput ? buscaInput.value : "").toLowerCase().trim();
      let vis = 0;
      const visItems = [];
      for (const it of itens) {
        const matchTermo = !termo || it.busca.includes(termo);
        const matchFiltro =
          filtro === "all" ||
          (filtro === "video" && !!it.vidId) ||
          (filtro === "fav" && favs.has(it.url));
        const show = matchTermo && matchFiltro;
        it.tr.style.display = show ? "" : "none";
        if (show) {
          vis++;
          visItems.push(it);
        }
      }
      if (contagemEl) contagemEl.textContent = vis + (vis === 1 ? " link" : " links");

      const favCount = itens.filter(i => favs.has(i.url)).length;
      const favPill = document.getElementById("aetherFavPill");
      if (favPill) favPill.textContent = `★ Favoritos (${favCount})`;

      if (view === "cards") {
        tabela.style.display = "none";
        grid.style.display = "grid";
        grid.innerHTML = visItems.length
          ? visItems.map(it => {
              const isFav = favs.has(it.url);
              return `
                <article class="aether-card ${it.vidId ? "has-video" : ""}">
                  <div class="aether-media">
                    ${it.imgSrc
                      ? `<a href="${E(it.url)}" target="_blank" rel="noopener"><img src="${E(it.imgSrc)}" loading="lazy" alt=""></a>`
                      : `<div class="aether-media-empty">${E(it.nome)}</div>`}
                    <button type="button" class="aether-fav-btn ${isFav ? "on" : ""}" data-fav="${E(it.url)}" title="Favoritar">${isFav ? "★" : "☆"}</button>
                    ${it.vidId
                      ? `<button type="button" class="aether-play-badge" data-yt="${E(it.vidId)}" data-yttitle="${E(it.vidTitle)}" data-yturl="${E(it.vidUrl)}">▶ Assistir Tutorial</button>`
                      : ""}
                  </div>
                  <div class="aether-body">
                    <a class="aether-title" href="${E(it.url)}" target="_blank" rel="noopener">${E(it.nome)}</a>
                    <div class="aether-desc">${it.descHtml}</div>
                    <div class="aether-foot">
                      <span class="aether-pasta" title="${E(it.pasta)}">${E(it.pasta)}</span>
                      <div class="aether-acts">
                        ${it.vidId ? `<button type="button" class="aether-act" data-yt="${E(it.vidId)}" data-yttitle="${E(it.vidTitle)}" data-yturl="${E(it.vidUrl)}">▶ Vídeo</button>` : ""}
                        <a class="aether-act" href="${E(it.url)}" target="_blank" rel="noopener">Abrir ↗</a>
                      </div>
                    </div>
                  </div>
                </article>
              `;
            }).join("")
          : `<div class="aether-cmd-empty" style="grid-column:1/-1">Nenhum link encontrado com esse filtro.</div>`;
      } else {
        tabela.style.display = "";
        grid.style.display = "none";
      }
    }

    bar.addEventListener("click", e => {
      const p = e.target.closest(".aether-pill");
      if (p) {
        filtro = p.dataset.f;
        bar.querySelectorAll(".aether-pill").forEach(b => b.classList.toggle("on", b === p));
        applyFilterAndRender();
        return;
      }
      const v = e.target.closest(".aether-vbtn");
      if (v) {
        view = v.dataset.v;
        try { localStorage.setItem(VIEW_KEY, view); } catch {}
        bar.querySelectorAll(".aether-vbtn").forEach(b => b.classList.toggle("on", b === v));
        applyFilterAndRender();
      }
    });

    grid.addEventListener("click", e => {
      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        const u = favBtn.dataset.fav;
        if (favs.has(u)) favs.delete(u);
        else favs.add(u);
        saveFavs();
        applyFilterAndRender();
        return;
      }
      const ytBtn = e.target.closest("[data-yt]");
      if (ytBtn) {
        const card = ytBtn.closest(".aether-card");
        if (card) playInlineInCard(card, ytBtn.dataset.yt, ytBtn.dataset.yttitle, ytBtn.dataset.yturl);
        else openYtModal(ytBtn.dataset.yt, ytBtn.dataset.yttitle, ytBtn.dataset.yturl);
      }
    });

    if (buscaInput) {
      buscaInput.removeAttribute("oninput");
      buscaInput.addEventListener("input", applyFilterAndRender);
    }

    applyFilterAndRender();
  }

  // =========================================================================
  // SPOTLIGHT COMMAND PALETTE (CTRL+K) — busca global em minicards Aether OS
  // =========================================================================
  const cmdOv = document.createElement("div");
  cmdOv.className = "aether-cmd-ov";
  cmdOv.innerHTML = `
    <div class="aether-cmd" role="dialog" aria-modal="true" aria-label="Busca rápida">
      <div class="aether-cmd-top">
        <span style="color:#38bdf8;font-size:1rem">✦</span>
        <input class="aether-cmd-in" id="aetherCmdIn" type="text" placeholder="Buscar produto, ferramenta ou assunto…" autocomplete="off">
        <div class="aether-cmd-tools">
          <span class="aether-cmd-count" id="aetherCmdCount"></span>
          <button type="button" class="aether-cmd-vfilter" id="aetherCmdVidOnly">▶ Com vídeo</button>
          <button type="button" class="aether-cmd-esc" id="aetherCmdEsc">ESC</button>
        </div>
      </div>
      <div class="aether-cmd-list" id="aetherCmdList"></div>
    </div>
  `;
  document.body.appendChild(cmdOv);

  const cmdIn = document.getElementById("aetherCmdIn");
  const cmdList = document.getElementById("aetherCmdList");
  const cmdCount = document.getElementById("aetherCmdCount");
  const cmdVidBtn = document.getElementById("aetherCmdVidOnly");
  let allDados = null;
  let cmdOnlyVideo = false;

  function shortProductName(nome) {
    let s = String(nome || "").trim();
    // Se for dono/repo ou url com barra, pega apenas o nome do projeto/produto
    if (s.includes("/") && !s.includes(" ")) {
      const parts = s.replace(/\/+$/, "").split("/");
      s = parts[parts.length - 1] || s;
    }
    // Limpa prefixos tipo "Fluxer · "
    if (s.includes(" · ")) {
      const parts = s.split(" · ");
      if (parts[0].length <= 16 && parts[1]) s = parts[1];
    }
    return s;
  }

  function cleanSearchDesc(desc) {
    return String(desc || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/^\s*[\d.,]+k?★\s*·\s*/i, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  async function ensureDados() {
    if (allDados) return allDados;
    if (typeof LISTA !== "undefined" && Array.isArray(LISTA)) {
      allDados = LISTA;
      return allDados;
    }
    try {
      const r = await fetch(raiz + "dados.json");
      if (r.ok) {
        allDados = await r.json();
        return allDados;
      }
    } catch {}
    allDados = [];
    return allDados;
  }

  function renderCmd(term) {
    const q = (term || "").toLowerCase().trim();
    let list = allDados || [];
    if (cmdOnlyVideo) list = list.filter(d => !!d.video);
    const matched = q
      ? list.filter(d => (d.nome + " " + d.desc + " " + d.cat).toLowerCase().includes(q))
      : list.slice(-16).reverse();
    const hits = matched.slice(0, 24);
    cmdCount.textContent = q
      ? `${matched.length} ${matched.length === 1 ? "item" : "itens"}`
      : `Recentes (${hits.length})`;
    if (!hits.length) {
      cmdList.innerHTML = `<div class="aether-cmd-empty">${list.length ? "Nenhum produto encontrado para essa busca." : "Abra pelo GitHub Pages ou na página inicial para busca global."}</div>`;
      return;
    }
    cmdList.innerHTML = hits.map(d => {
      const titulo = shortProductName(d.nome);
      const desc = cleanSearchDesc(d.desc);
      const inicial = (titulo[0] || "N").toUpperCase();
      return `
        <div class="aether-cmd-card">
          <a class="aether-cmd-thumb" href="${E(d.url)}" target="_blank" rel="noopener" title="${E(titulo)}">
            ${d.img
              ? `<img src="${raiz}img/${E(d.img)}" loading="lazy" alt="">`
              : `<span>${E(inicial)}</span>`}
          </a>
          <div class="aether-cmd-info">
            <div>
              <a class="aether-cmd-name" href="${E(d.url)}" target="_blank" rel="noopener" title="${E(d.nome)}">${E(titulo)}</a>
              <div class="aether-cmd-sub">${E(desc)}</div>
            </div>
            <div class="aether-cmd-acts">
              ${d.video ? `<button type="button" class="aether-cmd-btn-vid" data-cmdyt="${E(d.video)}" data-cmdtitle="${E(titulo)}">▶ Vídeo</button>` : ""}
              <a class="aether-cmd-btn-open" href="${E(d.url)}" target="_blank" rel="noopener">Abrir ↗</a>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  async function openCmd() {
    cmdOv.classList.add("open");
    cmdIn.value = "";
    cmdIn.focus();
    await ensureDados();
    renderCmd("");
  }
  function closeCmd() {
    cmdOv.classList.remove("open");
  }

  document.getElementById("aetherCmdOpen").onclick = openCmd;
  document.getElementById("aetherCmdEsc").onclick = closeCmd;
  cmdVidBtn.onclick = () => {
    cmdOnlyVideo = !cmdOnlyVideo;
    cmdVidBtn.classList.toggle("on", cmdOnlyVideo);
    renderCmd(cmdIn.value);
  };
  const sideCmdBtn = document.getElementById("aetherSideCmd");
  if (sideCmdBtn) sideCmdBtn.onclick = openCmd;
  cmdOv.addEventListener("click", e => {
    if (e.target === cmdOv) closeCmd();
  });
  cmdIn.addEventListener("input", () => renderCmd(cmdIn.value));
  cmdList.addEventListener("click", e => {
    const btn = e.target.closest("[data-cmdyt]");
    if (btn) {
      closeCmd();
      openYtModal(btn.dataset.cmdyt, btn.dataset.cmdtitle, "https://www.youtube.com/watch?v=" + btn.dataset.cmdyt);
    }
  });

  document.addEventListener("keydown", e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdOv.classList.contains("open")) closeCmd();
      else openCmd();
    } else if (e.key === "Escape") {
      if (ytModal.classList.contains("open")) closeYtModal();
      else if (cmdOv.classList.contains("open")) closeCmd();
      else if (activeInline) stopInlinePlayer();
    }
  });
})();
