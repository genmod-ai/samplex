import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, expect, it } from "vitest";

// The program itself: the command tests replace the spinner, and so cannot see that an error is printed.
const dir = mkdtempSync(join(tmpdir(), "samplex-program-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function run(...args: string[]) {
  const { status, stdout, stderr } = spawnSync(
    "bun",
    [join(import.meta.dirname, "../index.ts"), ...args],
    { cwd: dir, encoding: "utf8", env: { ...process.env, SAMPLEX_API_KEY: "org_x" } },
  );
  return { status, text: stdout + stderr };
}

it.each(["deploy", "list", "delete", "init"])("%s can select the owner of the site", (command) => {
  const { text } = run(command, "--help");
  expect(text).toContain("--org <organizationId>");
  expect(text).toContain("--personal");
});

it("prints why it stops before a deploy", () => {
  writeFileSync(join(dir, "index.html"), "hello");
  for (const [args, reason] of [
    [["./nope"], "Directory not found: ./nope"],
    [[], "No output directory found"],
    [["."], "--org <organizationId>"],
    [[".", "--org", ""], "--org must have the ID"],
    [[".", "--org", "a", "--slug", "A"], 'Invalid slug "A"'],
  ] as const) {
    const { status, text } = run("deploy", ...args);
    expect(text).toContain(reason);
    expect(status).toBe(1);
  }
});
