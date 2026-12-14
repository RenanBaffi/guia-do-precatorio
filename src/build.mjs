// Gera o Guia do Precatório (site estático) em /dist. Uso: node src/build.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { marked } from "marked";
import { ogPng, ART_BY_CAT } from "./og.mjs";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const C = JSON.parse(fs.readFileSync(path.join(ROOT, "config.json"), "utf8"));
const OUT = path.join(ROOT, "dist");
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const url = (p) => C.siteUrl.replace(/\/$/, "") + (p === "/" ? "/" : p);
const V = (() => { const h = crypto.createHash("md5"); for (const f of ["styles.css", "app.js", "calculadora.js", "lp.js"]) h.update(fs.readFileSync(path.join(ROOT, "assets", f))); return h.digest("hex").slice(0, 8); })();
const fmtDate = (d) => new Date(d + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
const PARTNER = `${C.parceiro} (CNPJ ${C.parceiroCnpj})`;

const LOGO = `<svg class="mark" viewBox="0 0 64 64" width="42" height="42" aria-hidden="true"><rect width="64" height="64" rx="16" fill="#0b4f4a"/><path d="M45.5 19.5 A17 17 0 1 0 49 37" fill="none" stroke="#fbf8f3" stroke-width="6" stroke-linecap="round"/><path d="M29 33.5 l6 6 l17-19" fill="none" stroke="#ff7a45" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const WORD = `<span class="word"><small>Guia do</small><b>Precatório</b></span>`;
const WA_SVG = `<svg viewBox="0 0 32 32" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.2.6 4.4 1.7 6.3L3 29l7.3-1.9c1.8 1 3.8 1.5 5.8 1.5 7 0 12.7-5.7 12.7-12.6S23 3 16 3Zm0 23.2c-1.9 0-3.7-.5-5.3-1.4l-.4-.2-4.3 1.1 1.2-4.2-.3-.4a10.4 10.4 0 0 1-1.6-5.5C5.3 9.8 10.1 5 16 5s10.6 4.8 10.6 10.6S21.9 26.2 16 26.2Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.7c-.3-.6.3-.5 1-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.5 1.1 2.9 1.2 3.1 2.1 3.2 5.1 4.5c1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.2-.3Z"/></svg>`;
const WA = (place) => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo Guia do Precatório e quero tirar uma dúvida sobre o meu precatório.")}" data-place="${place}`;
const NAV = [["/quando-meu-precatorio-vai-ser-pago", "Simulador"], ["/calculadora-de-precatorio", "Calculadora"], ["/precatorio-federal", "Federal"], ["/precatorio-estadual", "Estadual"], ["/artigos", "Artigos"], ["/sobre", "Sobre"]];

// ---------- Posts ----------
const CATS = { basico: "Primeiros passos", federal: "Federal", estadual: "Estadual e municipal", prazos: "Prazos e regras", seguranca: "Segurança", venda: "Antecipar ou esperar" };
function parsePost(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = {};
  m[1].split("\n").forEach((l) => { const i = l.indexOf(":"); if (i > 0) meta[l.slice(0, i).trim()] = l.slice(i + 1).trim().replace(/^"|"$/g, ""); });
  return { ...meta, slug: path.basename(file, ".md"), md: m[2] };
}
const posts = fs.readdirSync(path.join(ROOT, "posts")).filter((f) => f.endsWith(".md"))
  .map((f) => parsePost(path.join(ROOT, "posts", f))).sort((a, b) => (+a.order || 99) - (+b.order || 99));
const postBy = Object.fromEntries(posts.map((p) => [p.slug, p]));
const card = (po) => `<a class="pcard" data-cat="${esc(po.cat)}" href="/${po.slug}"><span class="tag">${esc(CATS[po.cat] || po.cat)}</span><h3>${esc(po.title)}</h3><p>${esc(po.description)}</p><span class="more">Ler o guia →</span></a>`;

// ---------- Componentes ----------
const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
let seq = 0;
function simulator({ h = "h2", title = "Quando o seu precatório vai ser pago?" } = {}) {
  const n = ++seq;
  const years = []; for (let y = 2026; y >= 2012; y--) years.push(y);
  return `<div class="sim" id="simulador${n > 1 ? "-" + n : ""}">
  <div class="simhead"><span class="pill">Simulador gratuito</span><${h}>${esc(title)}</${h}><p>Responda 3 perguntas e veja a previsão pelas regras da Constituição (EC 136/2025).</p></div>
  <form class="simf" novalidate>
    <fieldset class="field"><legend>1. Quem deve pagar?</legend>
      <div class="chips">
        <label><input type="radio" name="ente" value="federal"><span>União / INSS</span></label>
        <label><input type="radio" name="ente" value="estadual"><span>Estado</span></label>
        <label><input type="radio" name="ente" value="df"><span>Distrito Federal</span></label>
        <label><input type="radio" name="ente" value="municipal"><span>Município</span></label>
      </div></fieldset>
    <div class="field ufrow" hidden><label for="uf${n}">Qual estado?</label><select id="uf${n}" name="uf"><option value="">Selecione</option>${UFS.filter((u) => u !== "DF").map((u) => `<option>${u}</option>`).join("")}</select></div>
    <div class="row2">
      <div class="field"><label for="ano${n}">2. Ano de expedição</label><select id="ano${n}" name="ano"><option value="">Selecione</option>${years.map((y) => `<option>${y}</option>`).join("")}<option value="nao_sei">Não sei</option></select></div>
      <div class="field"><label for="mes${n}">Mês</label><select id="mes${n}" name="mes"><option value="">Não sei</option>${["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"].map((m, i) => `<option value="${i + 1}">${m}</option>`).join("")}</select></div>
    </div>
    <fieldset class="field"><legend>3. Valor aproximado</legend>
      <select name="faixa" aria-label="Valor aproximado"><option value="">Selecione</option><option value="ate50">Até R$ 50 mil</option><option value="50a150">R$ 50 mil a 150 mil</option><option value="150a500">R$ 150 mil a 500 mil</option><option value="500a1m">R$ 500 mil a 1 milhão</option><option value="acima1m">Acima de R$ 1 milhão</option><option value="nao_sei">Não sei</option></select></fieldset>
    <div class="ferr" role="alert"></div>
    <button class="btn btn-main" type="submit">Ver previsão de pagamento</button>
  </form>
  <div class="simres" hidden aria-live="polite"></div>
  ${leadForm()}
</div>`;
}
function leadForm() {
  return `<div class="leadform" hidden>
  <div class="lfh"><h3>Quer a análise do seu caso, de graça?</h3>
  <p class="sub">Um especialista confere a previsão real do seu precatório e mostra se dá para receber antes, à vista.</p></div>
  <form class="f1" novalidate>
    <div class="field"><label>Seu nome<input name="nome" autocomplete="name" placeholder="Nome completo"></label></div>
    <div class="field"><label>WhatsApp<input name="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(11) 99999-9999"></label></div>
    <div class="hp" aria-hidden="true"><label>Não preencha<input name="website" tabindex="-1" autocomplete="off"></label></div>
    <label class="consent"><input type="checkbox" name="consent"> <span>Aceito ser contatado pela <b>BSB Precatórios</b>, empresa parceira do Guia que faz as análises, e li a <a href="/politica-de-privacidade" target="_blank">política de privacidade</a>.</span></label>
    <div class="ferr" role="alert"></div>
    <button class="btn btn-main" type="submit">Quero a análise gratuita</button>
  </form>
  <form class="f2" novalidate hidden>
    <p class="okline">✓ Pronto! Só mais um detalhe para agilizar:</p>
    <div class="field"><label>Você é<select name="papel"><option value="titular">O titular</option><option value="herdeiro">Herdeiro</option><option value="advogado">Advogado(a)</option><option value="outro">Outro</option></select></label></div>
    <div class="field"><label>Número do processo <span class="muted">(opcional)</span><input name="processo" inputmode="numeric" placeholder="0000000-00.0000.0.00.0000"></label></div>
    <div class="ferr" role="alert"></div>
    <button class="btn btn-main" type="submit">Enviar</button>
  </form>
  <div class="done" hidden><div class="ok">✓</div><h3>Recebemos!</h3><p>A equipe da BSB Precatórios vai falar com você pelo WhatsApp. Quer adiantar?</p>
    <a class="btn btn-wa" href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">Chamar no WhatsApp</a></div>
  <p class="secure">🔒 Ninguém vai pedir dinheiro para "liberar" seu precatório. Isso é golpe.</p>
</div>`;
}
// Chamada para a calculadora: escreva [[CALCULADORA]] numa linha sozinha do post para inserir
const calcCta = () => `<aside class="ctabox calccta"><div><b>Quanto vale o seu precatório à vista?</b><span>Calcule a faixa de valor para venda antecipada em 1 minuto.</span></div><a class="btn btn-main" href="/calculadora-de-precatorio">Calcular agora</a></aside>`;
const ctaBox = () => `<aside class="ctabox"><div><b>Quer saber quando o seu sai?</b><span>Faça a simulação gratuita em 1 minuto.</span></div><a class="btn btn-main" href="/#simulador">Simular agora</a></aside>`;
const faq = (items) => `<div class="faq">${items.map(([q, a]) => `<details><summary>${esc(q)}</summary><div>${a}</div></details>`).join("")}</div>`;
const faqLd = (items) => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) });

// ---------- Layout ----------
function layout({ pathName, title, description, body, ld = [], ogType = "website", ogImage = "/og.png", ogAlt = "", scripts = [], lp = false }) {
  const nav = NAV.map(([u, t]) => `<a href="${u}"${u === pathName ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  const org = { "@context": "https://schema.org", "@type": "WebSite", name: C.siteName, url: url("/") };
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${C.indexable && !lp ? "" : '<meta name="robots" content="noindex,nofollow">\n'}<link rel="canonical" href="${url(pathName)}">
<meta property="og:type" content="${ogType}"><meta property="og:site_name" content="${esc(C.siteName)}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url(pathName)}"><meta property="og:image" content="${url(ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(ogAlt || title)}"><meta property="og:locale" content="pt_BR"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b4f4a">
<link rel="icon" href="/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css?v=${V}">
<script type="application/ld+json">${JSON.stringify([org, ...ld])}</script>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="logo" href="/">${LOGO}${WORD}</a>
  ${lp ? `<nav class="nav lpnav"><a class="navwa" href="${WA("lp-topo")}" target="_blank" rel="noopener">${WA_SVG} WhatsApp</a></nav>` : `<button class="menuBtn" aria-expanded="false" aria-controls="menu" aria-label="Abrir menu"><i></i><i></i><i></i></button>
  <nav class="nav" id="menu">${nav}<a class="navwa" href="${WA("topo")}" target="_blank" rel="noopener">${WA_SVG} WhatsApp</a></nav>`}
</div></header>
<main>
${body}
</main>
<footer class="foot"><div class="wrap">
  <div class="cols">
    <div><a class="logo light" href="/">${LOGO}${WORD}</a>
    <p>Informação clara sobre precatórios federais, estaduais e municipais em todo o Brasil.</p></div>
    <div><h4>Guias</h4><a href="/o-que-e-precatorio">O que é precatório</a><a href="/quando-meu-precatorio-vai-ser-pago">Quando vou receber</a><a href="/precatorio-federal">Precatório federal</a><a href="/precatorio-estadual">Precatório estadual</a><a href="/rpv-ou-precatorio">RPV ou precatório</a></div>
    <div><h4>Mais</h4><a href="/calculadora-de-precatorio">Calculadora de precatório</a><a href="/golpe-do-precatorio">Como evitar golpes</a><a href="/vender-precatorio">Vender precatório</a><a href="/artigos">Todos os artigos</a><a href="${WA("rodape")}" target="_blank" rel="noopener">WhatsApp (61) 98276-8416</a><a href="/sobre">Sobre e transparência</a><a href="/politica-de-privacidade">Privacidade</a>${C.ga4Id ? `<a href="#" class="ckprefs">Preferências de cookies</a>` : ""}</div>
  </div>
  <p class="disc"><b>Transparência:</b> o Guia do Precatório é um site informativo independente. Não é órgão público, tribunal nem escritório de advocacia, e o conteúdo não substitui a orientação de um advogado. Os pedidos de análise feitos aqui são atendidos pela empresa parceira ${esc(PARTNER)}, que compra precatórios. Você não é obrigado a vender nada.</p>
  <p class="legal">© ${new Date().getFullYear()} ${esc(C.siteName)}</p>
</div></footer>
<div class="mbar"><a class="mcta" href="${lp ? "#proposta" : "/#simulador"}">${lp ? "Receber minha proposta" : "Simular meu precatório"}</a><a class="mwa" href="${WA("barra-celular")}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${WA_SVG}</a></div>
<a class="fabwa" href="${WA("flutuante")}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${WA_SVG}<span>Fale conosco</span></a>
${C.ga4Id ? `<div class="ckbar" hidden role="dialog" aria-label="Cookies"><p>Usamos cookies do Google Analytics para entender quais páginas ajudam mais. Nada é enviado sem o seu aceite. <a href="/politica-de-privacidade#cookies">Saiba mais</a></p><div><button type="button" class="ckno">Recusar</button><button type="button" class="ckok">Aceitar</button></div></div>` : ""}
<script>window.GUIA=${JSON.stringify({ endpoint: C.leadEndpoint, whatsapp: C.whatsapp, ga4: C.ga4Id || "", ads: C.googleAdsId || "", adsLead: C.googleAdsLeadLabel || "", adsWa: C.googleAdsWhatsappLabel || "" })}</script>
<script src="/app.js?v=${V}" defer></script>${scripts.map((f) => `\n<script src="/${f}?v=${V}" defer></script>`).join("")}
</body>
</html>`;
}

const sitemap = [];
const LASTMOD = {};
function write(p, html, { noSitemap = false } = {}) {
  const file = p === "/" ? "index.html" : p.slice(1) + ".html";
  fs.writeFileSync(path.join(OUT, file), html);
  if (!noSitemap) sitemap.push(p);
}

// ---------- Home ----------
const HOME_FAQ = [
  ["O que é um precatório?", "É a ordem de pagamento que a Justiça emite quando o governo (União, estado, DF ou município) perde um processo e precisa pagar um valor acima do limite da RPV. Veja o <a href=\"/o-que-e-precatorio\">guia completo</a>."],
  ["Como sei quando vou receber?", "Depende de quem deve e da data em que o precatório foi apresentado ao tribunal. Pela regra atual, o que é apresentado até 1º de fevereiro entra no orçamento do ano seguinte. Use o simulador acima."],
  ["Preciso pagar alguma taxa para liberar meu precatório?", "Não. O tribunal nunca cobra para liberar pagamento. Pedido de depósito, \"taxa de liberação\" ou \"custas\" por WhatsApp é golpe. <a href=\"/golpe-do-precatorio\">Saiba se proteger</a>."],
  ["Dá para receber antes?", "Sim, vendendo o precatório (cessão de crédito) a uma empresa, que paga à vista com desconto. Vale a pena em alguns casos e em outros não. <a href=\"/vender-precatorio\">Entenda as contas</a>."],
];
write("/", layout({
  pathName: "/", title: "Guia do Precatório: quando o seu precatório vai ser pago?",
  description: "Simulador gratuito e guias simples sobre precatórios federais, estaduais e municipais: prazos, regras da EC 136/2025, RPV, golpes e venda.",
  ld: [faqLd(HOME_FAQ)],
  body: `<section class="hero"><div class="wrap herogrid">
  <div class="herotext">
    <p class="kicker">Federal · estadual · municipal · todo o Brasil</p>
    <h1>Descubra quando o seu precatório vai ser pago</h1>
    <p class="lead">Regras explicadas sem juridiquês, atualizadas com a EC 136/2025. Simule a previsão de pagamento em 1 minuto, de graça.</p>
    <ul class="ticks"><li>Prazos de 2027 e 2028</li><li>União, INSS, estados e municípios</li><li>Sem cadastro para simular</li></ul>
  </div>
  ${simulator({ title: "Simule a previsão de pagamento" })}
</div></section>
<section class="wrap block">
  <h2 class="sec">Comece por aqui</h2>
  <div class="grid3">${["o-que-e-precatorio", "quando-meu-precatorio-vai-ser-pago", "precatorio-federal", "precatorio-estadual", "golpe-do-precatorio", "vender-precatorio"].filter((s) => postBy[s]).map((s) => card(postBy[s])).join("")}</div>
</section>
<section class="steps"><div class="wrap">
  <h2 class="sec">O caminho do precatório até o seu bolso</h2>
  <ol class="timeline">
    <li><b>Processo ganho</b><span>A sentença contra o governo transita em julgado e o valor é calculado.</span></li>
    <li><b>Expedição</b><span>O juiz expede o precatório e o tribunal o registra.</span></li>
    <li><b>Data de corte</b><span>Apresentado até 1º de fevereiro, entra no orçamento do ano seguinte.</span></li>
    <li><b>Pagamento</b><span>Deve ser pago até 31 de dezembro desse ano, ou pela fila do regime especial.</span></li>
  </ol>
</div></section>
<section class="wrap block narrow">
  <h2 class="sec">Perguntas frequentes</h2>
  ${faq(HOME_FAQ)}
</section>`,
}));

// ---------- Simulador (página própria) e artigos ----------
function articlePage(po) {
  // imagem de compartilhamento do post (WhatsApp, Facebook, Google), gerada automaticamente
  const ogFile = `/og/${po.slug}.png`;
  fs.mkdirSync(path.join(OUT, "og"), { recursive: true });
  fs.writeFileSync(path.join(OUT, ogFile), ogPng({ title: po.title, tag: CATS[po.cat] || "", art: po.art || ART_BY_CAT[po.cat] }));
  const html = marked.parse(po.md).replace("<p>[[SIMULADOR]]</p>", simulator({ h: "h2" })).replace(/<p>\[\[CTA\]\]<\/p>/g, ctaBox()).replace(/<p>\[\[CALCULADORA\]\]<\/p>/g, calcCta());
  const faqItems = [];
  const fm = po.md.split(/^## Perguntas frequentes\s*$/m)[1];
  if (fm) fm.split(/^## /m)[0].split(/^### /m).slice(1).forEach((blk) => { const i = blk.indexOf("\n"); const q = blk.slice(0, i).trim(); const a = marked.parse(blk.slice(i + 1).trim()); if (q && a) faqItems.push([q, a]); });
  const rel = (po.related || "").split(",").map((s) => s.trim()).filter((s) => postBy[s]).slice(0, 3);
  const ld = [{ "@context": "https://schema.org", "@type": "Article", headline: po.title, description: po.description, datePublished: po.date, dateModified: po.updated || po.date, author: { "@type": "Organization", name: C.autor }, publisher: { "@type": "Organization", name: C.siteName }, mainEntityOfPage: url("/" + po.slug), image: { "@type": "ImageObject", url: url(ogFile), width: 1200, height: 630 }, inLanguage: "pt-BR", keywords: po.keyword || undefined },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Início", item: url("/") }, { "@type": "ListItem", position: 2, name: "Artigos", item: url("/artigos") }, { "@type": "ListItem", position: 3, name: po.title }] }];
  if (faqItems.length) ld.push(faqLd(faqItems));
  write("/" + po.slug, layout({
    pathName: "/" + po.slug, title: po.seo || `${po.title} | Guia do Precatório`, description: po.description, ogType: "article", ld, ogImage: ogFile, ogAlt: po.title,
    body: `<article class="wrap art">
  <nav class="crumbs"><a href="/">Início</a> › <a href="/artigos">Artigos</a> › <span>${esc(CATS[po.cat] || po.cat)}</span></nav>
  <header><span class="tag">${esc(CATS[po.cat] || po.cat)}</span><h1>${esc(po.title)}</h1><p class="lead">${esc(po.description)}</p>
  <p class="byline">${esc(C.autor)} · atualizado em ${fmtDate(po.updated || po.date)}</p></header>
  <div class="prose">${html}</div>
  <p class="note">Conteúdo informativo, baseado na Constituição (art. 100 e ADCT) e em dados oficiais dos tribunais e do governo. Não substitui a orientação de um advogado sobre o seu caso.</p>
</article>
${rel.length ? `<section class="wrap block"><h2 class="sec">Continue lendo</h2><div class="grid3">${rel.map((s) => card(postBy[s])).join("")}</div></section>` : ""}`,
  }));
}
posts.forEach((po) => { LASTMOD["/" + po.slug] = po.updated || po.date; });
posts.forEach(articlePage);


// ---------- Calculadora de valor (venda antecipada) ----------
const CALC_FAQ = [
  ["O valor da calculadora é uma proposta?", "Não. É uma estimativa de faixa, feita com descontos médios de mercado para o tipo de precatório que você informou. A proposta de verdade só sai depois da análise do processo: valor atualizado, fase, honorários, impostos e situação do ente devedor."],
  ["Por que o comprador paga menos do que o valor do precatório?", "Porque ele paga hoje e só recebe quando o governo pagar, o que pode levar anos. O desconto (deságio) cobre esse tempo de espera e o risco de atraso. Por isso precatórios federais, que costumam ser pagos em dia, têm deságio menor que os de estados e municípios em atraso."],
  ["O que muda entre precatório alimentar e comum?", "O alimentar vem de salários, aposentadorias, pensões e indenizações por morte ou invalidez, e tem preferência na fila de pagamento. Como tende a ser pago antes, o deságio costuma ser um pouco menor."],
  ["Como funciona a venda na prática?", "A venda é feita por cessão de crédito, assinada em escritura pública no cartório de notas. Em seguida, a cessão é comunicada ao tribunal para que o pagamento futuro vá para o comprador. Na compra feita por empresa séria, o valor combinado é pago ao vendedor no ato da assinatura."],
  ["Sou obrigado a vender depois de usar a calculadora?", "Não. Usar a calculadora ou receber uma proposta não cria nenhum compromisso. Você pode comparar com a previsão de pagamento do governo e decidir com calma. Desconfie de quem pede qualquer pagamento antecipado: isso é <a href=\"/golpe-do-precatorio\">golpe</a>."],
];
{
  const UFOPTS = UFS.map((u) => `<option>${u}</option>`).join("");
  const anos = []; for (let y = new Date().getFullYear(); y > new Date().getFullYear() - 15; y--) anos.push(y);
  write("/calculadora-de-precatorio", layout({
    pathName: "/calculadora-de-precatorio",
    title: "Calculadora de Precatório: quanto vale o seu precatório à vista",
    description: "Calcule o valor do seu precatório para venda antecipada: informe valor, ente devedor e ano e veja a faixa que pode receber à vista. Grátis.",
    scripts: ["calculadora.js"],
    ld: [faqLd(CALC_FAQ), { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Início", item: url("/") }, { "@type": "ListItem", position: 2, name: "Calculadora de precatório" }] }],
    body: `<section class="hero calchero"><div class="wrap herogrid">
  <div class="herotext">
    <p class="kicker">Venda antecipada · cessão de crédito</p>
    <h1>Calculadora de precatório: quanto vale o seu à vista?</h1>
    <p class="lead">Informe o valor, quem deve pagar e o ano do seu precatório. A calculadora estima uma <b>faixa de valor</b> que você pode receber hoje, vendendo o precatório em vez de esperar o governo.</p>
    <ul class="ticks"><li>Grátis e sem compromisso</li><li>União, DF, estados e municípios</li><li>Resultado em 1 minuto</li></ul>
  </div>
  <div class="sim calc" id="calc">
    <div class="simhead"><span class="pill">Calculadora gratuita</span><h2>Quanto vale o seu precatório</h2></div>
    <form class="cf1" novalidate>
      <div class="field"><label for="cvalor">1. Valor atualizado do precatório</label><input id="cvalor" name="valor" inputmode="numeric" autocomplete="off" placeholder="R$ 0,00"><small class="hint">Está no ofício requisitório ou na consulta do processo.</small></div>
      <div class="field"><label for="cente">2. Quem deve pagar (ente devedor)</label><select id="cente" name="ente"><option value="">Selecione</option><option value="uniao">União (federal, INSS)</option><option value="df">Distrito Federal</option><option value="goias">Estado de Goiás</option><option value="outro_estado">Outro estado</option><option value="municipio">Município</option></select></div>
      <fieldset class="field"><legend>3. Natureza</legend><div class="chips">
        <label><input type="radio" name="natureza" value="alimentar"><span>Alimentar</span></label>
        <label><input type="radio" name="natureza" value="comum"><span>Comum</span></label></div>
        <small class="hint">Alimentar: salário, aposentadoria, pensão. Comum: os demais.</small></fieldset>
      <div class="field"><label for="cano">4. Ano de inscrição (expedição)</label><select id="cano" name="ano"><option value="">Selecione</option>${anos.map((y) => `<option>${y}</option>`).join("")}</select></div>
      <div class="ferr" role="alert"></div>
      <button class="btn btn-main" type="submit">Calcular</button>
    </form>
    <form class="cf2" novalidate hidden>
      <p class="okline">Falta pouco! Para onde enviamos o resultado?</p>
      <div class="field"><label for="cnome">Seu nome</label><input id="cnome" name="nome" autocomplete="name" placeholder="Nome completo"></div>
      <div class="field"><label for="cwa">WhatsApp</label><input id="cwa" name="whatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000"></div>
      <div class="field"><label for="cuf">Estado onde fica o processo</label><select id="cuf" name="estado"><option value="">Selecione</option>${UFOPTS}</select></div>
      <div class="hp" aria-hidden="true"><label>Não preencha<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="consent"><input type="checkbox" name="consent"> <span>Autorizo o contato e o compartilhamento dos meus dados com empresas parceiras compradoras de precatórios para receber uma proposta. <a href="/politica-de-privacidade" target="_blank">Política de privacidade</a>.</span></label>
      <div class="ferr" role="alert"></div>
      <button class="btn btn-main" type="submit">Ver o resultado</button>
      <button type="button" class="linkbtn back">← Voltar</button>
    </form>
    <div class="cres" hidden tabindex="-1" aria-live="polite">
      <p class="pill">Resultado</p>
      <p class="faixa"></p>
      <p class="det"></p>
      <p class="aviso">Estimativa sem valor de proposta. O valor final depende da análise do processo.</p>
      <a class="btn btn-wa" href="#" target="_blank" rel="noopener">${WA_SVG} Receber proposta pelo WhatsApp</a>
      <p class="trust">🔒 Na venda, você assina uma <b>escritura de cessão no cartório</b> e recebe o pagamento <b>no ato da assinatura</b>. Ninguém cobra nada antes.</p>
      <button type="button" class="btn btn-ghost again">Fazer novo cálculo</button>
    </div>
  </div>
</div></section>
<section class="wrap block narrow prose calcinfo">
  <h2>Como o valor é calculado</h2>
  <p>Quem compra um precatório paga à vista e só recebe quando o governo pagar. Por isso o preço tem um desconto, chamado <b>deságio</b>. A calculadora aplica uma faixa de deságio de acordo com três fatores:</p>
  <ul>
    <li><b>Quem deve pagar.</b> A União costuma pagar em dia, então o desconto é menor. Estados e municípios em atraso, ou no regime especial, têm desconto maior.</li>
    <li><b>Natureza.</b> O precatório alimentar tem preferência na fila e tende a ser pago antes.</li>
    <li><b>Antiguidade.</b> Quanto mais antigo, mais perto do pagamento e menor o desconto.</li>
  </ul>
  <p>O resultado é <b>valor × (1 − deságio)</b>, mostrado como uma faixa entre o cenário mais conservador e o mais favorável. Ele não é uma proposta: o valor final depende da análise do processo.</p>
  <p>Antes de decidir, compare com a previsão de pagamento do governo no <a href="/quando-meu-precatorio-vai-ser-pago">simulador de prazo</a> e leia <a href="/vender-precatorio">quando vale a pena vender o precatório</a>.</p>
  <h2>Perguntas frequentes</h2>
  ${faq(CALC_FAQ)}
  <h2>Leia também</h2>
</section>
<section class="wrap block"><div class="grid3">${["vender-precatorio", "golpe-do-precatorio", "correcao-do-precatorio"].filter((s) => postBy[s]).map((s) => card(postBy[s])).join("")}</div></section>`,
  }));
}


// ---------- Landing page dos anúncios (Google Ads): /proposta-precatorio ----------
// Página enxuta, sem menu, fora do sitemap e com noindex (só recebe tráfego pago).
const LP_FAQ = [
  ["Preciso pagar alguma coisa?", "Não. A análise é gratuita e você não paga nada em nenhuma etapa. Quem pede depósito, taxa ou custas para liberar ou vender precatório está aplicando um <a href=\"/golpe-do-precatorio\">golpe</a>."],
  ["Quais precatórios são analisados?", "Precatórios federais (União, INSS) e precatórios contra o Distrito Federal e o Estado de Goiás, processados no TJDFT, no TJGO, no TRF1 ou nos TRTs da 10ª e 18ª Regiões."],
  ["Como recebo o dinheiro?", "A venda é feita por escritura pública de cessão, assinada em cartório. O valor combinado e a data de pagamento ficam escritos na escritura."],
  ["Sou obrigado a vender depois da análise?", "Não. Você recebe a proposta e decide com calma. Pode comparar com a previsão de pagamento do governo e com acordos diretos do tribunal."],
];
{
  write("/proposta-precatorio", layout({
    lp: true, pathName: "/proposta-precatorio",
    title: "Venda seu precatório do DF ou de Goiás e receba à vista | Guia do Precatório",
    description: "Análise gratuita e proposta por escrito para precatórios federais, do Distrito Federal e do Estado de Goiás. Pagamento à vista na escritura.",
    scripts: ["lp.js"],
    ld: [faqLd(LP_FAQ)],
    body: `<section class="hero lphero"><div class="wrap herogrid">
  <div class="herotext">
    <p class="kicker">Precatório federal · Distrito Federal · Goiás</p>
    <h1>Receba seu precatório à vista, sem esperar a fila</h1>
    <p class="lead">Análise gratuita do seu precatório e proposta por escrito, com o valor à vista e a data de pagamento. Você só decide depois de ver o número.</p>
    <ul class="ticks lpticks"><li>Análise grátis e sem compromisso</li><li>Pagamento à vista, na escritura em cartório</li><li>Você não paga nada em nenhuma etapa</li><li>União, INSS, GDF e Estado de Goiás</li></ul>
  </div>
  <div class="sim lpform" id="proposta">
    <div class="simhead"><span class="pill">Análise gratuita</span><h2>Quanto vale o seu precatório hoje?</h2><p>Preencha em 30 segundos. Um especialista chama você no WhatsApp.</p></div>
    <form class="lf1" novalidate>
      <div class="field"><label for="lnome">Seu nome</label><input id="lnome" name="nome" autocomplete="name" placeholder="Nome completo"></div>
      <div class="field"><label for="lwa">WhatsApp</label><input id="lwa" name="telefone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(61) 99999-9999"></div>
      <div class="field"><label for="lente">Quem deve pagar o precatório?</label><select id="lente" name="ente"><option value="">Selecione</option><option value="uniao">União ou INSS (federal)</option><option value="df">Distrito Federal (GDF)</option><option value="goias">Estado de Goiás</option><option value="municipio">Município</option><option value="nao_sei">Não sei</option></select></div>
      <div class="field"><label for="lfaixa">Valor aproximado</label><select id="lfaixa" name="faixa"><option value="">Selecione</option><option value="ate50">Até R$ 50 mil</option><option value="50a150">R$ 50 mil a 150 mil</option><option value="150a500">R$ 150 mil a 500 mil</option><option value="500a1m">R$ 500 mil a 1 milhão</option><option value="acima1m">Acima de R$ 1 milhão</option><option value="nao_sei">Não sei</option></select></div>
      <div class="hp" aria-hidden="true"><label>Não preencha<input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="consent"><input type="checkbox" name="consent"> <span>Aceito ser contatado pela <b>${esc(C.parceiro)}</b>, empresa parceira do Guia que faz as análises, e li a <a href="/politica-de-privacidade" target="_blank">política de privacidade</a>.</span></label>
      <div class="ferr" role="alert"></div>
      <button class="btn btn-main" type="submit">Quero minha proposta grátis</button>
    </form>
    <div class="done" hidden tabindex="-1"><div class="ok">✓</div><h3>Recebemos!</h3><p>Um especialista vai chamar você no WhatsApp. Se preferir, adiante a conversa agora:</p>
      <a class="btn btn-wa" href="https://wa.me/${C.whatsapp}" target="_blank" rel="noopener">${WA_SVG} Falar agora no WhatsApp</a></div>
    <p class="secure">🔒 Ninguém vai pedir dinheiro para "liberar" seu precatório. Isso é golpe.</p>
  </div>
</div></section>
<section class="steps"><div class="wrap">
  <h2 class="sec">Como funciona</h2>
  <ol class="timeline">
    <li><b>Análise gratuita</b><span>Conferimos o processo, o valor atualizado e a posição na fila.</span></li>
    <li><b>Proposta por escrito</b><span>Você recebe o valor à vista e a data de pagamento, sem compromisso.</span></li>
    <li><b>Escritura no cartório</b><span>A venda é formalizada por escritura pública de cessão.</span></li>
    <li><b>Dinheiro na conta</b><span>O pagamento cai na sua conta, na data escrita na escritura.</span></li>
  </ol>
</div></section>
<section class="wrap block narrow prose">
  <h2>Vale a pena vender o seu precatório?</h2>
  <p>Depende de quanto tempo falta para o governo pagar e de quanto o dinheiro vale para você hoje. Precatórios contra o <b>Distrito Federal</b> e o <b>Estado de Goiás</b> estão no regime especial: não têm data fixa e são pagos por uma fila cronológica. Precatórios federais seguem o orçamento do ano seguinte. Na análise, mostramos a previsão do seu e a proposta lado a lado, para você comparar.</p>
  <p>Quer entender antes? Leia <a href="/vender-precatorio-df">vender precatório no DF</a>, <a href="/vender-precatorio-goias">vender precatório em Goiás</a> ou <a href="/antecipar-precatorio-federal">antecipar precatório federal</a>.</p>
  <h2>Perguntas frequentes</h2>
  ${faq(LP_FAQ)}
  <p><a class="btn btn-main" href="#proposta">Quero minha proposta grátis</a></p>
</section>`,
  }), { noSitemap: true });
}

// ---------- Lista de artigos ----------
const usedCats = Object.keys(CATS).filter((c) => posts.some((p) => p.cat === c));
write("/artigos", layout({
  pathName: "/artigos", title: "Artigos sobre precatórios | Guia do Precatório",
  description: "Todos os guias do Guia do Precatório: o que é, prazos, precatório federal, estadual e municipal, RPV, golpes e venda.",
  body: `<section class="wrap block"><h1 class="pageh">Artigos e guias</h1>
  <div class="cats" role="toolbar" aria-label="Filtrar por tema"><button class="on" data-cat="">Todos <small>${posts.length}</small></button>${usedCats.map((c) => `<button data-cat="${c}">${CATS[c]} <small>${posts.filter((p) => p.cat === c).length}</small></button>`).join("")}</div>
  <div class="grid3" id="posts">${posts.map(card).join("")}</div></section>`,
}));

// ---------- Sobre ----------
write("/sobre", layout({
  pathName: "/sobre", title: "Sobre o Guia do Precatório e transparência",
  description: "Quem faz o Guia do Precatório, de onde vêm as informações e como funcionam os pedidos de análise feitos no site.",
  body: `<article class="wrap art"><header><h1>Sobre o Guia do Precatório</h1><p class="lead">Explicamos precatórios de um jeito que qualquer pessoa entenda.</p></header>
  <div class="prose">
  <p>Quem tem um precatório costuma esperar anos e receber pouca informação. As regras mudam com frequência (a mais recente, a Emenda Constitucional 136/2025, alterou a data de corte e a correção dos valores) e o texto da lei não é fácil de ler. O Guia nasceu para traduzir isso.</p>
  <h2>De onde vêm as informações</h2>
  <p>Os artigos se baseiam no artigo 100 da Constituição, no ADCT, nas emendas constitucionais, em resoluções do CNJ e em dados publicados por tribunais, pelo Conselho da Justiça Federal e pelos governos. Quando uma regra muda, atualizamos o texto e a data no topo do artigo.</p>
  <h2>Como o site se mantém</h2>
  <p>O Guia tem uma empresa parceira: a <b>${esc(PARTNER)}</b>, que compra precatórios. Quando você pede uma análise gratuita pelo site, seus dados vão para essa empresa, que entra em contato pelo WhatsApp. Essa parceria é o que mantém o Guia no ar.</p>
  <p>Pedir a análise não obriga você a nada. Você pode simplesmente entender a previsão do seu caso e continuar esperando o pagamento do governo, se for o melhor para você. No artigo sobre <a href="/vender-precatorio">vender precatório</a> mostramos, com números, quando a venda compensa e quando não compensa.</p>
  <h2>O que o Guia não é</h2>
  <p>Não somos órgão público, tribunal nem escritório de advocacia. Não consultamos processos em seu nome e não prometemos datas: a previsão do simulador segue as regras gerais e pode mudar conforme o tribunal e o ente devedor.</p>
  </div></article>`,
}));

// ---------- Política de privacidade ----------
write("/politica-de-privacidade", layout({
  pathName: "/politica-de-privacidade", title: "Política de privacidade | Guia do Precatório",
  description: "Como o Guia do Precatório trata os dados enviados pelo formulário de análise gratuita.",
  body: `<article class="wrap art"><header><h1>Política de privacidade</h1><p class="byline">Atualizada em ${fmtDate("2026-12-14")}</p></header>
  <div class="prose">
  <p><b>Simulador.</b> As respostas do simulador ficam no seu navegador. Elas só são enviadas se você preencher o formulário de análise.</p>
  <p><b>Formulário de análise.</b> Coletamos nome, WhatsApp, tipo de ente devedor, estado, ano, faixa de valor, o resultado da simulação e, se você informar, o número do processo e se você é titular, herdeiro ou advogado. Registramos também a página de origem e parâmetros de campanha (UTM).</p>
  <p><b>Calculadora de valor.</b> Para mostrar o resultado da calculadora, pedimos nome, WhatsApp e o estado do processo, além dos dados do precatório que você digitou (valor, ente devedor, natureza e ano). Se o processo for do Distrito Federal ou de Goiás, quem entra em contato é a ${esc(PARTNER)}. Se for de outro estado, os dados só são repassados a outra empresa compradora de precatórios parceira, para que ela faça uma proposta, conforme a autorização que você marcou.</p>
  <p><b>Para que usamos.</b> Para que a empresa parceira ${esc(PARTNER)} analise o seu precatório e fale com você pelo WhatsApp sobre a análise e uma eventual proposta de compra. A base legal é o seu consentimento, dado ao marcar a caixa do formulário (LGPD, art. 7º, I).</p>
  <p id="cookies"><b>Cookies e estatísticas.</b> Se você aceitar no aviso de cookies, usamos o Google Analytics para contar visitas, saber de onde elas vêm e quais páginas, simulações e cliques no WhatsApp acontecem. Os dados são estatísticos, sem nome ou telefone. Se você recusar, nada é enviado. Você pode mudar a escolha a qualquer momento em "Preferências de cookies", no rodapé.</p>
  <p><b>Com quem compartilhamos.</b> Somente com a empresa parceira acima e com os fornecedores de tecnologia que hospedam o site e o sistema de atendimento. Não vendemos seus dados.</p>
  <p><b>Por quanto tempo.</b> Enquanto durar o atendimento e pelo prazo exigido por lei. Depois, os dados são apagados ou anonimizados.</p>
  <p><b>Seus direitos.</b> Você pode pedir acesso, correção ou exclusão dos seus dados, ou retirar o consentimento, a qualquer momento, pelo WhatsApp <a href="https://wa.me/${C.whatsapp}">+55 61 98276-8416</a>.</p>
  <p><b>Documentos.</b> Não pedimos documentos pelo site. Nunca envie senhas ou códigos recebidos por SMS a ninguém.</p>
  </div></article>`,
}));

// ---------- 404, sitemap, robots, assets ----------
fs.writeFileSync(path.join(OUT, "404.html"), layout({ pathName: "/404", title: "Página não encontrada | Guia do Precatório", description: "Página não encontrada.",
  body: `<section class="wrap block narrow"><h1 class="pageh">Página não encontrada</h1><p>Que tal <a href="/#simulador">simular seu precatório</a> ou ver <a href="/artigos">todos os artigos</a>?</p></section>` }));
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((p) => `<url><loc>${url(p)}</loc>${LASTMOD[p] ? `<lastmod>${LASTMOD[p]}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, "robots.txt"), C.indexable ? `User-agent: *\nAllow: /\nSitemap: ${url("/sitemap.xml")}\n` : "User-agent: *\nDisallow: /\n");
for (const f of fs.readdirSync(path.join(ROOT, "assets"))) fs.copyFileSync(path.join(ROOT, "assets", f), path.join(OUT, f));
console.log(`ok: ${sitemap.length} páginas, ${posts.length} artigos`);
