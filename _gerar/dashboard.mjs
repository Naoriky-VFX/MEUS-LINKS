// Visual de dashboard: monta assets/mapa.js (menu lateral) e liga assets/dash.css + assets/dash.js em todas as paginas.
// Nao mexe em nenhum link: so acrescenta duas linhas em cada index.html. Pode rodar de novo quando criar pasta nova.
// Uso: node _gerar/dashboard.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ler = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const limpa = t => t.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();

function cartoes(html) {
  const re = /<a class="categoria[^"]*" href="([^"]+)"><h2>([\s\S]*?)<\/h2>(?:<p>[\s\S]*?<\/p>)?<div class="num">([\s\S]*?)<\/div>/g;
  const out = [];
  for (const m of html.matchAll(re)) out.push({ href: m[1], nome: limpa(m[2]), num: limpa(m[3]) });
  return out;
}

const grupos = cartoes(ler("index.html")).map(g => {
  const pasta = path.posix.dirname(g.href);
  let itens = [];
  if (fs.existsSync(path.join(RAIZ, g.href))) {
    itens = cartoes(ler(g.href)).map(i => ({ nome: i.nome, href: path.posix.join(pasta, i.href), num: i.num }));
  }
  return { nome: g.nome, href: g.href, num: g.num, itens };
});
fs.mkdirSync(path.join(RAIZ, "assets"), { recursive: true });
const home = ler("index.html"), ini = home.indexOf("const LISTA = ") + 14;
const total = ini > 13 ? JSON.parse(home.slice(ini, home.indexOf("];", ini) + 1)).length : 0;   // tudo o que a busca acha
fs.writeFileSync(path.join(RAIZ, "assets/mapa.js"),
  "window.MAPA = " + JSON.stringify(grupos, null, 1) + ";\nwindow.MAPA_TOTAL = " + total + ";\n", "utf8");

// liga o visual em cada pagina (uma vez so)
function paginas(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    if (e.name.startsWith(".") || e.name === "_gerar" || e.name === "assets" || e.name === "img") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? paginas(p) : e.name === "index.html" ? [p] : [];
  });
}
let ligadas = 0;
for (const arq of paginas(RAIZ)) {
  let html = fs.readFileSync(arq, "utf8");
  if (html.includes("assets/dash.css")) continue;
  const rel = path.relative(path.dirname(arq), RAIZ).split(path.sep).join("/");
  const raiz = rel ? rel + "/" : "";
  html = html.replace("</head>", `<link rel="stylesheet" href="${raiz}assets/dash.css">\n</head>`);
  html = html.replace(/<\/body>(?![\s\S]*<\/body>)/,
    `<script src="${raiz}assets/mapa.js"></script>\n<script src="${raiz}assets/dash.js" data-raiz="${raiz}"></script>\n</body>`);
  fs.writeFileSync(arq, html, "utf8");
  ligadas++;
}
console.log(`menu: ${grupos.length} grupos, ${grupos.reduce((s, g) => s + g.itens.length, 0)} pastas; paginas ligadas agora: ${ligadas}`);
