/* Landing page dos anúncios (/proposta-precatorio): formulário curto que cria o lead no CRM com o gclid */
(function () {
  var box = document.getElementById("proposta"); if (!box) return;
  var CFG = window.GUIA || {};
  var f = box.querySelector(".lf1"), done = box.querySelector(".done");
  var ENTE = { uniao: { tipo: "federal", uf: "", nome: "União/INSS" }, df: { tipo: "df", uf: "DF", nome: "Distrito Federal" },
    goias: { tipo: "estadual", uf: "GO", nome: "Estado de Goiás" }, municipio: { tipo: "municipal", uf: "", nome: "Município" },
    nao_sei: { tipo: "nao_sei", uf: "", nome: "não sei" } };
  var DDDS = "11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" ");
  function maskPhone(v) {
    var d = v.replace(/\D/g, ""); if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }
  function err(m, field) {
    f.querySelector(".ferr").textContent = m || "";
    f.querySelectorAll("[aria-invalid]").forEach(function (x) { x.removeAttribute("aria-invalid"); });
    if (field) { field.setAttribute("aria-invalid", "true"); field.focus(); }
  }
  function post(body) {
    return fetch(CFG.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Não conseguimos enviar agora."); return j; }); });
  }
  var el = f.elements, ph = el.telefone;
  ph.addEventListener("input", function () { ph.value = maskPhone(ph.value); });
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var nome = el.nome.value.trim(), d = ph.value.replace(/\D/g, "");
    if (nome.length < 2) return err("Informe seu nome.", el.nome);
    if (!(d.length === 10 || d.length === 11) || DDDS.indexOf(d.slice(0, 2)) < 0) return err("Confira o WhatsApp com DDD, por exemplo (61) 99999-9999.", ph);
    if (!el.ente.value) return err("Escolha quem deve pagar o precatório.", el.ente);
    if (!el.consent.checked) return err("Para continuar, marque a caixa de autorização.", el.consent);
    err();
    var utm = {}; try { utm = JSON.parse(sessionStorage.getItem("g_utm") || "{}"); } catch (x) {}
    var land = location.pathname; try { land = sessionStorage.getItem("g_land") || land; } catch (x) {}
    var ente = ENTE[el.ente.value], faixa = el.faixa.value || "nao_sei";
    var b = f.querySelector("button[type=submit]"); b.disabled = true; b.textContent = "Enviando…";
    post({ step: 1, site: "guia", name: nome, phone: ph.value, consent: true, page: land + (land !== location.pathname ? " → " + location.pathname : ""), utm: utm, website: el.website.value })
      .then(function (r) {
        var faixaTxt = el.faixa.options[el.faixa.selectedIndex].text;
        // os dados do precatório completam o lead; se falharem, o lead já está criado
        post({ step: 2, lead_id: r.lead_id, token: r.token, tipo: ente.tipo, uf: ente.uf, faixa: faixa, papel: "", processo: "", tribunal: "",
          simulacao: "Landing page dos anúncios · " + ente.nome + " · " + (faixa === "nao_sei" ? "valor não informado" : faixaTxt) }).catch(function () {});
        try { window.gtag && window.gtag("event", "generate_lead", { content_name: "landing-anuncios", ente: el.ente.value }); } catch (x) {}
        window.dataLayer = window.dataLayer || []; window.dataLayer.push({ event: "lp_lead", ente: el.ente.value });
        window.guiaAdsConv && window.guiaAdsConv(CFG.adsLead);
        var msg = "Olá! Sou " + nome + " e pedi a análise do meu precatório pelo Guia do Precatório.\nQuem deve: " + ente.nome + (faixa !== "nao_sei" ? "\nValor aproximado: " + faixaTxt : "");
        done.querySelector(".btn-wa").href = "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(msg);
        f.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function (x) { err(x.message); })
      .then(function () { b.disabled = false; b.textContent = "Quero minha proposta grátis"; });
  });
})();
