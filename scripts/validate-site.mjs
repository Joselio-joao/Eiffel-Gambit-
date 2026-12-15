import { readFile, access } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (message) => { console.error("ERRO:", message); process.exitCode = 1; };
const read = async (path) => readFile(resolve(root, path), "utf8");
const pages = ["index.html","clube.html","evolucao.html","projetos.html","conquistas.html","metas.html","avisos.html","contacto.html"];
const content = JSON.parse(await read("data/clube.json"));
const css = await read("styles.css");
const js = await read("script.js");
const htmlPages = new Map();
for (const path of pages) {
  try { htmlPages.set(path, await read(path)); } catch { fail("Página em falta: "+path); }
}
if (content.schemaVersion !== 1) fail("schemaVersion deve ser 1.");
for (const key of ["projects","milestones","achievements","goals","notices"]) if (!Array.isArray(content[key])) fail(key+" deve ser uma lista.");

const validateItems = (key, required, states = null) => {
  const list = content[key];
  if (!Array.isArray(list)) return;
  const ids = new Set();
  for (const [i,item] of list.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item)) { fail(key+"["+i+"] deve ser objecto."); continue; }
    if (typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) fail(key+" tem ID vazio/duplicado: "+(item.id||i));
    ids.add(item.id);
    for (const field of required) if (typeof item[field] !== "string" || !item[field].trim()) fail(key+"["+i+"] precisa de "+field+".");
    if (states && !states.includes(item.status || item.state)) fail(key+"["+i+"] tem estado inválido.");
    if (key === "achievements" && (!item.source || !/^https:\/\//.test(item.source))) fail("Conquista sem fonte HTTPS.");
  }
};
validateItems("projects",["title","description","status"],["proposal","active","completed","paused"]);
validateItems("milestones",["dateLabel","title","description","state"],["current","planned","future"]);
validateItems("achievements",["date","title","description","category","source"],["verified"]);
validateItems("goals",["title","description"]);
validateItems("notices",["category","title","description","status"],["published","archived"]);

if (!content.projects.some((p)=>p.id==="formacao-xadrez-estrategico")) fail("A formação deve constar como projecto.");
if (pages.some((p)=>/formacao/i.test(p))) fail("A formação não pode ter página própria.");
for (const [path,html] of htmlPages) {
  const h1Count = (html.match(/<h1/g) || []).length;
  if (h1Count !== 1) fail(path+": deve existir exactamente um título principal h1 (encontrados "+h1Count+").");
  if (!html.includes('<html lang="pt-AO"')) fail(path+": idioma pt-AO em falta.");
  if (!html.includes("<title>") || !html.includes("</title>")) fail(path+": título do documento em falta.");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if (new Set(ids).size !== ids.length) fail(path+": IDs HTML duplicados.");
  const idSet = new Set(ids);
  if (!html.includes('aria-label="Navegação principal"')) fail(path+": navegação sem aria-label.");
  if (!html.includes('name="description"') || !html.includes('property="og:title"')) fail(path+": metadados em falta.");
  for (const img of html.matchAll(/<img\b[^>]*>/gi)) if (!/\balt\s*=/.test(img[0])) fail(path+": imagem sem alt.");
  for (const [,href] of html.matchAll(/href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(href)) {
      if (href.startsWith("#") && !idSet.has(href.slice(1))) fail(path+": âncora sem destino "+href);
      continue;
    }
    const [localTarget,fragment] = href.split("#");
    const target = localTarget.split("?")[0];
    if (!target || target.endsWith("/")) continue;
    try { await access(resolve(root,target)); } catch { fail(path+": ficheiro local inexistente "+href); continue; }
    if (fragment && pages.includes(target)) {
      const targetHtml = htmlPages.get(target) || "";
      const targetIds = new Set([...targetHtml.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
      if (!targetIds.has(fragment)) fail(path+": âncora externa inexistente "+href);
    }
  }
}
for (const required of [":focus-visible","prefers-reduced-motion","--section:clamp","--space-1:8px","--space-2:16px","--space-3:24px","--space-4:32px","--space-5:48px","--logo-serif:'Playfair Display'","min-height:48px"]) if (!css.includes(required)) fail("CSS sem regra obrigatória: "+required);
for (const forbidden of ["transition: all","animation: pulseGlow","animation: pulseGlow 3s infinite"]) if (css.includes(forbidden)) fail("Padrão visual proibido: "+forbidden);
for (const forbidden of ["innerHTML","outerHTML","document.write(","eval("]) if (js.includes(forbidden)) fail("JavaScript contém sink inseguro: "+forbidden);
if (!js.includes("textContent") || !js.includes("createElement")) fail("Renderização dinâmica deve usar APIs DOM seguras.");
if (!process.exitCode) console.log("Site validado: "+pages.length+" páginas HTML, "+content.projects.length+" projectos, "+content.goals.length+" metas e "+content.notices.length+" avisos.");
