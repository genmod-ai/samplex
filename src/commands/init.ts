import pc from "picocolors";
import { loadProjectConfig, PROJECT_CONFIG_FILE, saveProjectConfig } from "../lib/config.js";
import { ownerText, siteOf, ownerOf, type OwnerOptions } from "../lib/organization.js";
import { plain } from "../lib/text.js";
import { assertSlug } from "../lib/validate.js";

export async function initCommand(
  options: { slug?: string; name?: string } & OwnerOptions,
): Promise<void> {
  try {
    init(options);
  } catch (error) {
    console.error(pc.red(error instanceof Error ? error.message : "Unknown error"));
    process.exit(1);
  }
}

function init(options: { slug?: string; name?: string } & OwnerOptions): void {
  const existing = loadProjectConfig();
  const changesOwner = options.org !== undefined || options.personal === true;

  if (!options.slug && !options.name && !changesOwner) {
    if (existing) {
      console.log(pc.bold(`Current ${PROJECT_CONFIG_FILE} config:`));
      if (existing.slug) console.log(`  slug: ${pc.cyan(plain(existing.slug))}`);
      if (existing.name) console.log(`  name: ${plain(existing.name)}`);
      if (existing.organizationId)
        console.log(`  organizationId: ${pc.cyan(plain(existing.organizationId))}`);
    } else {
      console.log(`No ${PROJECT_CONFIG_FILE} found in this directory.`);
      console.log(
        `Run ${pc.cyan("samplex init --slug <slug>")} to create one, or it will be created on first deploy.`,
      );
    }
    return;
  }

  const slug = options.slug ? options.slug.toLowerCase().trim() : undefined;
  if (slug !== undefined) assertSlug(slug);

  const organizationId = ownerOf(options, existing);
  const saved = siteOf(existing, organizationId);
  saveProjectConfig({ slug: slug || saved.slug, name: options.name || saved.name, organizationId });

  console.log(pc.green(`Saved ${PROJECT_CONFIG_FILE}`));
  if (slug) {
    console.log(`  slug: ${pc.cyan(slug)}`);
    if (saved.slug && saved.slug !== slug) {
      console.log(
        pc.yellow(`  (changed from "${plain(saved.slug)}" — next deploy will create a new site)`),
      );
    }
  }
  if (options.name) console.log(`  name: ${options.name}`);
  if (changesOwner) {
    console.log(`  sites go to ${pc.cyan(ownerText(organizationId))}`);
    if (existing?.slug && !saved.slug && !slug)
      console.log(
        pc.yellow(
          `  (removed the slug "${plain(existing.slug)}": it is a site of ${ownerText(existing.organizationId)})`,
        ),
      );
  }
}
