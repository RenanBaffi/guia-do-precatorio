// Recebe o lead da calculadora (/calculadora-de-precatorio) e repassa ao webhook do CRM.
// A URL do webhook fica na variável de ambiente CRM_WEBHOOK_URL (Vercel > Settings > Environment Variables),
// assim ela não aparece no código da página. Sem a variável, usa o endereço padrão do CRM.
const DEFAULT_WEBHOOK = "https://jbklisuueglelzzolrbo.supabase.co/functions/v1/site-lead";
const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
const DDDS = new Set("11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99".split(" "));
const ENTES = ["uniao", "df", "goias", "outro_estado", "municipio"];

const s = (v, max = 120) => String(v ?? "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max);
const n = (v) => { const x = Number(v); return Number.isFinite(x) && x >= 0 ? Math.round(x * 100) / 100 : 0; };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido." });
  const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  if (b.website) return res.status(200).json({ ok: true }); // campo isca: robô

  const digits = s(b.whatsapp, 30).replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  const uf = s(b.estado, 2).toUpperCase();
  const erros = [];
  if (s(b.nome, 80).length < 2) erros.push("Informe seu nome.");
  if (!(digits.length === 10 || digits.length === 11) || !DDDS.has(digits.slice(0, 2))) erros.push("Confira o WhatsApp com DDD.");
  if (!UFS.includes(uf)) erros.push("Escolha o estado do processo.");
  if (b.consentimento !== true) erros.push("É preciso autorizar o contato.");
  if (erros.length) return res.status(400).json({ error: erros[0] });

  const payload = {
    nome: s(b.nome, 80),
    whatsapp: digits,
    estado: uf,
    ente_devedor: ENTES.includes(b.ente_devedor) ? b.ente_devedor : "",
    natureza: b.natureza === "alimentar" ? "alimentar" : "comum",
    ano: s(b.ano, 4),
    valor_informado: n(b.valor_informado),
    faixa_min: n(b.faixa_min),
    faixa_max: n(b.faixa_max),
    origem: "blog-calculadora",
    destino: ["DF", "GO"].includes(uf) ? "bsb" : "outros-estados",
    pagina: s(b.pagina, 200),
    utm_source: s(b.utm_source, 150), utm_medium: s(b.utm_medium, 150), utm_campaign: s(b.utm_campaign, 150),
    gclid: s(b.gclid, 200), fbclid: s(b.fbclid, 200),
    data_hora: new Date().toISOString(),
    consentimento: true,
    client_ip: s((req.headers["x-forwarded-for"] || "").split(",")[0], 60),
  };

  try {
    const r = await fetch(process.env.CRM_WEBHOOK_URL || DEFAULT_WEBHOOK, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    });
    const out = await r.json().catch(() => ({}));
    if (!r.ok) {
      console.error("calculadora-lead: webhook respondeu", r.status, out);
      return res.status(r.status === 429 ? 429 : 502).json({ error: out.error || "Não conseguimos registrar agora." });
    }
    return res.status(200).json({ ok: true, destino: payload.destino });
  } catch (e) {
    console.error("calculadora-lead: falha ao chamar o webhook", e);
    return res.status(502).json({ error: "Não conseguimos registrar agora." });
  }
}
