import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./check-baseline-coverage.mjs", import.meta.url));

function check(t, { setup, modules = { demo: ["core"] } }) {
  const root = mkdtempSync(join(tmpdir(), "skills-coverage-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "setups"));
  const write = (file, text) => writeFileSync(join(root, "setups", file), text);
  write("_index.txt", "# slug|description\ndemo|Demo\n");
  write("demo.txt", setup);
  write("baseline-modules.json", JSON.stringify(modules));
  write(
    "baseline-required-skills.json",
    JSON.stringify({
      schema: "roundfix/baseline-required-skills/v1",
      modules: [{ module: "core", skills: ["alpha", "beta"] }],
    })
  );
  return spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
}

test("passes when a setup holds every required skill", t => {
  const result = check(t, { setup: "# Demo\nskills/00-setup/alpha\nskills/00-setup/beta\n" });
  assert.equal(result.status, 0, result.stderr);
});

test("fails and names the missing skill and module", t => {
  const result = check(t, { setup: "skills/00-setup/alpha\n" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Setup "demo" misses beta required by module "core"/);
});

test("fails when a setup declares no coverage", t => {
  const result = check(t, { setup: "skills/00-setup/alpha\n", modules: {} });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /not declared/);
});

test("fails when a declared module is absent from the contract", t => {
  const result = check(t, { setup: "skills/00-setup/alpha\n", modules: { demo: ["gone"] } });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /module "gone"/);
});
