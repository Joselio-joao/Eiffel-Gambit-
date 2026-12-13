import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const data = JSON.parse(await read("../data/clube.json"));
const html = await read("../index.html");
const css = await read("../styles.css");
const js = await read("../script.js");

test("registos públicos têm identificadores únicos e campos completos", () => {
  for (const key of ["projects", "milestones", "achievements", "goals", "notices"]) {
    assert.ok(Array.isArray(data[key]), key);
    const ids = data[key].map((item) => item.id);
    assert.equal(new Set(ids).size, ids.length, "IDs duplicados em " + key);
    for (const item of data[key]) {
      assert.ok(item.id);
      assert.ok(item.title);
      assert.ok(item.description);
    }
  }
});

test("propostas não são confundidas com projectos concluídos", () => {
  for (const project of data.projects) assert.ok(["proposal", "active", "completed", "paused"].includes(project.status));
  assert.ok(data.projects.every((project) => project.status === "proposal"));
});

test("conquistas só entram com data, categoria e fonte verificável", () => {
  for (const achievement of data.achievements) {
    assert.ok(achievement.date);
    assert.ok(achievement.category);
    assert.match(achievement.source, /^https:\/\//);
    assert.equal(achievement.status, "verified");
  }
});

test("avisos têm estados editoriais reconhecidos", () => {
  for (const notice of data.notices) assert.ok(["published", "archived"].includes(notice.status));
});

test("todas as ligações internas apontam para uma secção existente", () => {
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]));
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(target), target);
});

test("a navegação lateral inclui foco visível e movimento reduzido", () => {
  assert.match(html, /aria-label="Navegação principal"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(js, /event\.key === "Escape"/);
  assert.match(js, /navigation\.inert/);
});

test("conteúdo dinâmico não é injectado como HTML", () => {
  assert.doesNotMatch(js, /innerHTML|outerHTML|document\.write\(|eval\(/);
  assert.match(js, /textContent/);
  assert.match(js, /createElement/);
});
