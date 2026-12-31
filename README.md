<p align="center">
  <img src="https://sample.app/assets/sample-logo-white.jpg" alt="samplex" width="120" />
</p>

<h1 align="center">samplex</h1>

<p align="center">Deploy static sites to shareable preview URLs from the command line.</p>

## Why samplex?

- **One command to deploy** — no config files, no CI setup, no waiting
- **Instant preview URLs** — share a link before your PR is even open
- **Zero lock-in** — it's just static files on the edge

## Quick start

```bash
# Authenticate with your sample.app account
npx samplex login

# Deploy from your build output directory
npx samplex deploy ./dist
```

Works with any package manager:

```bash
npx samplex login        # npm
bunx samplex login       # bun
pnpm dlx samplex login   # pnpm
```

### Optional global install

```bash
npm install -g samplex    # or: bun install -g samplex / pnpm install -g samplex
```

## Commands

| Command                 | Description                              |
| ----------------------- | ---------------------------------------- |
| `samplex login`         | Authenticate via browser (OAuth2 + PKCE) |
| `samplex deploy [dir]`  | Deploy a directory to a preview URL      |
| `samplex list`          | List your deployed sites                 |
| `samplex delete <slug>` | Delete a site by slug                    |
| `samplex init`          | Initialize or view project config        |

## Project config

Running `samplex deploy` saves a `.samplex.config.json` in your project root so subsequent deploys update the same site. You can also set it manually:

```bash
samplex init --slug my-site --name "My Site"
```

## Options

- `--slug <slug>` — Set the site slug (used in the preview URL)
- `--name <name>` — Set a display name for the site
- `--org <organizationId>` — Use an organization, and not your personal account (`deploy`, `list`, `delete`, `init`)
- `--personal` — Use your personal account, and not the organization of the project
- `-v, --version` — Print the CLI version

## Organizations

Find the ID of your organization on its **Keys** page. Save it for the project:

```bash
samplex init --org <organizationId>
samplex deploy ./dist
```

`samplex deploy --org <organizationId>` also saves the ID. To delete a site of an
organization, always give `--org`.

`samplex deploy --personal` deploys to your personal account one time, and does not change the project config of an
organization. To update the same personal site again, add its slug: `--personal --slug <slug>`. To use your
personal account for the project again, run `samplex init --personal`.

A slug in the project config is for one account. When you deploy to a different account, `samplex` makes a new site. To
update an existing site there, add `--slug <slug>`.

In CI, set `SAMPLEX_API_KEY` to an organization API key with the permission to deploy. Give the ID and the slug, so that each run updates the same site:

```bash
npx samplex deploy ./dist --org <organizationId> --slug my-site
```

## How it works

1. Builds are archived as a `.tar.gz` with a SHA-256 integrity hash
2. Uploaded to sample.app via authenticated API
3. Served on a unique preview URL like `my-site--username.sample.app`, or `my-site--organization.sample.app`

## License

Apache-2.0 — made by [Genmod](https://sample.app)
