/* =====================================================================
   CALCULADORA DE PRECATÓRIO — CONFIGURAÇÃO (edite aqui)
   ---------------------------------------------------------------------
   DESAGIO: desconto aplicado na venda antecipada, por ente devedor e
   natureza, no formato [mínimo, máximo]. 0.20 = 20%.
   - O MAIOR deságio gera o valor MÍNIMO da faixa; o MENOR gera o MÁXIMO.
   - VALORES PROVISÓRIOS: substituir pelos números reais da BSB.
   ===================================================================== */
var DESAGIO = {
  uniao:        { alimentar: [0.20, 0.30], comum: [0.25, 0.35] }, // União (federal)
  df:           { alimentar: [0.30, 0.40], comum: [0.35, 0.45] }, // Distrito Federal
  goias:        { alimentar: [0.35, 0.45], comum: [0.40, 0.50] }, // Estado de Goiás
  outro_estado: { alimentar: [0.40, 0.55], comum: [0.45, 0.60] }, // Outros estados
  municipio:    { alimentar: [0.45, 0.60], comum: [0.50, 0.65] }, // Municípios
};
// Quanto mais antigo o precatório, mais perto do pagamento e menor o deságio:
var AJUSTE_POR_ANO = 0.01;   // tira 1 ponto de deságio por ano de antiguidade…
var AJUSTE_MAXIMO = 0.05;    // …até no máximo 5 pontos
var DESAGIO_MINIMO = 0.05;   // o deságio nunca fica abaixo de 5%
// WhatsApp que recebe o botão "Receber proposta" (55 + DDD + número, só dígitos):
var WHATSAPP_NUMBER = "5561982768416";
/* ===================================================================== */

(function () {
  var box = document.getElementById("calc"); if (!box) return;
  var f = box.querySelector(".cf1"), lf = box.querySelector(".cf2"), res = box.querySelector(".cres");
  var NOMES = { uniao: "União (federal)", df: "Distrito Federal", goias: "Estado de Goiás", outro_estado: "outro estado", municipio: "município" };
  var calc = null;

  function brl(v) { return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }); }
  function parseMoney(t) { var d = String(t).replace(/\D/g, ""); return d ? Number(d) / 100 : 0; }
  function maskMoney(t) { var v = parseMoney(t); return v ? v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : ""; }
  function maskPhone(v) {
    var d = v.replace(/\D/g, ""); if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  var DDDS = "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ");
  function err(form, m, field) {
    form.querySelector(".ferr").textContent = m || "";
    form.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
  }

  // faixa: valor × (1 − deságio), com ajuste pela antiguidade
  function estimar(valor, ente, natureza, ano) {
    var t = (DESAGIO[ente] || DESAGIO.outro_estado)[natureza] || [0.4, 0.6];
    var idade = Math.max(0, new Date().getFullYear() - Number(ano));
    var ajuste = Math.min(idade * AJUSTE_POR_ANO, AJUSTE_MAXIMO);
    var dMin = Math.max(DESAGIO_MINIMO, t[0] - ajuste), dMax = Math.max(DESAGIO_MINIMO, t[1] - ajuste);
    var arred = function (v) { return Math.round(v / 100) * 100; };
    return { min: arred(valor * (1 - dMax)), max: arred(valor * (1 - dMin)), dMin: dMin, dMax: dMax };
  }

  var vIn = f.elements.valor;
  vIn.addEventListener("input", function () { vIn.value = maskMoney(vIn.value); });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var el = f.elements, valor = parseMoney(vIn.value);
    if (valor < 1000) return err(f, "Informe o valor atualizado do precatório (a partir de R$ 1.000).", vIn);
    if (!el.ente.value) return err(f, "Escolha quem deve pagar o precatório.", el.ente);
    if (!el.natureza.value) return err(f, "Escolha a natureza: alimentar ou comum.", f.querySelector("[name=natureza]"));
    if (!el.ano.value) return err(f, "Escolha o ano de inscrição.", el.ano);
    err(f);
    calc = { valor: valor, ente: el.ente.value, natureza: el.natureza.value, ano: el.ano.value };
    var est = estimar(valor, calc.ente, calc.natureza, calc.ano); calc.min = est.min; calc.max = est.max;
    // UF sugerida pelo ente
    var uf = lf.elements.estado; if (!uf.value) uf.value = calc.ente === "df" ? "DF" : calc.ente === "goias" ? "GO" : "";
    f.hidden = true; lf.hidden = false;
    lf.querySelector("input[name=nome]").focus();
    try { window.gtag && window.gtag("event", "calculadora_calculo", { ente: calc.ente }); } catch (x) {}
  });

  var ph = lf.elements.whatsapp; ph.addEventListener("input", function () { ph.value = maskPhone(ph.value); });
  lf.querySelector(".back").addEventListener("click", function () { lf.hidden = true; f.hidden = false; });
  lf.addEventListener("submit", function (e) {
    e.preventDefault();
    var el = lf.elements, nome = el.nome.value.trim(), d = el.whatsapp.value.replace(/\D/g, "");
    if (nome.length < 2) return err(lf, "Informe seu nome.", el.nome);
    if (!(d.length === 10 || d.length === 11) || DDDS.indexOf(d.slice(0, 2)) < 0) return err(lf, "Confira o WhatsApp com DDD, por exemplo (61) 99999-9999.", el.whatsapp);
    if (!el.estado.value) return err(lf, "Escolha o estado onde fica o processo.", el.estado);
    if (!el.consent.checked) return err(lf, "Para ver o resultado, marque a autorização de contato.", el.consent);
    err(lf);
    var b = lf.querySelector("button[type=submit]"); b.disabled = true; b.textContent = "Calculando…";
    var utm = {}; try { utm = JSON.parse(sessionStorage.getItem("g_utm") || "{}"); } catch (x) {}
    var land = location.pathname; try { land = sessionStorage.getItem("g_land") || land; } catch (x) {}
    var body = {
      nome: nome, whatsapp: d, estado: el.estado.value, ente_devedor: calc.ente, natureza: calc.natureza, ano: calc.ano,
      valor_informado: calc.valor, faixa_min: calc.min, faixa_max: calc.max,
      origem: "blog-calculadora", destino: /^(DF|GO)$/.test(el.estado.value) ? "bsb" : "outros-estados",
      pagina: land + (land !== location.pathname ? " → " + location.pathname : ""),
      utm_source: utm.utm_source || "", utm_medium: utm.utm_medium || "", utm_campaign: utm.utm_campaign || "",
      gclid: utm.gclid || "", fbclid: utm.fbclid || "", data_hora: new Date().toISOString(),
      consentimento: true, website: el.website.value,
    };
    fetch("/api/calculadora-lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "erro " + r.status); return j; }); })
      .then(function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "calculadora_lead", ente_devedor: calc.ente, destino: body.destino });
        try { window.gtag && window.gtag("event", "generate_lead", { content_name: "calculadora", destino: body.destino }); } catch (x) {}
        window.guiaAdsConv && window.guiaAdsConv((window.GUIA || {}).adsLead);
      })
      .catch(function (x) { console.error("Calculadora: não foi possível registrar o lead", x); })
      .then(function () { mostrar(nome); b.disabled = false; b.textContent = "Ver o resultado"; });
  });

  function mostrar(nome) {
    var msg = "Olá! Sou " + nome + " e usei a calculadora do Guia do Precatório.\nEnte devedor: " + NOMES[calc.ente] +
      "\nValor informado: " + brl(calc.valor) + "\nQuero receber uma proposta.";
    res.querySelector(".faixa").innerHTML = "Seu precatório pode valer entre <b>" + brl(calc.min) + "</b> e <b>" + brl(calc.max) + "</b> à vista";
    var DE = { uniao: "da União (federal)", df: "do Distrito Federal", goias: "do Estado de Goiás", outro_estado: "de outro estado", municipio: "de município" };
    res.querySelector(".det").textContent = "Precatório " + (calc.natureza === "alimentar" ? "alimentar" : "comum") + " " + DE[calc.ente] + ", inscrito em " + calc.ano + ", valor informado de " + brl(calc.valor) + ".";
    res.querySelector(".btn-wa").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg);
    lf.hidden = true; res.hidden = false;
    res.focus(); res.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  res.querySelector(".again").addEventListener("click", function () {
    res.hidden = true; f.hidden = false; f.reset(); vIn.focus();
  });
})();
