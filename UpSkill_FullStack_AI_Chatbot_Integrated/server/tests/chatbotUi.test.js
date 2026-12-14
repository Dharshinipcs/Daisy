// Source-level UI wiring checks (the project does not include a browser test runner).
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Ask AI is wired to the shared chatbot from the homepage before Login and from the shared header", async () => {
  const [home, header, app] = await Promise.all([
    read("../../src/pages/Home.jsx"), read("../../src/components/Header.jsx"), read("../../src/App.jsx"),
  ]);
  assert.match(home, /className="btn btn-outline upskill-ask-ai" onClick=\{openChat\}/);
  assert.ok(home.indexOf("upskill-ask-ai") < home.indexOf('hash: "login"'));
  assert.match(header, /className="upskill-ask-ai" onClick=\{openChat\}/);
  assert.match(app, /<Chatbot\s*\/>/);
  assert.match(app, /<ChatbotProvider>/);
});

test("chatbot supports overlay close, close button, Escape, message input and session persistence", async () => {
  const ui = await read("../../src/components/chatbot/Chatbot.jsx");
  const css = await read("../../src/components/chatbot/chatbot.css");
  assert.match(ui, /onClick=\{closeChat\}/); // outside-click overlay and close control
  assert.match(ui, /e\.key === "Escape"/);
  assert.match(ui, /sessionStorage\.setItem/);
  assert.match(ui, /Ask about courses or enrollment/);
  assert.match(ui, /e\.key === "Enter" && !e\.shiftKey/);
  assert.match(ui, /sending\.current/);
  assert.match(css, /width:min\(460px,90vw\)/);
  assert.match(css, /@media\(max-width:600px\)/);
});
