import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// ---------------------------------------------------------------------------
// Module mocks — declared before the static import of listCommand so that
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

// ---------------------------------------------------------------------------
// Static imports (resolved after mocks are hoisted)
// ---------------------------------------------------------------------------

import { listCommand } from "../list.js";
import { rpc } from "../../lib/api.js";
import { loadProjectConfig } from "../../lib/config.js";

const rpcMock = rpc as ReturnType<typeof vi.fn>;
const loadProjectConfigMock = loadProjectConfig as ReturnType<typeof vi.fn>;

// ---------------------------------------------------------------------------
// Test lifecycle
// ---------------------------------------------------------------------------

const SAMPLE_SITES = [
  { siteSlug: "my-site", bundleSizeBytes: 1024, viewCount: 10, status: "active" },
];

beforeEach(() => {
  vi.clearAllMocks();
  loadProjectConfigMock.mockReturnValue(null);
  mockEnv.SAMPLEX_API_KEY = "";

  vi.spyOn(process, "exit").mockImplementation((_code?: string | number | null | undefined) => {
    throw new Error("process.exit");
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// 1. Default (no org context) — uses site.list
// ---------------------------------------------------------------------------
describe("list — no org context", () => {
  it("calls rpc with site.list when no org context is present", async () => {
    rpcMock.mockResolvedValue(SAMPLE_SITES);

    await listCommand();

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("site.list");
  });
});

// ---------------------------------------------------------------------------
// 2. --org flag — uses orgSite.list with organizationId
// ---------------------------------------------------------------------------
describe("list — with --org flag", () => {
  it("calls rpc with orgSite.list and organizationId when --org is set", async () => {
    rpcMock.mockResolvedValue(SAMPLE_SITES);

    await listCommand({ org: "org-123" });

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure, input] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("orgSite.list");
    expect(input).toEqual({ organizationId: "org-123" });
  });
});

// ---------------------------------------------------------------------------
// 3. Org API key — uses orgSite.list without explicit organizationId
// ---------------------------------------------------------------------------
describe("list — with org API key", () => {
  it("calls rpc with orgSite.list when API key starts with org_", async () => {
    mockEnv.SAMPLEX_API_KEY = "org_test_key_abc";
    rpcMock.mockResolvedValue(SAMPLE_SITES);

    await listCommand();

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure, input] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("orgSite.list");
    // Server resolves org from key; no explicit organizationId
    expect(input).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// 4. Config organizationId — uses orgSite.list with organizationId
// ---------------------------------------------------------------------------
describe("list — with config organizationId", () => {
  it("calls rpc with orgSite.list when config has organizationId", async () => {
    loadProjectConfigMock.mockReturnValue({ organizationId: "org-from-config" });
    rpcMock.mockResolvedValue(SAMPLE_SITES);

    await listCommand();

    expect(rpcMock).toHaveBeenCalledOnce();
    const [procedure, input] = rpcMock.mock.calls[0]!;
    expect(procedure).toBe("orgSite.list");
    expect(input).toEqual({ organizationId: "org-from-config" });
  });
});
