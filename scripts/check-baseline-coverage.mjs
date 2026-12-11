#!/usr/bin/env node

// Fails when a setup preset misses a skill that the Roundfix Baseline requires.
// setups/baseline-modules.json lists the Baseline modules each preset covers;
// setups/baseline-required-skills.json is the vendored copy of the contract
// Roundfix publishes (`roundfix baseline skills list --format json`). Offline.

import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

const SCHEMA = "roundfix/baseline-required-skills/v1";
const setupsDir = join(process.cwd(), "setups");
const read = file => readFileSync(join(setupsDir, file), "utf8");
const entries = file =>
  read(file)
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#"));

const contract = JSON.parse(read("baseline-required-skills.json"));
const coverage = JSON.parse(read("baseline-modules.json"));
const errors = [];

if (contract.schema !== SCHEMA) {
  errors.push(
    `baseline-required-skills.json has schema "${contract.schema}", expected "${SCHEMA}".`
  );
}

const required = new Map((contract.modules ?? []).map(({ module, skills }) => [module, skills]));
const setups = entries("_index.txt").map(line => line.split("|")[0]);

for (const slug of Object.keys(coverage)) {
  if (!setups.includes(slug)) errors.push(`baseline-modules.json names unknown setup "${slug}".`);
}

for (const slug of setups) {
  if (!coverage[slug]) {
    errors.push(`Setup "${slug}" is not declared in baseline-modules.json (use [] for none).`);
    continue;
  }
  const installed = new Set(entries(`${slug}.txt`).map(path => basename(path)));
  for (const module of coverage[slug]) {
    if (!required.has(module)) {
      errors.push(`Setup "${slug}" covers module "${module}", which the contract does not list.`);
      continue;
    }
    const missing = required.get(module).filter(skill => !installed.has(skill));
    if (missing.length) {
      errors.push(`Setup "${slug}" misses ${missing.join(", ")} required by module "${module}".`);
    }
  }
}

if (errors.length) {
  console.error(`Baseline coverage failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Baseline coverage holds for ${setups.length} setup(s).`);
