/* Guia do Precatório: menu, simulador, formulário e filtro (sem dependências) */
(function () {
  var CFG = window.GUIA || {};
  var mb = document.querySelector(".menuBtn"), nav = document.querySelector(".nav");
  if (mb && nav) mb.addEventListener("click", function () { var o = document.body.classList.toggle("menuopen"); mb.setAttribute("aria-expanded", o ? "true" : "false"); });

  // UTM da primeira página da sessão
  var KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "gclid", "fbclid"];
  var ss = null; try { ss = window.sessionStorage; } catch (e) {}
  var utm = {}; try { utm = JSON.parse((ss && ss.getItem("g_utm")) || "{}"); } catch (e) {}
  var qs = new URLSearchParams(location.search), got = false;
  KEYS.forEach(function (k) { if (qs.get(k)) { utm[k] = qs.get(k); got = true; } });
  try { if (got && ss) ss.setItem("g_utm", JSON.stringify(utm)); } catch (e) {}
  var landing = location.pathname; try { landing = (ss && ss.getItem("g_land")) || location.pathname; if (ss && !ss.getItem("g_land")) ss.setItem("g_land", location.pathname); } catch (e) {}
  // Google Analytics só carrega depois do aceite (LGPD)
  var GA_NAME = { ViewContent: "simulacao_feita", Lead: "generate_lead", CompleteRegistration: "formulario_completo" };
  var ls = null; try { ls = window.localStorage; } catch (e) {}
  function gaLoad() {
    if (!CFG.ga4 || window.gtag) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", CFG.ga4);
    if (CFG.ads) window.gtag("config", CFG.ads); // Google Ads (conversões e remarketing), só com aceite
    var sc = document.createElement("script"); sc.async = true; sc.src = "https://www.googletagmanager.com/gtag/js?id=" + CFG.ga4; document.head.appendChild(sc);
  }
  var ck = document.querySelector(".ckbar");
  function ckSet(v) { try { ls && ls.setItem("guia-cookies", v); } catch (e) {} if (ck) ck.hidden = true; document.body.classList.remove("ckon"); if (v === "ok") gaLoad(); }
  if (CFG.ga4 && ck) {
    var cv = null; try { cv = ls && ls.getItem("guia-cookies"); } catch (e) {}
    if (cv === "ok") gaLoad(); else if (cv !== "no") { ck.hidden = false; document.body.classList.add("ckon"); }
    ck.querySelector(".ckok").addEventListener("click", function () { ckSet("ok"); });
    ck.querySelector(".ckno").addEventListener("click", function () { ckSet("no"); });
    document.querySelectorAll(".ckprefs").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); ck.hidden = false; document.body.classList.add("ckon"); }); });
  }
  // conversão do Google Ads (só dispara se o ID e o rótulo estiverem no config.json e o visitante aceitou cookies)
  window.guiaAdsConv = function (label, extra) { try { if (window.gtag && CFG.ads && label) window.gtag("event", "conversion", Object.assign({ send_to: CFG.ads + "/" + label }, extra || {})); } catch (e) {} };
  function track(ev, d) { try { window.fbq && window.fbq("track", ev, d || {}); } catch (e) {} try { window.gtag && window.gtag("event", GA_NAME[ev] || ev, d || {}); } catch (e) {} }
  // clique em qualquer botão de WhatsApp vira evento (com o lugar do botão)
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]'); if (!a) return;
    try { window.gtag && window.gtag("event", "whatsapp_click", { local: (a.className || "link").split(" ")[0], pagina: location.pathname, transport_type: "beacon" }); } catch (err) {}
    try { window.fbq && window.fbq("track", "Contact"); } catch (err) {}
    window.guiaAdsConv(CFG.adsWa);
  });

  var NOW = new Date(), CY = NOW.getFullYear();
  var ENTE = { federal: "União / INSS", estadual: "Estado", df: "Distrito Federal", municipal: "Município" };
  var UFNOTE = {
    SP: "São Paulo está no regime especial: destina cerca de 1% da receita (perto de R$ 2,5 bilhões por ano) a uma dívida de mais de R$ 33 bilhões, com cerca de 200 mil credores na fila. A espera costuma ser longa.",
    RS: "O Rio Grande do Sul está no regime especial e deve destinar pelo menos 1,5% da receita aos precatórios (R$ 976 milhões previstos para 2026).",
    RJ: "O Rio de Janeiro está no regime especial, mas em dia com os repasses ao Tribunal de Justiça."
  };
  function cutoff(y) { return y >= 2026 ? { m: 2, d: 1, t: "1º de fevereiro" } : y >= 2022 ? { m: 4, d: 2, t: "2 de abril" } : { m: 7, d: 1, t: "1º de julho" }; }
  function monthsUntilEnd(y) { return Math.max(0, (y - CY) * 12 + (12 - (NOW.getMonth() + 1))); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function simulate(v) {
    var out = { title: "", lines: [], resumo: "" };
    var who = ENTE[v.ente] + (v.uf ? " (" + v.uf + ")" : "");
    if (v.ano === "nao_sei") {
      out.title = "Sem o ano, a previsão fica aberta";
      out.lines.push("A regra é: o precatório apresentado ao tribunal até " + cutoff(CY).t + " entra no orçamento do ano seguinte e deve ser pago até 31 de dezembro desse ano. Depois dessa data, vai para o orçamento do ano subsequente.");
      out.lines.push("O ano de expedição aparece no ofício requisitório ou na consulta do processo no site do tribunal.");
      out.resumo = who + " · ano não informado";
      return out;
    }
    var y = +v.ano, c = cutoff(y), m = +v.mes || 0, years;
    if (!m) years = [y + 1, y + 2];
    else years = [m < c.m ? y + 1 : y + 2];
    var B = years.length === 1 ? String(years[0]) : years[0] + " ou " + years[1];
    var last = years[years.length - 1];
    var comum = last < CY ? "já deveria ter sido pago (orçamento de " + B + ")" : last === CY ? "deve ser pago até 31/12/" + CY : "previsto para o orçamento de " + B + ", com pagamento até 31/12/" + last;
    if (!m) out.lines.push("Sem o mês, mostramos as duas possibilidades: se foi apresentado até " + c.t + " de " + y + ", entra no orçamento de " + (y + 1) + "; se foi depois, no de " + (y + 2) + ".");
    if (v.ente === "federal") {
      out.title = last < CY ? "Pelo calendário, o seu já deveria ter sido pago" : "Previsão: " + (last === CY ? "até o fim de " + CY : B);
      if (last < CY) out.lines.push("A União costuma pagar em dia. Se você ainda não recebeu, o valor pode estar depositado esperando saque, ou o precatório pode ter sido expedido mais tarde do que você imagina. Vale conferir com seu advogado ou no tribunal.");
      else out.lines.push("O precatório federal está " + comum + ". A União costuma liberar no primeiro semestre: em 2026 os pagamentos saíram a partir de abril." + (last > CY ? " Faltam cerca de " + monthsUntilEnd(last) + " meses, no máximo." : ""));
      out.lines.push("Desde 2026, os precatórios federais ficam fora do limite de gastos, o que reduz o risco de adiamento.");
    } else {
      out.title = "Depende de o " + (v.ente === "municipal" ? "município" : v.ente === "df" ? "DF" : "estado") + " estar em dia";
      out.lines.push("<b>Se o ente paga em dia (regime comum):</b> " + comum + ".");
      out.lines.push("<b>Se está no regime especial:</b> não existe data fixa. O precatório entra numa fila por ordem cronológica, paga com uma fatia da receita (de 1% a 5% da receita corrente líquida, conforme o tamanho da dívida). Em filas grandes, a espera passa de vários anos.");
      if (UFNOTE[v.uf] && v.ente === "estadual") out.lines.push(UFNOTE[v.uf]);
      out.lines.push("Na correção, estados e municípios aplicam IPCA + 2% ao ano, limitado à Selic (regra da EC 136/2025).");
    }
    out.lines.push("Tem 60 anos ou mais, doença grave ou deficiência? Parte do valor pode ser paga antes, com prioridade.");
    out.resumo = who + " · expedido " + (m ? ("0" + m).slice(-2) + "/" : "") + y + " · previsão: orçamento " + B;
    return out;
  }

  function maskPhone(v) {
    var d = v.replace(/\D/g, ""); if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function post(body) {
    return fetch(CFG.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Erro ao enviar."); return j; }); });
  }

  document.querySelectorAll(".sim:not(.calc)").forEach(function (box) {
    var f = box.querySelector(".simf"), res = box.querySelector(".simres"), lf = box.querySelector(".leadform");
    var ufrow = box.querySelector(".ufrow"), sim = null, st = {};
    f.addEventListener("change", function () { var e = f.elements.ente.value; ufrow.hidden = e !== "estadual" && e !== "municipal"; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var el = f.elements, v = { ente: el.ente.value, uf: ufrow.hidden ? "" : el.uf.value, ano: el.ano.value, mes: el.mes.value, faixa: el.faixa.value };
      var er = f.querySelector(".ferr");
      if (!v.ente) return (er.textContent = "Escolha quem deve pagar o precatório.");
      if (!v.ano) return (er.textContent = "Escolha o ano (ou \"Não sei\").");
      er.textContent = "";
      sim = simulate(v); sim.v = v;
      res.innerHTML = '<p class="pill">Resultado</p><h3>' + esc(sim.title) + "</h3>" + sim.lines.map(function (l) { return "<p>" + l + "</p>"; }).join("") +
        '<button type="button" class="linkbtn redo">↺ Refazer simulação</button>';
      res.hidden = false; lf.hidden = false; f.hidden = true;
      res.querySelector(".redo").addEventListener("click", function () { f.hidden = false; res.hidden = true; lf.hidden = true; });
      track("ViewContent", { content_name: "simulacao" });
      res.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    var f1 = lf.querySelector(".f1"), f2 = lf.querySelector(".f2"), done = lf.querySelector(".done");
    var phone = f1.elements.telefone; phone.addEventListener("input", function () { phone.value = maskPhone(phone.value); });
    function err(form, m) { form.querySelector(".ferr").textContent = m || ""; }
    function busy(form, on, t) { var b = form.querySelector("button[type=submit]"); b.disabled = on; b.textContent = t; }
    function simData() { var v = (sim && sim.v) || {}; return { tipo: v.ente || "nao_sei", uf: v.uf || "", faixa: v.faixa || "nao_sei", simulacao: (sim && sim.resumo) || "", tribunal: "" }; }
    f1.addEventListener("submit", function (e) {
      e.preventDefault(); err(f1);
      var name = f1.elements.nome.value.trim(), ph = phone.value;
      if (name.length < 2) return err(f1, "Informe seu nome.");
      if (ph.replace(/\D/g, "").length < 10) return err(f1, "Informe o WhatsApp com DDD.");
      if (!f1.elements.consent.checked) return err(f1, "Para continuar, marque a caixa de consentimento.");
      busy(f1, true, "Enviando…");
      post({ step: 1, site: "guia", name: name, phone: ph, consent: true, page: landing + (landing !== location.pathname ? " → " + location.pathname : ""), utm: utm, website: f1.elements.website.value })
        .then(function (r) {
          st = { lead_id: r.lead_id, token: r.token, name: name };
          track("Lead", { content_name: "guia-analise" });
          window.guiaAdsConv(CFG.adsLead);
          f1.hidden = true; f2.hidden = false; lf.querySelector(".lfh").hidden = true;
          return post(Object.assign({ step: 2, lead_id: st.lead_id, token: st.token }, simData())).catch(function () {});
        })
        .catch(function (x) { err(f1, x.message); })
        .then(function () { busy(f1, false, "Quero a análise gratuita"); });
    });
    f2.addEventListener("submit", function (e) {
      e.preventDefault(); err(f2); busy(f2, true, "Enviando…");
      var d = Object.assign(simData(), { papel: f2.elements.papel.value, processo: f2.elements.processo.value.trim() });
      post(Object.assign({ step: 2, lead_id: st.lead_id, token: st.token }, d))
        .then(function () {
          track("CompleteRegistration", { content_name: "guia-analise-completa" });
          var msg = "Olá! Sou " + st.name + " e fiz a simulação no Guia do Precatório.\n" + ((sim && sim.resumo) || "") + (d.processo ? "\nProcesso: " + d.processo : "");
          done.querySelector(".btn-wa").href = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(msg);
          f2.hidden = true; done.hidden = false;
        })
        .catch(function (x) { err(f2, x.message); })
        .then(function () { busy(f2, false, "Enviar"); });
    });
  });

  // Barra fixa do celular some quando um simulador está na tela
  var mcta = document.querySelector(".mcta"), sims = document.querySelectorAll(".sim");
  if (mcta && sims.length) {
    var here = document.querySelector(".sim"); mcta.setAttribute("href", "#" + here.id);
    if ("IntersectionObserver" in window) {
      var vis = new Set();
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? vis.add(e.target) : vis.delete(e.target); }); document.querySelector(".mbar").classList.toggle("simon", vis.size > 0); });
      sims.forEach(function (s) { io.observe(s); });
    }
  }

  // Filtro da lista de artigos
  var bar = document.querySelector(".cats");
  if (bar) {
    var cards = [].slice.call(document.querySelectorAll("#posts .pcard"));
    var apply = function (cat) {
      [].forEach.call(bar.querySelectorAll("button"), function (b) { b.classList.toggle("on", b.getAttribute("data-cat") === cat); });
      cards.forEach(function (c) { c.hidden = !!cat && c.getAttribute("data-cat") !== cat; });
    };
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var c = b.getAttribute("data-cat"); apply(c); try { history.replaceState(null, "", c ? "#" + c : location.pathname); } catch (x) {} });
    if (location.hash) apply(location.hash.slice(1));
  }
})();
