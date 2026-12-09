import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rolldown } from "rolldown";
import { expect, it } from "vitest";
import { findCaseFiles } from "../src/check-test-cases.ts";

const caseDir = path.resolve(import.meta.dirname, "../package-side-effects/test-cases");
const cases = findCaseFiles(caseDir).map((file) => path.relative(caseDir, file));

function run(entry: string): string[] {
  const output = execFileSync(process.execPath, [entry], { encoding: "utf8" });
  return output === "" ? [] : output.replace(/\r?\n$/, "").split(/\r?\n/);
}

it.each(cases)("%s preserves an allowed trace", async (file) => {
  const md = fs.readFileSync(path.join(caseDir, file), "utf8").replaceAll("\r\n", "\n");
  const [files, output] = md.split("\n## Expected output\n");
  const expected = output?.trim().match(/^```json\n([\s\S]*?)\n```$/);
  if (!expected) throw new Error("Expected a JSON block under Expected output");
  const { esm, alsoAllowed = [] } = JSON.parse(expected[1]);
  expect(Array.isArray(alsoAllowed)).toBe(true);
  const traces = [esm, ...alsoAllowed];
  for (const lines of traces) {
    expect(Array.isArray(lines) && lines.every((line) => typeof line === "string")).toBe(true);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "package-side-effects-"));
  try {
    for (const [, relative, source] of files.matchAll(
      /^```(?:js|json) ([^\n]+)\n([\s\S]*?)\n```$/gm,
    )) {
      const dest = path.resolve(dir, relative);
      expect(dest.startsWith(dir + path.sep)).toBe(true);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.writeFileSync(dest, source, { flag: "wx" });
    }
    const entry = path.join(dir, "app.mjs");
    expect(run(entry)).toEqual(esm);
    const build = await rolldown({ input: entry });
    try {
      const bundle = path.join(dir, "bundle.mjs");
      await build.write({ file: bundle, format: "esm" });
      expect(traces).toContainEqual(run(bundle));
    } finally {
      await build.close();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
