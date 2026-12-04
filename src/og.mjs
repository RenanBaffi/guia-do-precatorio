// Gera as imagens de compartilhamento (1200x630) de cada página: o que aparece no WhatsApp, Facebook e Google.
// Roda dentro do build; não precisa fazer nada à mão quando entra um post novo.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import opentype from "opentype.js";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const F = (n) => path.join(DIR, "fonts", n);
const FONT_FILES = [F("Fraunces-SemiBold.ttf"), F("Inter-SemiBold.otf"), F("Inter-Medium.otf")];
const serif = opentype.parse(fs.readFileSync(F("Fraunces-SemiBold.ttf")).buffer.slice(0));
const sans = opentype.parse(fs.readFileSync(F("Inter-SemiBold.otf")).buffer.slice(0));

const TEAL = "#0b4f4a", INK = "#102a28", CORAL = "#ff7a45", CREAM = "#fbf8f3", MUTED = "#5b6f6c";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const width = (font, text, size) => [...text].reduce((w, ch) => w + (font.charToGlyph(ch).advanceWidth || font.unitsPerEm * 0.5), 0) * size / font.unitsPerEm;

function wrap(font, text, size, max) {
  const words = text.split(/\s+/), lines = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (cur && width(font, t, size) > max) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Ilustração simples por tema, sempre com as cores da marca (nada de banco de imagem).
const ART = {
  calendario: `<g transform="translate(880 150)">
    <rect x="0" y="20" width="250" height="230" rx="26" fill="#fff" stroke="${TEAL}" stroke-width="6"/>
    <rect x="0" y="20" width="250" height="62" rx="26" fill="${TEAL}"/><rect x="0" y="56" width="250" height="26" fill="${TEAL}"/>
    <rect x="52" y="0" width="16" height="46" rx="8" fill="${INK}"/><rect x="182" y="0" width="16" height="46" rx="8" fill="${INK}"/>
    ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${28 + c * 52}" y="${104 + r * 46}" width="34" height="28" rx="7" fill="${r === 2 && c === 2 ? CORAL : "#e7efed"}"/>`).join("")).join("")}
  </g>`,
  documento: `<g transform="translate(905 120)">
    <rect x="0" y="0" width="210" height="270" rx="22" fill="#fff" stroke="${TEAL}" stroke-width="6"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="34" y="${46 + i * 34}" width="${i === 4 ? 80 : 142}" height="12" rx="6" fill="#d7e4e1"/>`).join("")}
    <circle cx="170" cy="240" r="54" fill="${CORAL}"/><path d="M146 240 l16 16 l30 -34" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`,
  escudo: `<g transform="translate(905 120)">
    <path d="M110 0 L215 40 V140 C215 210 168 255 110 280 C52 255 5 210 5 140 V40 Z" fill="${TEAL}"/>
    <path d="M110 30 L188 60 V140 C188 192 154 226 110 246 C66 226 32 192 32 140 V60 Z" fill="none" stroke="#2f7a73" stroke-width="5"/>
    <path d="M72 140 l26 26 l50 -56" fill="none" stroke="${CORAL}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`,
  moedas: `<g transform="translate(880 130)">
    ${[0, 1, 2, 3].map((i) => `<ellipse cx="90" cy="${230 - i * 34}" rx="80" ry="24" fill="${i % 2 ? "#e8c96a" : "#f2d27a"}" stroke="${INK}" stroke-width="4"/>`).join("")}
    <circle cx="200" cy="90" r="70" fill="${CORAL}"/><text x="200" y="112" text-anchor="middle" font-family="Inter" font-weight="600" font-size="64" fill="#fff">R$</text>
  </g>`,
  balanca: `<g transform="translate(880 130)" fill="none" stroke="${TEAL}" stroke-width="8" stroke-linecap="round">
    <path d="M125 20 V250 M60 250 H190 M30 70 H220"/><path d="M30 70 L0 160 H60 Z M220 70 L190 160 H250 Z" fill="#e7efed"/>
    <circle cx="125" cy="20" r="14" fill="${CORAL}" stroke="none"/>
  </g>`,
};
const ART_BY_CAT = { basico: "documento", federal: "balanca", estadual: "balanca", prazos: "calendario", seguranca: "escudo", venda: "moedas" };

const MARK = `<rect width="64" height="64" rx="16" fill="${TEAL}"/><path d="M45.5 19.5 A17 17 0 1 0 49 37" fill="none" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/><path d="M29 33.5 l6 6 l17-19" fill="none" stroke="${CORAL}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;

export function ogSvg({ title, tag = "", art = "documento" }) {
  const MAXW = 720;
  let size = 66, lines = wrap(serif, title, size, MAXW);
  while ((lines.length > 3 || lines.some((l) => width(serif, l, size) > MAXW)) && size > 44) { size -= 4; lines = wrap(serif, title, size, MAXW); }
  if (lines.length > 4) { lines = lines.slice(0, 4); lines[3] = lines[3].replace(/\s*\S+$/, "") + "…"; }
  const lh = size * 1.14, blockH = lines.length * lh;
  const y0 = 330 - blockH / 2 + size * 0.8 + (tag ? 20 : 0);
  const tagW = tag ? width(sans, tag.toUpperCase(), 20) + tag.length * 1.2 + 40 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${CREAM}"/>
  <circle cx="1010" cy="300" r="250" fill="#e9f1ef"/>
  <circle cx="1150" cy="40" r="90" fill="#fde3d6"/>
  ${ART[art] || ART.documento}
  <rect x="0" y="0" width="14" height="630" fill="${TEAL}"/>
  <g transform="translate(72 60) scale(0.9)">${MARK}</g>
  <text x="146" y="104" font-family="Fraunces" font-weight="600" font-size="34" fill="${INK}">Guia do Precatório</text>
  ${tag ? `<rect x="72" y="${y0 - size - 44}" width="${tagW}" height="38" rx="19" fill="${CORAL}"/><text x="${72 + 18}" y="${y0 - size - 18}" font-family="Inter" font-weight="600" font-size="20" letter-spacing="1" fill="#fff">${esc(tag.toUpperCase())}</text>` : ""}
  ${lines.map((l, i) => `<text x="72" y="${y0 + i * lh}" font-family="Fraunces" font-weight="600" font-size="${size}" fill="${INK}">${esc(l)}</text>`).join("\n  ")}
  <text x="72" y="566" font-family="Inter" font-weight="500" font-size="24" fill="${MUTED}">oguiadoprecatorio.com.br</text>
  <rect x="72" y="586" width="120" height="6" rx="3" fill="${CORAL}"/>
</svg>`;
}

export function ogPng(opts) {
  const r = new Resvg(ogSvg(opts), { font: { fontFiles: FONT_FILES, loadSystemFonts: false, defaultFontFamily: "Inter" }, fitTo: { mode: "width", value: 1200 } });
  return r.render().asPng();
}

export { ART_BY_CAT };
