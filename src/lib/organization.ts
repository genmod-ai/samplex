import type { ProjectConfig } from "./config.js";
import { env } from "./env.js";
import { plain } from "./text.js";

export interface OwnerOptions {
  org?: string;
  personal?: boolean;
}

/**
 * The ID of the organization that `--org` or `--personal` selects, else the one in the project's config.
 * Undefined is the personal account.
 */
export function ownerOf(
  options: OwnerOptions | undefined,
  config: ProjectConfig | null,
): string | undefined {
  if (options?.org === undefined) return options?.personal ? undefined : config?.organizationId;
  // An unset variable in a script must not select a different account.
  if (options.org.trim() === "") throw new Error("--org must have the ID of an organization.");
  if (options.personal) throw new Error("Use --org or --personal, and not the two together.");
  return options.org.trim();
}

/** `ownerOf` for a command that calls the server, which refuses some keys with an unclear error. */
export function organizationFor(
  options: OwnerOptions | undefined,
  config: ProjectConfig | null,
): string | undefined {
  const id = ownerOf(options, config);
  if (!id && env.SAMPLEX_API_KEY?.startsWith("org_")) {
    throw new Error(
      options?.personal
        ? "SAMPLEX_API_KEY is an organization API key. It cannot use your personal account."
        : "SAMPLEX_API_KEY is an organization API key. Add the ID of the organization: --org <organizationId>. " +
            "Find the ID on the Keys page of the organization.",
    );
  }
  return id;
}

/** The slug and name in the config are those of a site of one owner, and not of the same slug elsewhere. */
export function siteOf(
  config: ProjectConfig | null,
  organizationId: string | undefined,
): Pick<ProjectConfig, "slug" | "name"> {
  if (!config || config.organizationId !== organizationId) return {};
  return { slug: config.slug, name: config.name };
}

export const ownerText = (organizationId: string | undefined) =>
  organizationId ? `organization ${plain(organizationId)}` : "your personal account";
