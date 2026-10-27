import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import path from "node:path";

async function discoverTests(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await discoverTests(filename));
    } else if (entry.isFile() && entry.name.endsWith(".test.ts")) {
      files.push(filename);
    }
  }
  return files;
}

async function main() {
  // Explicit directories also let runner regression tests use isolated fixtures.
  const directories = process.argv.length > 2 ? process.argv.slice(2) : ["tests"];
  const files = new Set();
  for (const directory of directories) {
    for (const filename of await discoverTests(path.resolve(directory))) {
      files.add(filename);
    }
  }
  if (files.size === 0) {
    throw new Error(`No test files found in: ${directories.join(", ")}`);
  }

  // This is a new test session, including when regression fixtures invoke us
  // from another test. Node otherwise skips the run as a recursive test call.
  const environment = { ...process.env };
  delete environment.NODE_TEST_CONTEXT;
  const child = spawn(process.execPath, [
    "--conditions=react-server",
    "--import", "tsx",
    "--test",
    ...[...files].sort(),
  ], { stdio: "inherit", shell: false, env: environment });

  child.on("error", (error) => {
    console.error(`Unable to start tests: ${error.message}`);
    process.exitCode = 1;
  });
  child.on("exit", (code, signal) => {
    if (signal) console.error(`Test process terminated by ${signal}.`);
    process.exitCode = code ?? 1;
  });
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
