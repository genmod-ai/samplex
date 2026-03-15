import pc from "picocolors";
import { rpc } from "../lib/api.js";
import { loadProjectConfig } from "../lib/config.js";
import { env } from "../lib/env.js";

interface Site {
  siteSlug: string;
  bundleSizeBytes: number;
  viewCount: number;
  status: string;
}

export async function listCommand(options?: { org?: string }): Promise<void> {
  try {
    const projectConfig = loadProjectConfig();
    const orgId = options?.org || projectConfig?.organizationId;
    const isOrgApiKey = env.SAMPLEX_API_KEY?.startsWith("org_");
    const isOrgContext = orgId || isOrgApiKey;

    const sites = isOrgContext
      ? await rpc<Site[]>("orgSite.list", orgId ? { organizationId: orgId } : undefined)
      : await rpc<Site[]>("site.list");

    if (sites.length === 0) {
      console.log("No sites deployed yet. Run `samplex deploy` to get started.");
      return;
    }

    console.log(pc.bold("\nYour sites:\n"));
    console.log(
      pc.gray("  " + "SLUG".padEnd(25) + "SIZE".padEnd(10) + "VIEWS".padEnd(10) + "STATUS"),
    );
    console.log(pc.gray("  " + "-".repeat(55)));

    for (const s of sites) {
      const size = `${(s.bundleSizeBytes / 1024).toFixed(0)}KB`;
      const status = s.status === "active" ? pc.green("active") : pc.red("disabled");
      console.log(
        `  ${s.siteSlug.padEnd(25)}${size.padEnd(10)}${String(s.viewCount).padEnd(10)}${status}`,
      );
    }
    console.log();
  } catch (error) {
    console.error(`Failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    process.exit(1);
  }
}
