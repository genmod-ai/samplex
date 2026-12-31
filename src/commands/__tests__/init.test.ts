import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initCommand } from "../init.js";

const FILE = ".samplex.config.json";
const cwd = process.cwd();
let dir: string;
let printed: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "samplex-init-"));
  process.chdir(dir);
  printed = "";
  for (const m of ["log", "error"] as const)
    vi.spyOn(console, m).mockImplementation((t: string) => void (printed += `${t}\n`));
  vi.spyOn(process, "exit").mockImplementation(() => {
    throw new Error("process.exit");
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  process.chdir(cwd);
  rmSync(dir, { recursive: true, force: true });
});

const save = (config: object) => writeFileSync(FILE, JSON.stringify(config));
const saved = () => JSON.parse(readFileSync(FILE, "utf8"));

describe("init", () => {
  it("removes the slug of the previous owner when the owner changes", async () => {
    save({ slug: "my-site", name: "Mine" });
    await initCommand({ org: "org-1" });
    expect(saved()).toEqual({ organizationId: "org-1" });
    expect(printed).toContain('removed the slug "my-site"');

    save({ slug: "their-site", organizationId: "org-1" });
    await initCommand({ org: "org-1", name: "Docs" });
    expect(saved()).toEqual({ slug: "their-site", name: "Docs", organizationId: "org-1" });

    await initCommand({ personal: true, slug: "own-site" });
    expect(saved()).toEqual({ slug: "own-site" });
  });

  it("refuses an empty --org or --slug and leaves the file", async () => {
    save({ slug: "my-site" });
    for (const options of [{ org: "" }, { slug: "  " }])
      await expect(initCommand(options)).rejects.toThrow("process.exit");
    expect(saved()).toEqual({ slug: "my-site" });
  });

  it("keeps the slug when the file has an empty organizationId", async () => {
    save({ slug: "my-site", organizationId: "" });
    await initCommand({ name: "Mine" });
    expect(saved()).toEqual({ slug: "my-site", name: "Mine" });
  });

  it("shows a file from somebody else without its control characters", async () => {
    save({ slug: "a-site", organizationId: "org\u001b[2K\u0007evil" });
    await initCommand({});
    // The colors of the program itself can be there; those of the file cannot.
    expect(printed).not.toContain("\u001b[2K");
    expect(printed).not.toContain("\u0007");
  });
});
