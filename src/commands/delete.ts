import pc from "picocolors";
import { Spinner } from "picospinner";
import { rpc } from "../lib/api.js";
import { loadProjectConfig } from "../lib/config.js";
import { organizationFor, ownerText, type OwnerOptions } from "../lib/organization.js";
import { plain } from "../lib/text.js";

export async function deleteCommand(slug: string, options?: OwnerOptions): Promise<void> {
  const spinner = new Spinner(`Deleting site ${slug}...`);
  spinner.start();

  try {
    const config = loadProjectConfig();
    const organizationId = organizationFor(options, config);
    // A delete cannot be undone, and the same slug can be in the two places.
    if (organizationId && options?.org === undefined)
      throw new Error(
        `This project is for ${ownerText(organizationId)}. To delete its site, add --org ${plain(organizationId)}. ` +
          "To delete a site of your personal account, add --personal.",
      );

    if (organizationId) {
      await rpc("orgSite.delete", { organizationId, siteSlug: slug });
    } else {
      await rpc("site.delete", { slug });
    }
    spinner.succeed(pc.green(`Site ${pc.bold(slug)} of ${ownerText(organizationId)} deleted.`));
  } catch (error) {
    spinner.fail(`Delete failed: ${error instanceof Error ? error.message : "Unknown error"}`);
    process.exit(1);
  }
}
