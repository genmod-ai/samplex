# Changelog

## [0.1.8](https://github.com/genmod-ai/samplex/compare/0.1.7...0.1.8) (2027-01-02)


### Bug Fixes

* keep a login working after its first refresh ([#7](https://github.com/genmod-ai/samplex/issues/7)) ([4eb5a9c](https://github.com/genmod-ai/samplex/commit/4eb5a9cc1c7075e64d89b16c262fe370a8425ca9))

## [0.1.7](https://github.com/genmod-ai/samplex/compare/0.1.6...0.1.7) (2026-12-31)


### Features

* deploy, list and delete the sites of an organization ([#5](https://github.com/genmod-ai/samplex/issues/5)) ([e8f1750](https://github.com/genmod-ai/samplex/commit/e8f17501d89a35711e62fe502027e6b10f20b2d7))

## [0.1.6](https://github.com/genmod-ai/samplex/compare/0.1.5...0.1.6) (2026-03-15)


### Features

* support SAMPLEX_API_KEY for CI/CD authentication ([82d6de7](https://github.com/genmod-ai/samplex/commit/82d6de7bc577f2807ca1283f6cfda2af19072089))


### Bug Fixes

* add 5-minute timeout to login callback server ([faea5b4](https://github.com/genmod-ai/samplex/commit/faea5b46861b634adf19ed621b7baab3e072c082))
* add engines field and prepublishOnly build guard ([6e1c845](https://github.com/genmod-ai/samplex/commit/6e1c845ebd095d2510ed0ca3d37dfd5ea35a713d))
* add non-null assertion to fix TS2532 in login test ([b2b81b8](https://github.com/genmod-ai/samplex/commit/b2b81b8382424f82edc0faadc526ea200bfce79b))
* harden auth, deploy, and config with bug fixes and rename smpx to samplex ([bd6bf4d](https://github.com/genmod-ai/samplex/commit/bd6bf4d481cc11bf2e5b9bc3399197caffd2cd62))
* refactor fetch calls to a common http lib ([5492ed9](https://github.com/genmod-ai/samplex/commit/5492ed9f6ea1dc84bd43d324c2daa75eb56e4d04))
* resolve HTML import type error with allowArbitraryExtensions ([b14e25a](https://github.com/genmod-ai/samplex/commit/b14e25a00732500cb8c142d1f1f809205be42a26))
* show auth URL as fallback when browser fails to open ([0527def](https://github.com/genmod-ai/samplex/commit/0527defbecdf034a57b726899b2f87d48e122038))
* skip symlinks in deploy walkDir to prevent link traversal ([549a630](https://github.com/genmod-ai/samplex/commit/549a630313c7e90733501d390c2d6d057b5873a6))


### Code Refactoring

* migrate bundler from tsup to tsdown ([a2325e7](https://github.com/genmod-ai/samplex/commit/a2325e761a8cb7693d167bcba44a35d2468d40be))
* replace chalk/ora with picocolors/picospinner ([901f73b](https://github.com/genmod-ai/samplex/commit/901f73bddebc42509aba561b9318fbd804686589))

## [0.1.5](https://github.com/genmod-ai/samplex/compare/samplex-v0.1.4...samplex-v0.1.5) (2026-03-13)


### Bug Fixes

* add 5-minute timeout to login callback server ([faea5b4](https://github.com/genmod-ai/samplex/commit/faea5b46861b634adf19ed621b7baab3e072c082))
* add engines field and prepublishOnly build guard ([6e1c845](https://github.com/genmod-ai/samplex/commit/6e1c845ebd095d2510ed0ca3d37dfd5ea35a713d))
* add non-null assertion to fix TS2532 in login test ([b2b81b8](https://github.com/genmod-ai/samplex/commit/b2b81b8382424f82edc0faadc526ea200bfce79b))
* harden auth, deploy, and config with bug fixes and rename smpx to samplex ([bd6bf4d](https://github.com/genmod-ai/samplex/commit/bd6bf4d481cc11bf2e5b9bc3399197caffd2cd62))
* refactor fetch calls to a common http lib ([5492ed9](https://github.com/genmod-ai/samplex/commit/5492ed9f6ea1dc84bd43d324c2daa75eb56e4d04))
* resolve HTML import type error with allowArbitraryExtensions ([b14e25a](https://github.com/genmod-ai/samplex/commit/b14e25a00732500cb8c142d1f1f809205be42a26))
* show auth URL as fallback when browser fails to open ([0527def](https://github.com/genmod-ai/samplex/commit/0527defbecdf034a57b726899b2f87d48e122038))
* skip symlinks in deploy walkDir to prevent link traversal ([549a630](https://github.com/genmod-ai/samplex/commit/549a630313c7e90733501d390c2d6d057b5873a6))


### Code Refactoring

* migrate bundler from tsup to tsdown ([a2325e7](https://github.com/genmod-ai/samplex/commit/a2325e761a8cb7693d167bcba44a35d2468d40be))
* replace chalk/ora with picocolors/picospinner ([901f73b](https://github.com/genmod-ai/samplex/commit/901f73bddebc42509aba561b9318fbd804686589))
