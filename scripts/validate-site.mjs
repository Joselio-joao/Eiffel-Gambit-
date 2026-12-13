import { readFile, access } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (message) => { console.error("ERRO:", message); process.exitCode = 1; };
const read = async (path) => readFile(resolve(root, path), "utf8");
const content = JSON.parse(await read("data/clube.json"));
const html = await read("index.html");
const css = await read("styles.css");
const js = await read("script.js");

if (content.schemaVersion !== 1) fail("schemaVersion deve ser 1.");
for (const key of ["projects", "milestones", "achievements", "goals", "notices"]) {
  if (!Array.isArray(content[key])) fail(key + " deve ser uma lista.");
}
const validateItems = (key, required, allowedStates = null) => {
  const list = content[key];
  if (!Array.isArray(list)) return;
  const ids = new Set();
  for (const [index, item] of list.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) { fail(key + "[" + index + "] deve ser um objecto."); continue; }
    if (typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) fail(key + " tem ID vazio ou duplicado: " + (item.id || index));
    ids.add(item.id);
    for (const field of required) if (typeof item[field] !== "string" || !item[field].trim()) fail(key + "[" + index + "] precisa de " + field + ".");
    if (allowedStates && !allowedStates.includes(item.status || item.state)) fail(key + "[" + index + "] tem estado inválido.");
    if (key === "achievements" && (!item.source || !/^https:\/\//.test(item.source))) fail("Cada conquista precisa de uma fonte HTTPS verificável.");
  }
};
validateItems("projects", ["title", "description", "status"], ["proposal", "active", "completed", "paused"]);
validateItems("milestones", ["dateLabel", "title", "description", "state"], ["current", "planned", "future"]);
validateItems("achievements", ["date", "title", "description", "category", "source"], ["verified"]);
validateItems("goals", ["title", "description"]);
validateItems("notices", ["category", "title", "description", "status"], ["published", "archived"]);

const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
if (new Set(ids).size !== ids.length) fail("Existem IDs HTML duplicados.");
const idSet = new Set(ids);
for (const target of [...html.matchAll(/href="#([^"]+)"/g)].map((match) => match[1])) {
  if (!idSet.has(target)) fail("Âncora sem destino: #" + target);
}
for (const image of html.matchAll(/<img\b[^>]*>/gi)) if (!/\balt\s*=/.test(image[0])) fail("Imagem sem texto alternativo: " + image[0].slice(0, 100));
if (/<nav\b(?![^>]*\baria-label=)[^>]*>/i.test(html)) fail("Existe navegação sem aria-label.");
for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  const target = match[1];
  if (/^(?:https?:|mailto:|tel:|#|data:|javascript:)/i.test(target)) continue;
  const clean = target.split(/[?#]/)[0];
  if (!clean || clean.endsWith("/")) continue;
  try { await access(resolve(root, clean)); } catch { fail("Ficheiro local inexistente: " + target); }
}
for (const required of [":focus-visible", "prefers-reduced-motion", "--section:clamp", "--space-1:8px", "--space-2:16px", "--space-3:24px", "--space-4:32px", "--space-5:48px", "--logo-serif:'Bodoni Moda'", "min-height:48px"]) if (!css.includes(required)) fail("CSS sem regra obrigatória: " + required);
for (const forbidden of ["transition: all", "animation: pulseGlow", "animation: pulseGlow 3s infinite"]) if (css.includes(forbidden)) fail("Padrão visual proibido: " + forbidden);
for (const forbidden of ["innerHTML", "outerHTML", "document.write(", "eval("]) if (js.includes(forbidden)) fail("JavaScript contém um sink inseguro: " + forbidden);
if (!js.includes("textContent") || !js.includes("createElement")) fail("Renderização dinâmica deve usar APIs DOM seguras.");
if (!html.includes('property="og:title"') || !html.includes('name="description"')) fail("Metadados de partilha/descrição em falta.");
for (const link of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) {
  if (!/\brel="[^"]*noopener[^"]*"/.test(link[0])) fail("Link externo sem rel=noopener: " + link[0]);
}

if (!process.exitCode) console.log("Site validado: " + Object.keys(content).length + " secções de dados, " + content.projects.length + " projectos, " + content.goals.length + " metas e " + content.notices.length + " avisos.");
