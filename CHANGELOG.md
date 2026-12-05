# Changelog

## [0.7.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.6.0...v0.7.0) (2026-12-05)


### Features

* add a fail-closed Dependabot policy with App-approved auto-merge ([#119](https://github.com/TzuH-Hsu/github-project-os/issues/119)) ([52a6fdc](https://github.com/TzuH-Hsu/github-project-os/commit/52a6fdcc952ef26887f9b2e91969543c22886abc))
* daily issue listing Dependabot pull requests stuck in auto-merge ([#131](https://github.com/TzuH-Hsu/github-project-os/issues/131)) ([9c874f2](https://github.com/TzuH-Hsu/github-project-os/commit/9c874f2bd517763fb468cca8fa2ae236a12be9ce))
* keep one issue open while the weekly maintenance check finds drift ([#129](https://github.com/TzuH-Hsu/github-project-os/issues/129)) ([c517296](https://github.com/TzuH-Hsu/github-project-os/commit/c5172962e3f6b45bca0a89fc5796c8e613ea87e3))
* list dependency updates in release notes under a deps type ([#132](https://github.com/TzuH-Hsu/github-project-os/issues/132)) ([dacbc7f](https://github.com/TzuH-Hsu/github-project-os/commit/dacbc7f8d2d66d9bcf4a9c8502f24d69e82109a1))
* opt-in daily grype scan of shipped images with a tracking issue ([#130](https://github.com/TzuH-Hsu/github-project-os/issues/130)) ([7d87898](https://github.com/TzuH-Hsu/github-project-os/commit/7d87898e7bd3f2cc2633c626f87eb5dc04cde1f7))


### Bug Fixes

* never run the Dependabot policy for GitHub Actions updates ([#128](https://github.com/TzuH-Hsu/github-project-os/issues/128)) ([fb02d65](https://github.com/TzuH-Hsu/github-project-os/commit/fb02d6581f4e0c0c44d626ad084ad7f683205e2d))
* turn off the Dependabot policy auto-merge with the App token ([#136](https://github.com/TzuH-Hsu/github-project-os/issues/136)) ([8dc09d2](https://github.com/TzuH-Hsu/github-project-os/commit/8dc09d269617fcd4b09ff83e83b2cd2f0d396eea))


### Dependencies

* bump actions/setup-node from 7.0.0 to 7.1.0 in the actions group across 1 directory ([#115](https://github.com/TzuH-Hsu/github-project-os/issues/115)) ([99edd5c](https://github.com/TzuH-Hsu/github-project-os/commit/99edd5c12f9136686b3cfdaadf2ca6eb6a553e8f))

## [0.6.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.8...v0.6.0) (2026-09-29)


### Features

* check-tool-versions reads adopter-owned pins from an optional scripts/tool-pins.extra ([#112](https://github.com/TzuH-Hsu/github-project-os/issues/112)) ([5e37f0b](https://github.com/TzuH-Hsu/github-project-os/commit/5e37f0bdc6da82297a3ac4be3e19c1bd5a8f65bc))
* pr-lint asks GitHub which issues a PR closes instead of parsing Markdown ([#113](https://github.com/TzuH-Hsu/github-project-os/issues/113)) ([02b4138](https://github.com/TzuH-Hsu/github-project-os/commit/02b41385410ba0db355fb97192db396d3fe6e896))

## [0.5.8](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.7...v0.5.8) (2026-09-28)


### Documentation

* licensing.md scopes the MIT header to the template's scripts, not all of scripts/ ([#109](https://github.com/TzuH-Hsu/github-project-os/issues/109)) ([27c0e9b](https://github.com/TzuH-Hsu/github-project-os/commit/27c0e9b47c4797bbdb4799ca3f6ad897e77ec9bc))

## [0.5.7](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.6...v0.5.7) (2026-09-28)


### Bug Fixes

* pr-lint ignores Closes lines GitHub renders as code — indented blocks, CRLF fences, quoted fences ([#96](https://github.com/TzuH-Hsu/github-project-os/issues/96)) ([516ada1](https://github.com/TzuH-Hsu/github-project-os/commit/516ada1fdd93103ad33590fccbaf7712883c9db9))
* pr-lint skips closed pull requests and reports a deleted issue as a lint problem ([#98](https://github.com/TzuH-Hsu/github-project-os/issues/98)) ([c35b709](https://github.com/TzuH-Hsu/github-project-os/commit/c35b709eaf233a3210dfc01598d75a6f2e5e2871))

## [0.5.6](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.5...v0.5.6) (2026-09-26)


### Documentation

* a Release-As footer must be the squash commit's last line; set it with gh pr merge --body-file ([#93](https://github.com/TzuH-Hsu/github-project-os/issues/93)) ([8d13426](https://github.com/TzuH-Hsu/github-project-os/commit/8d1342606820ca837a808a029b39bd9e3b198b7b))

## [0.5.5](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.4...v0.5.5) (2026-09-25)


### Bug Fixes

* the check scripts' torn-upgrade messages point at the upstream upgrading guide ([#85](https://github.com/TzuH-Hsu/github-project-os/issues/85)) ([f96d1c5](https://github.com/TzuH-Hsu/github-project-os/commit/f96d1c56a9b853f38c6d5e815ffc2f4e543de1e7))

## [0.5.4](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.3...v0.5.4) (2026-09-21)


### Bug Fixes

* the labeler syncs only the label families whose heading is in the body ([#79](https://github.com/TzuH-Hsu/github-project-os/issues/79)) ([ee2984f](https://github.com/TzuH-Hsu/github-project-os/commit/ee2984f077a46a26c9a21c37674b0a1000911644))

## [0.5.3](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.2...v0.5.3) (2026-09-21)


### Bug Fixes

* the PR lint can read the linked issue on a private repository ([#76](https://github.com/TzuH-Hsu/github-project-os/issues/76)) ([7eb2dc0](https://github.com/TzuH-Hsu/github-project-os/commit/7eb2dc00f92cca6e8be210e9cbdf83f7f9b1dcb4))

## [0.5.2](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.1...v0.5.2) (2026-09-16)


### Documentation

* hidden commit types ship no release; refactor is one of them ([#71](https://github.com/TzuH-Hsu/github-project-os/issues/71)) ([819ce60](https://github.com/TzuH-Hsu/github-project-os/commit/819ce6057dbd1fa459ffbfd200c2aca861e50cec))

## [0.5.1](https://github.com/TzuH-Hsu/github-project-os/compare/v0.5.0...v0.5.1) (2026-09-16)


### Bug Fixes

* the labeler test no longer assumes area:ci exists in the repository's labels.yml ([#67](https://github.com/TzuH-Hsu/github-project-os/issues/67)) ([eafbfd6](https://github.com/TzuH-Hsu/github-project-os/commit/eafbfd60a9ac3fa9b15d1ac8834d34d61f5b6608))

## [0.5.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.4.1...v0.5.0) (2026-09-16)


### Features

* issue labeler logic moves to scripts/issue-labeler.js with a durable test ([#63](https://github.com/TzuH-Hsu/github-project-os/issues/63)) ([f464cfb](https://github.com/TzuH-Hsu/github-project-os/commit/f464cfb0b3feb7e99fc33b0da742dfdf10a20691))

## [0.4.1](https://github.com/TzuH-Hsu/github-project-os/compare/v0.4.0...v0.4.1) (2026-09-16)


### Bug Fixes

* de-template empties CHANGELOG.md instead of seeding it ([#57](https://github.com/TzuH-Hsu/github-project-os/issues/57)) ([86d505f](https://github.com/TzuH-Hsu/github-project-os/commit/86d505f4c7a52aecf3ec8a5effab0e1fb5d87aac))

## [0.4.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.3.1...v0.4.0) (2026-09-15)


### Features

* make check fails when the issue forms or the labeler disagree with labels.yml ([#50](https://github.com/TzuH-Hsu/github-project-os/issues/50)) ([22cc535](https://github.com/TzuH-Hsu/github-project-os/commit/22cc53521264e5371e5e94fc4956a1196804c58e))


### Bug Fixes

* issue labeler reads the area:* allowlist from labels.yml instead of a hardcoded list ([#48](https://github.com/TzuH-Hsu/github-project-os/issues/48)) ([3371cd1](https://github.com/TzuH-Hsu/github-project-os/commit/3371cd11ac375df7992f10ed0db29126faa62ee3))

## [0.3.1](https://github.com/TzuH-Hsu/github-project-os/compare/v0.3.0...v0.3.1) (2026-09-15)


### Bug Fixes

* phase 2 probes GraphQL so personal accounts are reported as lacking native issue types ([#43](https://github.com/TzuH-Hsu/github-project-os/issues/43)) ([d16f465](https://github.com/TzuH-Hsu/github-project-os/commit/d16f4657e57a3ef894d3bfa07a162169a1ff16f8))

## [0.3.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.2.0...v0.3.0) (2026-09-15)


### Features

* bootstrap phase 6 reports and offers repository security settings ([#27](https://github.com/TzuH-Hsu/github-project-os/issues/27)) ([8a62e5c](https://github.com/TzuH-Hsu/github-project-os/commit/8a62e5c0595133ed478276b2beb35c5268aa9922))
* bootstrap phase 9 requires an explicit licence choice ([#29](https://github.com/TzuH-Hsu/github-project-os/issues/29)) ([9465360](https://github.com/TzuH-Hsu/github-project-os/commit/9465360ec5b5a9d2359f33392311750558aed7c9))
* retire the agent-ok and by-agent label mechanism ([#37](https://github.com/TzuH-Hsu/github-project-os/issues/37)) ([bd8258d](https://github.com/TzuH-Hsu/github-project-os/commit/bd8258db4eb28f04516b0fbd7fa742fdccb9fbe8)), closes [#36](https://github.com/TzuH-Hsu/github-project-os/issues/36)
* runner selection moves to the RUNNER_LABELS repository variable ([#32](https://github.com/TzuH-Hsu/github-project-os/issues/32)) ([02542da](https://github.com/TzuH-Hsu/github-project-os/commit/02542da1ee049c805e3acdc949de9887393aa7aa))
* ship the coarse-Type fallback labels as a commented-out opt-in ([#34](https://github.com/TzuH-Hsu/github-project-os/issues/34)) ([4d06dc1](https://github.com/TzuH-Hsu/github-project-os/commit/4d06dc1dbdeda07b644ed49659da6561c7cbab85))


### Bug Fixes

* bootstrap phase 5 sets four repository settings left at GitHub defaults ([#25](https://github.com/TzuH-Hsu/github-project-os/issues/25)) ([91bb54a](https://github.com/TzuH-Hsu/github-project-os/commit/91bb54a66ce86c1dd9796a899f18e0db2bca4c12)), closes [#24](https://github.com/TzuH-Hsu/github-project-os/issues/24)
* pin adopters' first release to v0.1.0 with initial-version ([#39](https://github.com/TzuH-Hsu/github-project-os/issues/39)) ([06662a5](https://github.com/TzuH-Hsu/github-project-os/commit/06662a5605ccfeee28215a5dfa1c92b20bea7dbb)), closes [#38](https://github.com/TzuH-Hsu/github-project-os/issues/38)
* stop the issue labeler stripping hand-added type:* labels ([#20](https://github.com/TzuH-Hsu/github-project-os/issues/20)) ([61b4cc3](https://github.com/TzuH-Hsu/github-project-os/commit/61b4cc3eb45c2038c275177a6ede7121389365f1))

## [0.2.0](https://github.com/TzuH-Hsu/github-project-os/compare/v0.1.0...v0.2.0) (2026-07-04)


### Features

* bootstrap sets Project Status options via GraphQL on newly created projects ([#6](https://github.com/TzuH-Hsu/github-project-os/issues/6)) ([515f78a](https://github.com/TzuH-Hsu/github-project-os/commit/515f78ab646bd2644b80c4a0b69d09fc12e9fa58))

## 0.1.0 (2026-07-03)


### Features

* idempotent bootstrap script (labels, project, settings, ruleset, de-template) ([79c71d8](https://github.com/TzuH-Hsu/github-project-os/commit/79c71d8c4a0bc25fc54de8da6855dd8622dbf6c2))
* issue forms, PR template, CODEOWNERS, dependabot, branch ruleset ([f315fe3](https://github.com/TzuH-Hsu/github-project-os/commit/f315fe301a38905effc7b587c9113428bcbd0e70))
* metadata single-home contract and declarative labels ([241d071](https://github.com/TzuH-Hsu/github-project-os/commit/241d0717c5d8495520747e6d46d40730483bd9d7))
* repo self-consistency checks (skills index, local-md hygiene) ([6457f87](https://github.com/TzuH-Hsu/github-project-os/commit/6457f8725512df0335ab601c2e28484f68dbbe1e))
* skills knowledge system (15 skills, catalog, AGENTS.md index) ([6ab52bd](https://github.com/TzuH-Hsu/github-project-os/commit/6ab52bd2224f6d46df0327688929fe2cf4624126))


### Bug Fixes

* bootstrap autorelease prune exclusion, gh api 404 detection, personal-account type docs ([0f912c0](https://github.com/TzuH-Hsu/github-project-os/commit/0f912c0c5ebb0a6bb7aa39aa6c185f4f0bc640ed))
