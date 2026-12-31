import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ---------------------------------------------------------------------------
// Module mocks — declared before the static import of deleteCommand so that
// Vitest's hoisting ensures mocks are in place when the module is loaded.
// ---------------------------------------------------------------------------

vi.mock("../../lib/api.js", () => ({
  rpc: vi.fn(),
}));

vi.mock("../../lib/config.js", () => ({
  loadProjectConfig: vi.fn(() => null),
}));

const { mockEnv } = vi.hoisted(() => ({
  mockEnv: {
    SAMPLEX_API_URL: "http://localhost:9999",
    SAMPLEX_LOG_LEVEL: "silent",
    SAMPLEX_API_KEY: "",
  },
}));

vi.mock("../../lib/env.js", () => ({
  env: mockEnv,
}));

// Shared spinner instance so tests can inspect calls after the command runs.
const spinner = {
  text: "",
  start: vi.fn(),
  setText: vi.fn((t: string) => {
    spinner.text = t;
  }),
  succeed: vi.fn(),
  fail: vi.fn(),
  stop: vi.fn(),
};

vi.mock("picospinner", () => ({
  Spinner: class {
    constructor() {
      return spinner;
    }
  },
}));

// ---------------------------------------------------------------------------
// Static imports (resolved after mocks are hoisted)
// ---------------------------------------------------------------------------

import { deleteCommand } from "../delete.js";
import { rpc } from "../../lib/api.js";
import { loadProjectConfig } from "../../lib/config.js";

const rpcMock = rpc as ReturnType<typeof vi.fn>;
const loadProjectConfigMock = loadProjectConfig as ReturnType<typeof vi.fn>;

// ---------------------------------------------------------------------------
// Test lifecycle
// ---------------------------------------------------------------------------

beforeEach(() => {
  // Reset shared spinner state
  spinner.text = "";
  spinner.start.mockReset();
  spinner.setText.mockReset().mockImplementation((t: string) => {
    spinner.text = t;
  });
  spinner.succeed.mockReset();
  spinner.fail.mockReset();
  spinner.stop.mockReset();

  vi.spyOn(process, "exit").mockImplementation((_code?: string | number | null | undefined) => {
    throw new Error("process.exit");
  });

  vi.clearAllMocks();
  loadProjectConfigMock.mockReturnValue(null);
  mockEnv.SAMPLEX_API_KEY = "";
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// 1. Default (no org context) — uses site.delete
// ---------------------------------------------------------------------------
describe("delete — no org context", () => {
  it("calls rpc with site.delete and slug", async () => {
    rpcMock.mockResolvedValue(undefined);

    await deleteCommand("my-site");

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure, input] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("site.delete");
    expect(input).toEqual({ slug: "my-site" });
  });
});

// ---------------------------------------------------------------------------
// 2. --org flag — uses orgSite.delete with organizationId and siteSlug
// ---------------------------------------------------------------------------
describe("delete — with --org flag", () => {
  it("calls rpc with orgSite.delete, organizationId, and siteSlug", async () => {
    rpcMock.mockResolvedValue(undefined);

    await deleteCommand("my-site", { org: "org-123" });

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure, input] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("orgSite.delete");
    expect(input).toEqual({ organizationId: "org-123", siteSlug: "my-site" });
  });
});

// ---------------------------------------------------------------------------
// 3. Org API key without the ID of the organization
// ---------------------------------------------------------------------------
describe("delete — with org API key", () => {
  it("stops with the solution when the key is an organization's and there is no ID", async () => {
    mockEnv.SAMPLEX_API_KEY = "org_test_key_abc";

    await expect(deleteCommand("my-site")).rejects.toThrow("process.exit");
    expect(spinner.fail).toHaveBeenCalledWith(expect.stringContaining("--org <organizationId>"));

    await expect(deleteCommand("my-site", { personal: true })).rejects.toThrow("process.exit");
    expect(spinner.fail).toHaveBeenLastCalledWith(
      expect.stringContaining("cannot use your personal account"),
    );
    expect(rpcMock).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// 4. Config organizationId — uses orgSite.delete
// ---------------------------------------------------------------------------
describe("delete — with config organizationId", () => {
  it("does not take the organization from the file: a delete says where", async () => {
    loadProjectConfigMock.mockReturnValue({ organizationId: "org-from-config" });
    rpcMock.mockResolvedValue(undefined);

    await expect(deleteCommand("my-site")).rejects.toThrow("process.exit");
    expect(spinner.fail).toHaveBeenCalledWith(expect.stringContaining("--org org-from-config"));
    expect(rpcMock).not.toHaveBeenCalled();

    await deleteCommand("my-site", { personal: true });
    expect(rpcMock).toHaveBeenLastCalledWith("site.delete", { slug: "my-site" });
    await deleteCommand("my-site", { org: "org-from-config" });
    expect(rpcMock).toHaveBeenLastCalledWith("orgSite.delete", {
      organizationId: "org-from-config",
      siteSlug: "my-site",
    });
  });

  it("refuses an empty --org, as from a variable that is not set", async () => {
    await expect(deleteCommand("my-site", { org: "" })).rejects.toThrow("process.exit");
    expect(rpcMock).not.toHaveBeenCalled();
  });
});
