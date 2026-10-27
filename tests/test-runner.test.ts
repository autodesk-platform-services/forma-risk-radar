import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const projectRoot = process.cwd();
const runner = path.join(projectRoot, "scripts", "run-tests.mjs");

function runFixture(directory: string) {
  return spawnSync(process.execPath, [runner, directory], {
    cwd: projectRoot,
    encoding: "utf8",
    timeout: 30_000,
  });
}

test("the test runner rejects an empty test directory", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "risk-radar-empty-tests-"));
  try {
    await writeFile(path.join(directory, "ignored.ts"), "throw new Error('not a test');\n");
    const result = runFixture(directory);
    assert.ifError(result.error);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /No test files found/u);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("the test runner finds nested TypeScript tests and preserves server conditions in paths with spaces", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "risk radar test fixtures "));
  try {
    const nested = path.join(directory, "nested tests");
    await mkdir(nested);
    await writeFile(path.join(directory, "ignored.ts"), "throw new Error('not a test');\n");
    await writeFile(path.join(nested, "conditions.test.ts"), `
      import assert from "node:assert/strict";
      import { createRequire } from "node:module";
      import test from "node:test";
      import { pathToFileURL } from "node:url";
      const resolveFromProject = createRequire(${JSON.stringify(path.join(projectRoot, "package.json"))});
      test("fixture executes with TypeScript and the react-server condition", async () => {
        const value: number = 42;
        assert.equal(value, 42);
        assert.ok(process.execArgv.includes("--conditions=react-server"));
        assert.ok(process.execArgv.includes("tsx"));
        await import(pathToFileURL(resolveFromProject.resolve("server-only")).href);
      });
    `);
    const result = runFixture(directory);
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /fixture executes with TypeScript/u);
    assert.match(result.stdout, /tests 1/u);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("the test runner propagates failed test exit status", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "risk-radar-failing-tests-"));
  try {
    await writeFile(path.join(directory, "failure.test.ts"), `
      import assert from "node:assert/strict";
      import test from "node:test";
      test("fixture failure is visible", () => assert.fail("intentional runner regression fixture"));
    `);
    const result = runFixture(directory);
    assert.ifError(result.error);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /intentional runner regression fixture/u);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
