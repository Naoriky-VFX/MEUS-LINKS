/* Dashboard: menu lateral, trilha no topo e numeros na pagina inicial. So acrescenta coisas; os links das paginas ficam como estao. */
(function () {
  const eu = document.currentScript;
  const raiz = eu.dataset.raiz || "";
  const base = new URL(raiz || "./", location.href);
  let atual = decodeURIComponent(location.href.replace(/[?#].*$/, "").slice(base.href.length));
  if (!atual || atual.endsWith("/")) atual += "index.html";
  const E = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const num = t => (String(t).match(/\d+/) || ["0"])[0];
  const mapa = window.MAPA || [];

  // ---- menu lateral
  let grupoAtual = null, pastaAtual = null;
  const nav = mapa.map(g => {
    const dentro = atual === g.href || g.itens.some(i => i.href === atual);
    if (dentro) grupoAtual = g;
    const subs = g.itens.map(i => {
      if (i.href === atual) pastaAtual = i;
      return `<a href="${raiz}${E(i.href)}" class="${i.href === atual ? "on" : ""}"><span>${E(i.nome)}</span><span class="dash-n">${num(i.num)}</span></a>`;
    }).join("");
    return `<div class="dash-g"><a href="${raiz}${E(g.href)}" class="${atual === g.href ? "on" : ""}"><span>${E(g.nome)}</span><span class="dash-n">${num(g.num)}</span></a>` +
      (subs && dentro ? `<div class="dash-sub">${subs}</div>` : "") + "</div>";
  }).join("");
  const total = window.MAPA_TOTAL || mapa.reduce((s, g) => s + Number(num(g.num)), 0);
  const lateral = document.createElement("aside");
  lateral.className = "dash-lateral";
  lateral.innerHTML = `<a class="dash-marca" href="${raiz}index.html"><span class="dash-logo">L</span><span><b>MEUS LINKS</b><small>${total} links · GitHub + tutorial</small></span></a>` +
    `<nav class="dash-nav"><div class="dash-rot">Categorias</div>${nav}</nav><div class="dash-rodape">links.programer.site</div>`;
  const veu = document.createElement("div");
  veu.className = "dash-veu";
  veu.onclick = () => document.body.classList.remove("dash-menu");

  // ---- topo com trilha
  const topo = document.createElement("div");
  topo.className = "dash-topo";
  const h1 = document.querySelector("header h1");
  let trilha = `<a href="${raiz}index.html">Início</a>`;
  if (grupoAtual) trilha += ` / ` + (pastaAtual ? `<a href="${raiz}${E(grupoAtual.href)}">${E(grupoAtual.nome)}</a> / <b>${E(pastaAtual.nome)}</b>` : `<b>${E(grupoAtual.nome)}</b>`);
  else if (atual !== "index.html" && h1) trilha += ` / <b>${E(h1.textContent)}</b>`;
  topo.innerHTML = `<button class="dash-abre" aria-label="Menu">☰</button><div class="dash-trilha">${trilha}</div>`;
  topo.querySelector("button").onclick = () => document.body.classList.toggle("dash-menu");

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
      `<div class="dash-kpi"><span>Links</span><b>${lista.length}</b><i>no site inteiro</i></div>` +
      `<div class="dash-kpi"><span>Categorias</span><b>${mapa.length}</b><i>${pastas} pastas</i></div>` +
      `<div class="dash-kpi"><span>Com vídeo</span><b>${comVideo}</b><i>${pct}% com tutorial</i><div class="dash-barra"><div style="width:${pct}%"></div></div></div>` +
      (maior ? `<div class="dash-kpi"><span>Maior categoria</span><b>${num(maior.num)}</b><i>${E(maior.nome)}</i></div>` : "");
    const head = document.querySelector("header");
    head.after(kpis);
    const cats = document.querySelector(".categorias");
    if (cats) {
      const t = document.createElement("div");
      t.className = "dash-sec";
      t.textContent = "Categorias";
      cats.before(t);
    }
  }
})();
