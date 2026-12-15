import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const data = JSON.parse(await read("../data/clube.json"));
const pages = ["index.html","clube.html","evolucao.html","projetos.html","conquistas.html","metas.html","avisos.html","contacto.html"];
const htmlPages = Object.fromEntries(await Promise.all(pages.map(async (path) => [path, await read("../"+path)])));
const css = await read("../styles.css");
const js = await read("../script.js");

test("registos públicos têm identificadores únicos e campos completos", () => {
  for (const key of ["projects", "milestones", "achievements", "goals", "notices"]) {
    assert.ok(Array.isArray(data[key]), key);
    const ids = data[key].map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, "IDs duplicados em " + key);
    for (const item of data[key]) { assert.ok(item.id); assert.ok(item.title); assert.ok(item.description); }
  }
});

test("cada página tem exactamente um h1 e idioma definido", () => {
  for (const path of pages) {
    const html = htmlPages[path];
    assert.equal((html.match(/<h1/g) || []).length, 1, path+" deve ter um único h1");
    assert.ok(html.includes('<html lang="pt-AO"'));
    assert.ok(html.includes("<title>") && html.includes("</title>"));
  }
});

test("formação é um projecto e não uma página autónoma", () => {
  assert.ok(data.projects.some((item) => item.id === "formacao-xadrez-estrategico"));
  assert.match(htmlPages["projetos.html"], /id="formacao-xadrez-estrategico"/);
  assert.ok(!pages.some((path) => /formacao/i.test(path)));
  assert.ok(!htmlPages["index.html"].includes('href="formacao.html"'));
});

test("propostas não são confundidas com projectos concluídos", () => {
  for (const project of data.projects) assert.ok(["proposal", "active", "completed", "paused"].includes(project.status));
  assert.ok(data.projects.every((project) => project.status === "proposal"));
});

test("conquistas só entram com data, categoria e fonte verificável", () => {
  for (const achievement of data.achievements) {
    assert.ok(achievement.date); assert.ok(achievement.category);
    assert.match(achievement.source, /^https:\/\//); assert.equal(achievement.status, "verified");
  }
});

test("avisos têm estados editoriais reconhecidos", () => {
  for (const notice of data.notices) assert.ok(["published", "archived"].includes(notice.status));
});

test("todas as páginas partilham navegação e identidade", () => {
  for (const path of pages) {
    const html = htmlPages[path];
    assert.match(html, /id="site-nav"/);
    assert.match(html, /assets\/eiffels-gambit-symbol\.webp/);
    assert.match(html, /styles\.css/);
    assert.match(html, /script\.js/);
    assert.match(html, /aria-label="Navegação principal"/);
  }
});

test("ligações internas apontam para páginas e âncoras existentes", () => {
  for (const [path, html] of Object.entries(htmlPages)) {
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https?:|mailto:|tel:|#|data:|javascript:)/i.test(href)) {
        if (href.startsWith("#")) assert.ok(ids.has(href.slice(1)), path+" "+href);
        continue;
      }
      const [localTarget, fragment] = href.split("#");
      const targetPath = localTarget.split("?")[0];
      if (!targetPath) continue;
      assert.ok(pages.includes(targetPath) || targetPath === "styles.css" || targetPath === "script.js" || targetPath.startsWith("assets/") || targetPath.startsWith("data/"), path+" "+href);
      if (fragment && pages.includes(targetPath)) {
        const targetIds = new Set([...htmlPages[targetPath].matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
        assert.ok(targetIds.has(fragment), path+" "+href);
      }
    }
  }
});

test("navegação acessível e movimento reduzido", () => {
  assert.match(css, /:focus-visible/); assert.match(css, /prefers-reduced-motion/);
  assert.match(js, /event\.key === "Escape"/); assert.match(js, /navigation\.inert/);
});

test("conteúdo dinâmico usa APIs DOM seguras", () => {
  assert.doesNotMatch(js, /innerHTML|outerHTML|document\.write\(|eval\(/);
  assert.match(js, /textContent/); assert.match(js, /createElement/);
});

test("identidade oficial utiliza preto, branco e verde-petróleo", () => {
  assert.match(css, /--forest:#00675D/);
  assert.match(css, /--forest-deep:#070A09/);
  assert.match(css, /--white:#FFFFFF/);
  assert.match(css, /--logo-serif:'Playfair Display'/);
  for (const path of pages) assert.match(htmlPages[path], /assets\/eiffels-gambit-symbol\.webp/);
});
