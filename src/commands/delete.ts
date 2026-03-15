import pc from "picocolors";
import { Spinner } from "picospinner";
import { rpc } from "../lib/api.js";
import { loadProjectConfig } from "../lib/config.js";
import { env } from "../lib/env.js";

export async function deleteCommand(slug: string, options?: { org?: string }): Promise<void> {
  const spinner = new Spinner(`Deleting site ${slug}...`);
  spinner.start();

  try {
    const projectConfig = loadProjectConfig();
    const orgId = options?.org || projectConfig?.organizationId;
    const isOrgApiKey = env.SAMPLEX_API_KEY?.startsWith("org_");
    const isOrgContext = orgId || isOrgApiKey;

    if (isOrgContext) {
      await rpc("orgSite.delete", { organizationId: orgId, siteSlug: slug });
    } else {
      await rpc("site.delete", { slug });
    }
    spinner.succeed(pc.green(`Site ${pc.bold(slug)} deleted.`));
  } catch (error) {
    spinner.fail(`Delete failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    process.exit(1);
  }
}
