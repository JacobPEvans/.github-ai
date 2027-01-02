# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [4.29.0](https://github.com/JacobPEvans/.github-ai/compare/v4.28.0...v4.29.0) (2027-01-02)


### Bug Fixes

* **runner-image:** install acl, which the Codex action needs to drop sudo ([#537](https://github.com/JacobPEvans/.github-ai/issues/537)) ([9e161a2](https://github.com/JacobPEvans/.github-ai/commit/9e161a2f2c426f316d149dd409cb334ce34c79c6))

## [4.28.0](https://github.com/JacobPEvans/.github-ai/compare/v4.27.0...v4.28.0) (2026-12-31)


### Bug Fixes

* **pr-reconcile:** turn auto-merge off on release requests on hold ([#535](https://github.com/JacobPEvans/.github-ai/issues/535)) ([8181c8b](https://github.com/JacobPEvans/.github-ai/commit/8181c8b857071060c529f176243af05dcff19ea1))


### CI

* report the Merge Gate on every pull request ([#533](https://github.com/JacobPEvans/.github-ai/issues/533)) ([2919b17](https://github.com/JacobPEvans/.github-ai/commit/2919b176de2333a33882be984b01e070c32f7f26))

## [4.27.0](https://github.com/JacobPEvans/.github-ai/compare/v4.26.0...v4.27.0) (2026-12-28)


### Bug Fixes

* **pr-reconcile:** run a check again that GitHub never started ([#531](https://github.com/JacobPEvans/.github-ai/issues/531)) ([c049442](https://github.com/JacobPEvans/.github-ai/commit/c04944283c88ddf06b51b5bf0ddc868c2c30f118))

## [4.26.0](https://github.com/JacobPEvans/.github-ai/compare/v4.25.0...v4.26.0) (2026-12-27)


### Features

* **pr-reconcile:** reconcile one repository on demand ([#529](https://github.com/JacobPEvans/.github-ai/issues/529)) ([d2f7461](https://github.com/JacobPEvans/.github-ai/commit/d2f7461a7e811c70b757b0da011f077168cfa443))

## [4.25.0](https://github.com/JacobPEvans/.github-ai/compare/v4.24.0...v4.25.0) (2026-12-27)


### Bug Fixes

* **ci:** mint the PR reconcile tokens from the installed App ([#527](https://github.com/JacobPEvans/.github-ai/issues/527)) ([67015fb](https://github.com/JacobPEvans/.github-ai/commit/67015fb7172a27341b8c4efd9b9ce50bbcd10017))

## [4.24.0](https://github.com/JacobPEvans/.github-ai/compare/v4.23.0...v4.24.0) (2026-12-27)


### Bug Fixes

* **ci:** mint the PR reconcile tokens from the merge App ([#512](https://github.com/JacobPEvans/.github-ai/issues/512)) ([0431a68](https://github.com/JacobPEvans/.github-ai/commit/0431a688f5d572676bddbcc3a9a9c65ace7ecd7c))

## [4.23.0](https://github.com/JacobPEvans/.github-ai/compare/v4.22.0...v4.23.0) (2026-12-26)


### CI

* run the AI checks of all private repositories on our own runners ([#524](https://github.com/JacobPEvans/.github-ai/issues/524)) ([aae87bc](https://github.com/JacobPEvans/.github-ai/commit/aae87bc27158cda5415b085e2e343ae0866b6674))

## [4.22.0](https://github.com/JacobPEvans/.github-ai/compare/v4.21.0...v4.22.0) (2026-12-25)


### Bug Fixes

* **ci:** use own runners only for owners whose runner group admits them ([#521](https://github.com/JacobPEvans/.github-ai/issues/521)) ([6edb9a3](https://github.com/JacobPEvans/.github-ai/commit/6edb9a3d9123008cba3288b67192091046fb9fe0))

## [4.21.0](https://github.com/JacobPEvans/.github-ai/compare/v4.20.0...v4.21.0) (2026-12-25)


### Bug Fixes

* **scope-classify:** run the classifier through uv ([#519](https://github.com/JacobPEvans/.github-ai/issues/519)) ([87cea10](https://github.com/JacobPEvans/.github-ai/commit/87cea1019aebd1b57e981eec8937412e1e46d3d6))

## [4.20.0](https://github.com/JacobPEvans/.github-ai/compare/v4.19.0...v4.20.0) (2026-12-25)


### Bug Fixes

* **ci:** run the control jobs of private repositories on our own runners ([#518](https://github.com/JacobPEvans/.github-ai/issues/518)) ([3bf338b](https://github.com/JacobPEvans/.github-ai/commit/3bf338b8560ad12d6f4a30f007598fba7dbb08fe))
* **pr-reconcile:** leave coding loop branches to the loop ([#516](https://github.com/JacobPEvans/.github-ai/issues/516)) ([fdb8c0a](https://github.com/JacobPEvans/.github-ai/commit/fdb8c0ae29e4baac752324a6ca41e156eed76dbb))

## [4.19.0](https://github.com/JacobPEvans/.github-ai/compare/v4.18.0...v4.19.0) (2026-12-25)


### Features

* **ci:** remove the shared agent jobs nobody uses ([#515](https://github.com/JacobPEvans/.github-ai/issues/515)) ([3435e59](https://github.com/JacobPEvans/.github-ai/commit/3435e59ec73dc7bf28b76eaa7a3ba6fb8b37b618))


### Bug Fixes

* **ci:** remove workflows that nothing uses ([#513](https://github.com/JacobPEvans/.github-ai/issues/513)) ([8d329f3](https://github.com/JacobPEvans/.github-ai/commit/8d329f3b91d93d94715b37bb570278516fb3d7e6))

## [4.18.0](https://github.com/JacobPEvans/.github-ai/compare/v4.17.0...v4.18.0) (2026-12-24)


### Features

* **ci:** let the thread resolver use its own account ([#508](https://github.com/JacobPEvans/.github-ai/issues/508)) ([b17ed49](https://github.com/JacobPEvans/.github-ai/commit/b17ed49aaf4cfb122e7b03cb04aa27b949334883))
* **openhands:** publish repair commits that GitHub signs ([#511](https://github.com/JacobPEvans/.github-ai/issues/511)) ([e59a9ff](https://github.com/JacobPEvans/.github-ai/commit/e59a9fff70e9088dc0d8608d2e14ff91b95c4990))


### Bug Fixes

* **pr-reconcile:** sweep several repositories at once ([#509](https://github.com/JacobPEvans/.github-ai/issues/509)) ([d35a863](https://github.com/JacobPEvans/.github-ai/commit/d35a863f41200a1651b4a8785cc5e9f1e6c35e35))

## [4.17.0](https://github.com/JacobPEvans/.github-ai/compare/v4.16.0...v4.17.0) (2026-12-24)


### Features

* **openhands:** repair pull requests only as the OpenHands App ([#503](https://github.com/JacobPEvans/.github-ai/issues/503)) ([602720b](https://github.com/JacobPEvans/.github-ai/commit/602720b92a2dd90fd891bc6cf2171b901a65295a))
* **pr-agent:** request changes when a time limit is raised ([#500](https://github.com/JacobPEvans/.github-ai/issues/500)) ([e201e77](https://github.com/JacobPEvans/.github-ai/commit/e201e776f0a0d7e00ecf7f152997242bf3929da6))
* **review:** let review jobs use their own account ([#505](https://github.com/JacobPEvans/.github-ai/issues/505)) ([42c10a1](https://github.com/JacobPEvans/.github-ai/commit/42c10a1c644e198044fb73f8399ac26878c12977))


### Bug Fixes

* **ci:** set job limits from measured times ([#499](https://github.com/JacobPEvans/.github-ai/issues/499)) ([0d8e55c](https://github.com/JacobPEvans/.github-ai/commit/0d8e55cddb406b1e16d62714790bb8d1c59ae239))
* **openhands:** require each finding as a line comment ([#506](https://github.com/JacobPEvans/.github-ai/issues/506)) ([46fe457](https://github.com/JacobPEvans/.github-ai/commit/46fe45702e1231fcbed27f65493dadbc84efaf53))

## [4.16.0](https://github.com/JacobPEvans/.github-ai/compare/v4.15.0...v4.16.0) (2026-12-23)


### Bug Fixes

* **pr-agent:** let the performance review reach its model and never fail its check ([#497](https://github.com/JacobPEvans/.github-ai/issues/497)) ([4961454](https://github.com/JacobPEvans/.github-ai/commit/49614544beb83ee22f066834d3a4696712961579))

## [4.15.0](https://github.com/JacobPEvans/.github-ai/compare/v4.14.0...v4.15.0) (2026-12-23)


### Features

* **pr-agent:** ask in a second job whether a change can run faster ([#495](https://github.com/JacobPEvans/.github-ai/issues/495)) ([4eab146](https://github.com/JacobPEvans/.github-ai/commit/4eab1469c183143f86fa0e9bdc0342da63c9bbc4))

## [4.14.0](https://github.com/JacobPEvans/.github-ai/compare/v4.13.0...v4.14.0) (2026-12-23)


### Bug Fixes

* **policy-gate:** require every security check in a verdict ([#492](https://github.com/JacobPEvans/.github-ai/issues/492)) ([53f2e0e](https://github.com/JacobPEvans/.github-ai/commit/53f2e0ebbf7ed774407e2e068b7e179b292b33bf))
* **size-gate:** leave deleted files out of the count ([#494](https://github.com/JacobPEvans/.github-ai/issues/494)) ([df66c4b](https://github.com/JacobPEvans/.github-ai/commit/df66c4b90fea41e702022bb428142cda97854a30))

## [4.13.0](https://github.com/JacobPEvans/.github-ai/compare/v4.12.0...v4.13.0) (2026-12-23)


### Features

* **policy-gate:** review weakened checks with the pull request text ([#490](https://github.com/JacobPEvans/.github-ai/issues/490)) ([e7422a7](https://github.com/JacobPEvans/.github-ai/commit/e7422a7599d51e7ce24d3550b749ab39e69ce934))

## [4.12.0](https://github.com/JacobPEvans/.github-ai/compare/v4.11.0...v4.12.0) (2026-12-23)


### Features

* **openhands:** use the tools of the runner image ([#469](https://github.com/JacobPEvans/.github-ai/issues/469)) ([98b80c0](https://github.com/JacobPEvans/.github-ai/commit/98b80c0199e8ed306f0d0cd7f41d7a235b6d63a8))

## [4.11.0](https://github.com/JacobPEvans/.github-ai/compare/v4.10.0...v4.11.0) (2026-12-23)


### CI

* **tests:** run the unit tests on every pull request ([#484](https://github.com/JacobPEvans/.github-ai/issues/484)) ([d7dc34f](https://github.com/JacobPEvans/.github-ai/commit/d7dc34f322b64ea7ba634ee98887af129670c0d3))

## [4.10.0](https://github.com/JacobPEvans/.github-ai/compare/v4.9.0...v4.10.0) (2026-12-23)


### Features

* **runner-image:** add bun ([#480](https://github.com/JacobPEvans/.github-ai/issues/480)) ([754bed9](https://github.com/JacobPEvans/.github-ai/commit/754bed9008ce500dc26abe744ae4a3c25b5ae0d5))

## [4.9.0](https://github.com/JacobPEvans/.github-ai/compare/v4.8.0...v4.9.0) (2026-12-23)


### Bug Fixes

* **pr-reconcile:** leave a major Renovate update to a person ([#477](https://github.com/JacobPEvans/.github-ai/issues/477)) ([1f225eb](https://github.com/JacobPEvans/.github-ai/commit/1f225ebfe4163d2ee5510ab6e306da1ae8ced7f3))
* **pr-reconcile:** merge the base in only for a check the base passes ([#476](https://github.com/JacobPEvans/.github-ai/issues/476)) ([d3405d8](https://github.com/JacobPEvans/.github-ai/commit/d3405d808e730c9b4fd95677b1e40e3f3b95ca76))

## [4.8.0](https://github.com/JacobPEvans/.github-ai/compare/v4.7.0...v4.8.0) (2026-12-22)


### Features

* **runner-image:** add Python 3.14 and the pinned actions ([#474](https://github.com/JacobPEvans/.github-ai/issues/474)) ([9500f6f](https://github.com/JacobPEvans/.github-ai/commit/9500f6f453e41a9af976812dc0a62a1f283ee3eb))


### Bug Fixes

* mask the secret store address in job logs ([#472](https://github.com/JacobPEvans/.github-ai/issues/472)) ([7bf411d](https://github.com/JacobPEvans/.github-ai/commit/7bf411d0dc80e1c464ba445fa2e0988d430d9dc7))
* **run-ai-agent:** mask the router host in job logs ([cadbde0](https://github.com/JacobPEvans/.github-ai/commit/cadbde08cc22f28d26a608649b76a7db805832b7))
* **run-ai-agent:** register derived values as masks ([#475](https://github.com/JacobPEvans/.github-ai/issues/475)) ([cadbde0](https://github.com/JacobPEvans/.github-ai/commit/cadbde08cc22f28d26a608649b76a7db805832b7))

## [4.7.0](https://github.com/JacobPEvans/.github-ai/compare/v4.6.0...v4.7.0) (2026-12-22)


### Features

* **openhands:** request the repository-scoped write role ([#454](https://github.com/JacobPEvans/.github-ai/issues/454)) ([d4d958a](https://github.com/JacobPEvans/.github-ai/commit/d4d958a72d59516928a2b1408913db7e3ac87e42))
* **policy-gate:** prove each semantic gap and complete the description ([#470](https://github.com/JacobPEvans/.github-ai/issues/470)) ([2222f40](https://github.com/JacobPEvans/.github-ai/commit/2222f40bb03a194d7af081be45d4819bf97bdf41))
* **runner:** build one runner image with the tools of the review jobs ([#467](https://github.com/JacobPEvans/.github-ai/issues/467)) ([5f97f13](https://github.com/JacobPEvans/.github-ai/commit/5f97f1359ab1ff92a93f5089de999636b3a93c2b))


### Bug Fixes

* **runner-image:** add envsubst and node ([#471](https://github.com/JacobPEvans/.github-ai/issues/471)) ([dea378b](https://github.com/JacobPEvans/.github-ai/commit/dea378b4a8965bf08e81791777cc1bb161e57ba0))


### CI

* **learning-gate:** start the gate by hand ([#468](https://github.com/JacobPEvans/.github-ai/issues/468)) ([5a297fc](https://github.com/JacobPEvans/.github-ai/commit/5a297fc6cdfc5063d3ef6134dc7d75e682a0c050))

## [4.6.0](https://github.com/JacobPEvans/.github-ai/compare/v4.5.0...v4.6.0) (2026-12-22)


### Features

* **policy-gate:** review and publish a verdict in one job ([#464](https://github.com/JacobPEvans/.github-ai/issues/464)) ([a96aee2](https://github.com/JacobPEvans/.github-ai/commit/a96aee26639d18ffa347278416e38e5cecf1ebc7))

## [4.5.0](https://github.com/JacobPEvans/.github-ai/compare/v4.4.0...v4.5.0) (2026-12-22)


### Bug Fixes

* **ai-merge-gate:** judge every review so the check can be required ([#460](https://github.com/JacobPEvans/.github-ai/issues/460)) ([aa02414](https://github.com/JacobPEvans/.github-ai/commit/aa024144ec1041a9d9c57d7c3c00cd5083c019d6))
* **gateway:** retry failed model requests, then fail the check ([#455](https://github.com/JacobPEvans/.github-ai/issues/455)) ([2676160](https://github.com/JacobPEvans/.github-ai/commit/267616097d24f46690a76e3f625878a54183e15d))
* **openhands-review:** dismiss superseded change requests ([#458](https://github.com/JacobPEvans/.github-ai/issues/458)) ([7dba1d9](https://github.com/JacobPEvans/.github-ai/commit/7dba1d9f412d30f69f5f24ba916934ded87b3aad))
* **openhands-review:** start a second attempt inside the time limit ([#463](https://github.com/JacobPEvans/.github-ai/issues/463)) ([8772a2d](https://github.com/JacobPEvans/.github-ai/commit/8772a2dc39234b0619624f8e9b84cc1ca81d4edc))
* **pr-reconcile:** re-run failed checks once before a fix ([#462](https://github.com/JacobPEvans/.github-ai/issues/462)) ([d6e2d39](https://github.com/JacobPEvans/.github-ai/commit/d6e2d39e5e4a3190da9cc5fae8fe92908908150f))
* **pr-size-gate:** don't count installed skill folders ([#461](https://github.com/JacobPEvans/.github-ai/issues/461)) ([f203497](https://github.com/JacobPEvans/.github-ai/commit/f20349751fe6d8dd1f0bd0729a27b92c865f3703))
* **rubric-verdict:** put the pull request text after the diff ([#456](https://github.com/JacobPEvans/.github-ai/issues/456)) ([19254e0](https://github.com/JacobPEvans/.github-ai/commit/19254e0e618ac69b47cd7daed5ef655f4965f57d))

## [4.4.0](https://github.com/JacobPEvans/.github-ai/compare/v4.3.0...v4.4.0) (2026-12-21)


### Bug Fixes

* **ci:** validate immutable action pin without fixing its version ([#449](https://github.com/JacobPEvans/.github-ai/issues/449)) ([23fca91](https://github.com/JacobPEvans/.github-ai/commit/23fca91bd9c72f01b56dae475e88a9f79293043f))
* **merge-gate:** keep fork pull requests on hosted runners ([#447](https://github.com/JacobPEvans/.github-ai/issues/447)) ([57c062a](https://github.com/JacobPEvans/.github-ai/commit/57c062a9f54289cc55c60b9d5541bb50319644e1))
* **pr-reconcile:** prevent merging coding-agent pull requests ([#452](https://github.com/JacobPEvans/.github-ai/issues/452)) ([f4055b1](https://github.com/JacobPEvans/.github-ai/commit/f4055b12da9b34fb0afd68ead89bc6b27c9bc264))

## [4.3.0](https://github.com/JacobPEvans/.github-ai/compare/v4.2.0...v4.3.0) (2026-12-19)


### Bug Fixes

* **ci:** align the pin policy docs and the baseline example with the v4 tag ([#442](https://github.com/JacobPEvans/.github-ai/issues/442)) ([a0c329a](https://github.com/JacobPEvans/.github-ai/commit/a0c329a256e68ec94116743fc0be8d51abb99984))
* **docs:** keep one copy of the pin policy and point the consumer examples at v4 ([#444](https://github.com/JacobPEvans/.github-ai/issues/444)) ([b875cde](https://github.com/JacobPEvans/.github-ai/commit/b875cdefd7947c9f979c05fe349d53fc55c58c0d))
* **docs:** pin template checkout to v7 SHA ([#445](https://github.com/JacobPEvans/.github-ai/issues/445)) ([08395ee](https://github.com/JacobPEvans/.github-ai/commit/08395ee8aff883b3ebd31497f5b007d9416ddae0))

## [4.2.0](https://github.com/JacobPEvans/.github-ai/compare/v4.1.0...v4.2.0) (2026-12-19)


### Features

* **ci:** add a workflow baseline lint ([#439](https://github.com/JacobPEvans/.github-ai/issues/439)) ([42def98](https://github.com/JacobPEvans/.github-ai/commit/42def98d066a6df14d1af5b2167ebfbe60a6600f))


### Bug Fixes

* **ci:** read the live pull request text in the policy gate review ([#438](https://github.com/JacobPEvans/.github-ai/issues/438)) ([aade54b](https://github.com/JacobPEvans/.github-ai/commit/aade54b9c89f447c9a54963db68e87df66429496))
* **ci:** retry the OpenHands review when it posts no review ([#441](https://github.com/JacobPEvans/.github-ai/issues/441)) ([87ded94](https://github.com/JacobPEvans/.github-ai/commit/87ded946abb2c74b8fcf9d051abbd0e091cb59a6))
* **ci:** sweep review threads only in repositories this owner holds ([#437](https://github.com/JacobPEvans/.github-ai/issues/437)) ([bdefa96](https://github.com/JacobPEvans/.github-ai/commit/bdefa9630e38d4c43a7f0af17f219ec180aedd13))

## [4.1.0](https://github.com/JacobPEvans/.github-ai/compare/v4.0.0...v4.1.0) (2026-12-15)


### Bug Fixes

* **pr-size-gate:** do not count generated changelogs ([#435](https://github.com/JacobPEvans/.github-ai/issues/435)) ([8cd3d07](https://github.com/JacobPEvans/.github-ai/commit/8cd3d07ace3ab0a020b5d64d1d8cd36829366107))

## [4.0.0](https://github.com/JacobPEvans/.github-ai/compare/v2.107.0...v4.0.0) (2026-12-07)


### ⚠ BREAKING CHANGES

* **fixers:** forward the old fixer workflows to openhands-pr-fix ([#428](https://github.com/JacobPEvans/.github-ai/issues/428))

### Features

* **fixers:** forward the old fixer workflows to openhands-pr-fix ([#428](https://github.com/JacobPEvans/.github-ai/issues/428)) ([bc2cb18](https://github.com/JacobPEvans/.github-ai/commit/bc2cb1896b96f2dede819b609587252ff040a01a))
* **pr-agent:** opt-in merge verdict that fails on changes_required ([#430](https://github.com/JacobPEvans/.github-ai/issues/430)) ([cccb3da](https://github.com/JacobPEvans/.github-ai/commit/cccb3daa9b0ea106494769f63ece8465978c968f))


### Bug Fixes

* **fixers:** report a merged pull request as merged ([#433](https://github.com/JacobPEvans/.github-ai/issues/433)) ([ee08f87](https://github.com/JacobPEvans/.github-ai/commit/ee08f87c2164155657b59893da0fbf119683e284))
* **fixers:** request the identity token for the running repository's owner ([#432](https://github.com/JacobPEvans/.github-ai/issues/432)) ([3d92a0b](https://github.com/JacobPEvans/.github-ai/commit/3d92a0b352a72fdba189c5949d19df5a5131808c))

## [2.107.0](https://github.com/JacobPEvans/.github-ai/compare/v2.106.0...v2.107.0) (2026-12-07)


### Bug Fixes

* **ai-merge-gate:** ignore label events that cannot change a verdict ([#427](https://github.com/JacobPEvans/.github-ai/issues/427)) ([3cba467](https://github.com/JacobPEvans/.github-ai/commit/3cba46792d9ccd7246ab378ecf6f81767bfeae35))

## [2.106.0](https://github.com/JacobPEvans/.github-ai/compare/v2.105.0...v2.106.0) (2026-12-06)


### Features

* **workflows:** add the reusable pull request fix workflow ([#426](https://github.com/JacobPEvans/.github-ai/issues/426)) ([97a5d6e](https://github.com/JacobPEvans/.github-ai/commit/97a5d6e31766823cd1dff77326d751fa30785f61))


### Bug Fixes

* **ai-merge-gate:** stop policy and final gate jobs in a cancelled run ([#425](https://github.com/JacobPEvans/.github-ai/issues/425)) ([ec31445](https://github.com/JacobPEvans/.github-ai/commit/ec31445140aa1feab67c833a1e5fe700328009ee))
* **docs-drift:** collapse a burst of merges into one run per branch ([#423](https://github.com/JacobPEvans/.github-ai/issues/423)) ([dfd3cf0](https://github.com/JacobPEvans/.github-ai/commit/dfd3cf015e54384e6e92edd0cfb94169700e974a))

## [2.105.0](https://github.com/JacobPEvans/.github-ai/compare/v2.104.0...v2.105.0) (2026-12-06)


### Bug Fixes

* **run-ai-agent:** check out ai-assistant-instructions at floating v1 ([#421](https://github.com/JacobPEvans/.github-ai/issues/421)) ([6eab260](https://github.com/JacobPEvans/.github-ai/commit/6eab260fcfd0a2e35c1205405b5b97d6c95adcc5))

## [2.104.0](https://github.com/JacobPEvans/.github-ai/compare/v2.103.0...v2.104.0) (2026-12-06)


### CI

* **ai-merge-gate:** skip every job on pull request close ([#419](https://github.com/JacobPEvans/.github-ai/issues/419)) ([6b34411](https://github.com/JacobPEvans/.github-ai/commit/6b344119bdc28d01c2aef33751b86cd7cd7c260a))

## [2.103.0](https://github.com/JacobPEvans/.github-ai/compare/v2.102.0...v2.103.0) (2026-12-06)


### Features

* **pr-agent:** assume the review aliases' 65536-token input window ([#416](https://github.com/JacobPEvans/.github-ai/issues/416)) ([fb91cb3](https://github.com/JacobPEvans/.github-ai/commit/fb91cb38736953173da20c5b51d3189740741b6d))


### CI

* run the API-only control jobs on hosted runners ([#417](https://github.com/JacobPEvans/.github-ai/issues/417)) ([b350422](https://github.com/JacobPEvans/.github-ai/commit/b350422d2007413e98f2924a15b60765f09c2615))

## [2.102.0](https://github.com/JacobPEvans/.github-ai/compare/v2.101.0...v2.102.0) (2026-12-06)


### Bug Fixes

* **policy-gate:** close the verdict check in the publish action ([#414](https://github.com/JacobPEvans/.github-ai/issues/414)) ([2b82e08](https://github.com/JacobPEvans/.github-ai/commit/2b82e081f4b05dbf89a650e0d59ab9d06e55fbd9))

## [2.101.0](https://github.com/JacobPEvans/.github-ai/compare/v2.100.0...v2.101.0) (2026-12-05)


### Performance

* **openhands-review:** cache uv installs on every runner ([#409](https://github.com/JacobPEvans/.github-ai/issues/409)) ([4cd4d36](https://github.com/JacobPEvans/.github-ai/commit/4cd4d367848c8537746bcf634eea4d6b14e47603))

## [2.100.0](https://github.com/JacobPEvans/.github-ai/compare/v2.99.0...v2.100.0) (2026-12-05)


### Bug Fixes

* follow the prompt catalog major version tag ([#407](https://github.com/JacobPEvans/.github-ai/issues/407)) ([08a5792](https://github.com/JacobPEvans/.github-ai/commit/08a5792e36ea8b0277b3ee70df0aeebd97986c24))
* narrow the grants of the thread resolver and the post-merge suite ([#403](https://github.com/JacobPEvans/.github-ai/issues/403)) ([142fc07](https://github.com/JacobPEvans/.github-ai/commit/142fc073bde47ba441fea1166eb8c6f3035be628))

## [2.99.0](https://github.com/JacobPEvans/.github-ai/compare/v2.98.0...v2.99.0) (2026-12-05)


### Bug Fixes

* **openhands-review:** set up Python and the SDK with uv ([#401](https://github.com/JacobPEvans/.github-ai/issues/401)) ([08b0b57](https://github.com/JacobPEvans/.github-ai/commit/08b0b57322d970e37879c856102dc603bf8e5953))

## [2.98.0](https://github.com/JacobPEvans/.github-ai/compare/v2.97.0...v2.98.0) (2026-12-05)


### Bug Fixes

* **pr-size:** skip the size gate on promote/&lt;version&gt; promotions ([#399](https://github.com/JacobPEvans/.github-ai/issues/399)) ([d88cbcc](https://github.com/JacobPEvans/.github-ai/commit/d88cbcc7bc8a733b1eebd19ca141f05a5a5c5b11))

## [2.97.0](https://github.com/JacobPEvans/.github-ai/compare/v2.96.0...v2.97.0) (2026-12-01)


### Bug Fixes

* **pr-reconcile:** treat the update app on a renovate branch as Renovate ([#395](https://github.com/JacobPEvans/.github-ai/issues/395)) ([1139ac3](https://github.com/JacobPEvans/.github-ai/commit/1139ac32bf9e5fbd1c06707f193eac528ada90b4))

## [2.96.0](https://github.com/JacobPEvans/.github-ai/compare/v2.95.0...v2.96.0) (2026-11-28)


### Features

* **pr-reconcile:** batch releases by holding release PRs for four hours ([#392](https://github.com/JacobPEvans/.github-ai/issues/392)) ([021a3b1](https://github.com/JacobPEvans/.github-ai/commit/021a3b16eac9f5a669bd975149a4019dd94e3e96))

## [2.95.0](https://github.com/JacobPEvans/.github-ai/compare/v2.94.0...v2.95.0) (2026-11-28)


### Bug Fixes

* **pr-reconcile:** treat promote/&lt;version&gt; heads as the promotion ([#390](https://github.com/JacobPEvans/.github-ai/issues/390)) ([4b01d29](https://github.com/JacobPEvans/.github-ai/commit/4b01d292efe1f1d9d3daa9b8e7196ccbfd4dceba))

## [2.94.0](https://github.com/JacobPEvans/.github-ai/compare/v2.93.0...v2.94.0) (2026-11-28)


### Bug Fixes

* **openhands-review:** run the reviewer on Python 3.14 ([#388](https://github.com/JacobPEvans/.github-ai/issues/388)) ([5c06a88](https://github.com/JacobPEvans/.github-ai/commit/5c06a8807d2698dcb263e7bc5e21645f70e70556))

## [2.93.0](https://github.com/JacobPEvans/.github-ai/compare/v2.92.0...v2.93.0) (2026-11-28)


### Bug Fixes

* **checkout-prompts:** pin the prompt catalog at v1.154.1 ([#386](https://github.com/JacobPEvans/.github-ai/issues/386)) ([29bf334](https://github.com/JacobPEvans/.github-ai/commit/29bf3340f2393ee94e0409f151f013b029cc62be))

## [2.92.0](https://github.com/JacobPEvans/.github-ai/compare/v2.91.0...v2.92.0) (2026-11-28)


### Bug Fixes

* **checkout-prompts:** pin the prompt catalog at v1.150.0 ([#382](https://github.com/JacobPEvans/.github-ai/issues/382)) ([bcd4b87](https://github.com/JacobPEvans/.github-ai/commit/bcd4b8768dc28eb0b6c01b4ed4f3210a8d5df04e))

## [2.91.0](https://github.com/JacobPEvans/.github-ai/compare/v2.90.0...v2.91.0) (2026-11-28)


### Bug Fixes

* **openhands-review:** let the SDK pin lmnr ([#380](https://github.com/JacobPEvans/.github-ai/issues/380)) ([6f5ee09](https://github.com/JacobPEvans/.github-ai/commit/6f5ee099144f2d2d494fa8df725751deee39c29c))

## [2.90.0](https://github.com/JacobPEvans/.github-ai/compare/v2.89.0...v2.90.0) (2026-11-28)


### Bug Fixes

* **checkout-prompts:** release the prompt catalog pin at v1.148.0 ([#378](https://github.com/JacobPEvans/.github-ai/issues/378)) ([2d7dd2c](https://github.com/JacobPEvans/.github-ai/commit/2d7dd2c6ccd063e0b8c298d27a84c58d4c742c7d))

## [2.89.0](https://github.com/JacobPEvans/.github-ai/compare/v2.88.0...v2.89.0) (2026-11-28)


### Features

* **cc-code-simplifier:** let the caller choose the agent and router role ([#374](https://github.com/JacobPEvans/.github-ai/issues/374)) ([85b85b7](https://github.com/JacobPEvans/.github-ai/commit/85b85b7b9e5aa32690a682befb2572d4fd2dd878))

## [2.88.0](https://github.com/JacobPEvans/.github-ai/compare/v2.87.0...v2.88.0) (2026-11-28)


### Features

* **openhands-review:** add the OpenHands pull request review workflow ([#373](https://github.com/JacobPEvans/.github-ai/issues/373)) ([186c24f](https://github.com/JacobPEvans/.github-ai/commit/186c24fff9ef3f077a14dba79cb1635ff5474960))

## [2.87.0](https://github.com/JacobPEvans/.github-ai/compare/v2.86.0...v2.87.0) (2026-11-26)


### Bug Fixes

* **pr-size:** skip the size gate on develop-to-main promotions ([#365](https://github.com/JacobPEvans/.github-ai/issues/365)) ([2f7a86e](https://github.com/JacobPEvans/.github-ai/commit/2f7a86e36471f271fc185786eacc250875cb8550))

## [2.86.0](https://github.com/JacobPEvans/.github-ai/compare/v2.85.0...v2.86.0) (2026-11-26)


### Features

* **pr-size:** require a size check on new pull requests ([#361](https://github.com/JacobPEvans/.github-ai/issues/361)) ([bf8d5ca](https://github.com/JacobPEvans/.github-ai/commit/bf8d5cae2ded2dd5eb6423ae91afa75d8a276064))

## [2.85.0](https://github.com/JacobPEvans/.github-ai/compare/v2.84.0...v2.85.0) (2026-11-25)


### Features

* **ci-fix:** pass no App key from the canonical ci-fix caller ([#359](https://github.com/JacobPEvans/.github-ai/issues/359)) ([73cc00b](https://github.com/JacobPEvans/.github-ai/commit/73cc00b98b4deb60a467b822a35ac02b2ab07f39))

## [2.84.0](https://github.com/JacobPEvans/.github-ai/compare/v2.83.0...v2.84.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** leave pull requests written by a sandbox agent to a reviewer ([#356](https://github.com/JacobPEvans/.github-ai/issues/356)) ([6e0dcdf](https://github.com/JacobPEvans/.github-ai/commit/6e0dcdfc67415a24552a1f00ed1dec404eac6a0b))

## [2.83.0](https://github.com/JacobPEvans/.github-ai/compare/v2.82.0...v2.83.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** update a red branch that is behind when its failed check never runs on the base ([#354](https://github.com/JacobPEvans/.github-ai/issues/354)) ([5d567c7](https://github.com/JacobPEvans/.github-ai/commit/5d567c78c2271e51f25a0b9229defcf9ca4fb8da))

## [2.82.0](https://github.com/JacobPEvans/.github-ai/compare/v2.81.0...v2.82.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** leave Renovate lock file maintenance to its own merge schedule ([#352](https://github.com/JacobPEvans/.github-ai/issues/352)) ([d3bd2f2](https://github.com/JacobPEvans/.github-ai/commit/d3bd2f231d235db87a0a795aca2b922e85c67b2a))

## [2.81.0](https://github.com/JacobPEvans/.github-ai/compare/v2.80.0...v2.81.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** re-run a still-failing check before a second fix at the same head ([#350](https://github.com/JacobPEvans/.github-ai/issues/350)) ([a593fb5](https://github.com/JacobPEvans/.github-ai/commit/a593fb56a57c638d05626250cbeea0288d15f7ca))

## [2.80.0](https://github.com/JacobPEvans/.github-ai/compare/v2.79.0...v2.80.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** start the CI fix for a red Renovate pull request ([#348](https://github.com/JacobPEvans/.github-ai/issues/348)) ([d946ee5](https://github.com/JacobPEvans/.github-ai/commit/d946ee553491d1b9b9ada306429983bdd9a9ed5d))

## [2.79.0](https://github.com/JacobPEvans/.github-ai/compare/v2.78.0...v2.79.0) (2026-11-23)


### Bug Fixes

* **pr-reconcile:** hand the fixer the failed check that finished last ([#346](https://github.com/JacobPEvans/.github-ai/issues/346)) ([795189a](https://github.com/JacobPEvans/.github-ai/commit/795189a4c0a4ab90d6caaa32bced95a5b250accc))

## [2.78.0](https://github.com/JacobPEvans/.github-ai/compare/v2.77.0...v2.78.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** keep fixing a pull request that is making progress ([#344](https://github.com/JacobPEvans/.github-ai/issues/344)) ([288fb16](https://github.com/JacobPEvans/.github-ai/commit/288fb161e7b4ff72e86354ed69aeb4d1e2f62e85))

## [2.77.0](https://github.com/JacobPEvans/.github-ai/compare/v2.76.0...v2.77.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** keep agent scratch files out of the published fix ([#341](https://github.com/JacobPEvans/.github-ai/issues/341)) ([ec4e258](https://github.com/JacobPEvans/.github-ai/commit/ec4e258931a5397d4205982b6ab421680eee6b19))
* **ci-fix:** pin the prompt catalog at v1.135.3 ([#340](https://github.com/JacobPEvans/.github-ai/issues/340)) ([f2cc59f](https://github.com/JacobPEvans/.github-ai/commit/f2cc59f39e8a1118c875eb901f29a5409d63b345))

## [2.76.0](https://github.com/JacobPEvans/.github-ai/compare/v2.75.0...v2.76.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** keep the agent edits when its time limit stops it ([#338](https://github.com/JacobPEvans/.github-ai/issues/338)) ([313fd71](https://github.com/JacobPEvans/.github-ai/commit/313fd71fcaa0f6fc2d70f8da14b0835fefcc37a7))
* **ci-fix:** keep the agent's edits when its time limit stops it ([313fd71](https://github.com/JacobPEvans/.github-ai/commit/313fd71fcaa0f6fc2d70f8da14b0835fefcc37a7))

## [2.75.0](https://github.com/JacobPEvans/.github-ai/compare/v2.74.0...v2.75.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** show the fixer every failing job and count unpublished attempts ([#336](https://github.com/JacobPEvans/.github-ai/issues/336)) ([2b114ec](https://github.com/JacobPEvans/.github-ai/commit/2b114ecc76d2cd3b7eee567d4cdaef130f100fdd))

## [2.74.0](https://github.com/JacobPEvans/.github-ai/compare/v2.73.0...v2.74.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** apply a title from the agent and pin the catalog at v1.135.2 ([#334](https://github.com/JacobPEvans/.github-ai/issues/334)) ([7afcea2](https://github.com/JacobPEvans/.github-ai/commit/7afcea20b454f58e84ee2f10382c140df257e45b))

## [2.73.0](https://github.com/JacobPEvans/.github-ai/compare/v2.72.0...v2.73.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** pin the prompt catalog at v1.134.3 and allow six attempts a day ([#332](https://github.com/JacobPEvans/.github-ai/issues/332)) ([f34d373](https://github.com/JacobPEvans/.github-ai/commit/f34d373ea0dce342b474f4fa2aec273276c6f1a0))

## [2.72.0](https://github.com/JacobPEvans/.github-ai/compare/v2.71.0...v2.72.0) (2026-11-23)


### Bug Fixes

* **ci-fix:** count fix attempts per fixer version ([#330](https://github.com/JacobPEvans/.github-ai/issues/330)) ([b2badaa](https://github.com/JacobPEvans/.github-ai/commit/b2badaa200ef260e88a944585b975df20e5b2136))

## [2.71.0](https://github.com/JacobPEvans/.github-ai/compare/v2.70.0...v2.71.0) (2026-11-23)


### Features

* **prompts:** pin the prompt catalog at v1.134.1 ([#328](https://github.com/JacobPEvans/.github-ai/issues/328)) ([ce8f7bc](https://github.com/JacobPEvans/.github-ai/commit/ce8f7bc273204a0900ea3c35fd7ae91c6e4c2826))

## [2.70.0](https://github.com/JacobPEvans/.github-ai/compare/v2.69.0...v2.70.0) (2026-11-22)


### Features

* **prompts:** pin the prompt catalog at v1.133.0 ([#326](https://github.com/JacobPEvans/.github-ai/issues/326)) ([a6df03d](https://github.com/JacobPEvans/.github-ai/commit/a6df03d19e6c4a768d3be3de044658ec092cb9ae))

## [2.69.0](https://github.com/JacobPEvans/.github-ai/compare/v2.68.0...v2.69.0) (2026-11-22)


### Bug Fixes

* **pr-reconcile:** count a check run with a conclusion as finished ([#324](https://github.com/JacobPEvans/.github-ai/issues/324)) ([69d3d0c](https://github.com/JacobPEvans/.github-ai/commit/69d3d0c094e1e494d426b0a4fad447354cb3ecf4))

## [2.68.0](https://github.com/JacobPEvans/.github-ai/compare/v2.67.0...v2.68.0) (2026-11-22)


### Bug Fixes

* **pr-reconcile:** let a later run replace a cancelled workflow run ([#322](https://github.com/JacobPEvans/.github-ai/issues/322)) ([10a6ed5](https://github.com/JacobPEvans/.github-ai/commit/10a6ed551ac80a3450b6e5b0b90e93c636cf66ec))

## [2.67.0](https://github.com/JacobPEvans/.github-ai/compare/v2.66.0...v2.67.0) (2026-11-22)


### Bug Fixes

* **pr-reconcile-sweep:** sweep every owner from one job ([#317](https://github.com/JacobPEvans/.github-ai/issues/317)) ([a8fae4b](https://github.com/JacobPEvans/.github-ai/commit/a8fae4b6c700f8de32d9af692414182a7e04f237))

## [2.66.0](https://github.com/JacobPEvans/.github-ai/compare/v2.65.0...v2.66.0) (2026-11-22)


### Bug Fixes

* **checkout-prompts:** pin the prompt catalog at v1.132.1 ([#318](https://github.com/JacobPEvans/.github-ai/issues/318)) ([f507506](https://github.com/JacobPEvans/.github-ai/commit/f507506bebeb8a46516993d7636d0368014b79ba))

## [2.65.0](https://github.com/JacobPEvans/.github-ai/compare/v2.64.0...v2.65.0) (2026-11-22)


### Bug Fixes

* **agent-jobs:** give the agent job more time than the agent ([#314](https://github.com/JacobPEvans/.github-ai/issues/314)) ([44f19a2](https://github.com/JacobPEvans/.github-ai/commit/44f19a2366fa017da1443458d9418db578ddc7f7))

## [2.64.0](https://github.com/JacobPEvans/.github-ai/compare/v2.63.0...v2.64.0) (2026-11-22)


### Bug Fixes

* **checkout-prompts:** pin the prompt catalog at v1.132.0 ([#313](https://github.com/JacobPEvans/.github-ai/issues/313)) ([a5a313f](https://github.com/JacobPEvans/.github-ai/commit/a5a313f1e332b4dd196db488fbff99b7c9e6a46c))

## [2.63.0](https://github.com/JacobPEvans/.github-ai/compare/v2.62.0...v2.63.0) (2026-11-22)


### Features

* **ci-fix:** let the agent correct the pull request description ([#311](https://github.com/JacobPEvans/.github-ai/issues/311)) ([d898704](https://github.com/JacobPEvans/.github-ai/commit/d898704d991bc7ae80259daf7b119e8cb62486e7))

## [2.62.0](https://github.com/JacobPEvans/.github-ai/compare/v2.61.0...v2.62.0) (2026-11-22)


### Features

* **conflict-fix:** land the resolution on the pull request own branch ([#309](https://github.com/JacobPEvans/.github-ai/issues/309)) ([d973240](https://github.com/JacobPEvans/.github-ai/commit/d973240b67903301937b841c66b66aa028acfeb2))
* **conflict-fix:** land the resolution on the pull request's own branch ([d973240](https://github.com/JacobPEvans/.github-ai/commit/d973240b67903301937b841c66b66aa028acfeb2))


### Bug Fixes

* **pr-reconcile:** refresh a head that has no AI gate run ([#308](https://github.com/JacobPEvans/.github-ai/issues/308)) ([85f1718](https://github.com/JacobPEvans/.github-ai/commit/85f1718bfbf65b57a7d8cd0c4bf66c95d8498bdd))

## [2.61.0](https://github.com/JacobPEvans/.github-ai/compare/v2.60.0...v2.61.0) (2026-11-22)


### Features

* **ai-merge-gate:** re-run the gate when a label is added or removed ([#189](https://github.com/JacobPEvans/.github-ai/issues/189)) ([33ae638](https://github.com/JacobPEvans/.github-ai/commit/33ae638728629efe516a46a75d5b90907fd17e66))

## [2.60.0](https://github.com/JacobPEvans/.github-ai/compare/v2.59.0...v2.60.0) (2026-11-22)


### Features

* **agent:** opencode-qwen run j-d000e0dec975ecaf ([de2cc3b](https://github.com/JacobPEvans/.github-ai/commit/de2cc3bd442174db71600e432d6bf70e2b0e0013))


### Bug Fixes

* **local-model-setup:** reject a daily run limit above the safe integer range ([#303](https://github.com/JacobPEvans/.github-ai/issues/303)) ([de2cc3b](https://github.com/JacobPEvans/.github-ai/commit/de2cc3bd442174db71600e432d6bf70e2b0e0013))

## [2.59.0](https://github.com/JacobPEvans/.github-ai/compare/v2.58.0...v2.59.0) (2026-11-22)


### Bug Fixes

* **pr-reconcile:** run the sweep on review runners and look again at stuck heads ([#304](https://github.com/JacobPEvans/.github-ai/issues/304)) ([df63e08](https://github.com/JacobPEvans/.github-ai/commit/df63e0819a5385b8d7ddb84e0b97d933f5730529))

## [2.58.0](https://github.com/JacobPEvans/.github-ai/compare/v2.57.0...v2.58.0) (2026-11-22)


### Bug Fixes

* **local-model-setup:** reject a daily run limit made only of zeros ([#300](https://github.com/JacobPEvans/.github-ai/issues/300)) ([a0668cd](https://github.com/JacobPEvans/.github-ai/commit/a0668cd55dec5b9bdd53537ecdfd0cacb95fbd0d))

## [2.57.0](https://github.com/JacobPEvans/.github-ai/compare/v2.56.0...v2.57.0) (2026-11-22)


### Bug Fixes

* **local-model-setup:** report every missing input in one run ([#298](https://github.com/JacobPEvans/.github-ai/issues/298)) ([76a01de](https://github.com/JacobPEvans/.github-ai/commit/76a01de712d63b51bf4c37c71b6cf57299ba4361))

## [2.56.0](https://github.com/JacobPEvans/.github-ai/compare/v2.55.0...v2.56.0) (2026-11-21)


### Bug Fixes

* **dogfood:** grant actions: read to the review responder caller ([#294](https://github.com/JacobPEvans/.github-ai/issues/294)) ([4f00913](https://github.com/JacobPEvans/.github-ai/commit/4f009133c469d02dcbb8302706a01b3d6b733c18))

## [2.55.0](https://github.com/JacobPEvans/.github-ai/compare/v2.54.0...v2.55.0) (2026-11-21)


### Features

* **ci-fix:** hand off a patch that adds dependency or ignored paths, or touches more than 25 files ([#292](https://github.com/JacobPEvans/.github-ai/issues/292)) ([6393adc](https://github.com/JacobPEvans/.github-ai/commit/6393adc27d8120821081070cd8613a4d91728803))

## [2.54.0](https://github.com/JacobPEvans/.github-ai/compare/v2.53.0...v2.54.0) (2026-11-21)


### Bug Fixes

* **ci-fix:** read the OIDC publisher's commit token from the github/token mount ([#290](https://github.com/JacobPEvans/.github-ai/issues/290)) ([31cc446](https://github.com/JacobPEvans/.github-ai/commit/31cc446b7775c87085b535f83ffd75b82e364d6a))

## [2.53.0](https://github.com/JacobPEvans/.github-ai/compare/v2.52.0...v2.53.0) (2026-11-21)


### Bug Fixes

* **checkout-prompts:** pin the prompt catalog at v1.128.2 ([#288](https://github.com/JacobPEvans/.github-ai/issues/288)) ([ad9eb84](https://github.com/JacobPEvans/.github-ai/commit/ad9eb84719533b3b71337f0b26dc2e2609061d95))

## [2.52.0](https://github.com/JacobPEvans/.github-ai/compare/v2.51.0...v2.52.0) (2026-11-21)


### Bug Fixes

* **workflows:** run agent jobs only on review or GitHub-hosted runners ([#285](https://github.com/JacobPEvans/.github-ai/issues/285)) ([c2ca1c7](https://github.com/JacobPEvans/.github-ai/commit/c2ca1c729ea810824fb3589783aad5a71a08a058))

## [2.51.0](https://github.com/JacobPEvans/.github-ai/compare/v2.50.0...v2.51.0) (2026-11-21)


### Bug Fixes

* **ci-fix:** hand off patches that edit .github files ([#283](https://github.com/JacobPEvans/.github-ai/issues/283)) ([f634019](https://github.com/JacobPEvans/.github-ai/commit/f634019d3759fff625b3bba2f0aa85162325efca))

## [2.50.0](https://github.com/JacobPEvans/.github-ai/compare/v2.49.0...v2.50.0) (2026-11-21)


### Bug Fixes

* **workflows:** run agent jobs without the App key ([#281](https://github.com/JacobPEvans/.github-ai/issues/281)) ([075f704](https://github.com/JacobPEvans/.github-ai/commit/075f704452ff3dd57eee6a5666a43bef33870818))

## [2.49.0](https://github.com/JacobPEvans/.github-ai/compare/v2.48.0...v2.49.0) (2026-11-21)


### Features

* **run-ai-agent:** give the OpenHands step the job token for reads ([#278](https://github.com/JacobPEvans/.github-ai/issues/278)) ([ab32549](https://github.com/JacobPEvans/.github-ai/commit/ab3254983e2f0d0aea0484b9196d67d9cb3e9b36))

## [2.48.0](https://github.com/JacobPEvans/.github-ai/compare/v2.47.0...v2.48.0) (2026-11-21)


### Features

* **pr-reconcile:** mint the calling repository token through the store OIDC role ([#277](https://github.com/JacobPEvans/.github-ai/issues/277)) ([6543b5a](https://github.com/JacobPEvans/.github-ai/commit/6543b5aa01be1e043fc2c6f7c3803bc6204c5dd4))
* **pr-reconcile:** mint the calling repository's token through the store's OIDC role ([6543b5a](https://github.com/JacobPEvans/.github-ai/commit/6543b5aa01be1e043fc2c6f7c3803bc6204c5dd4))

## [2.47.0](https://github.com/JacobPEvans/.github-ai/compare/v2.46.0...v2.47.0) (2026-11-21)


### Features

* **policy-gate:** give the security review the reusable workflows a change calls ([#270](https://github.com/JacobPEvans/.github-ai/issues/270)) ([a741b73](https://github.com/JacobPEvans/.github-ai/commit/a741b7332c5e412891ee405662440125614cee65))

## [2.46.0](https://github.com/JacobPEvans/.github-ai/compare/v2.45.0...v2.46.0) (2026-11-21)


### Bug Fixes

* **cc-dep-review:** default each agent to the review alias its router key serves ([#267](https://github.com/JacobPEvans/.github-ai/issues/267)) ([9960c2f](https://github.com/JacobPEvans/.github-ai/commit/9960c2f3db77df628d9130976452bcd75761b108))
* **issue-triage:** call the exported issue author check ([#268](https://github.com/JacobPEvans/.github-ai/issues/268)) ([f1a5849](https://github.com/JacobPEvans/.github-ai/commit/f1a58493537e47a7652ba59547f8ce77d6dda2d4))

## [2.45.0](https://github.com/JacobPEvans/.github-ai/compare/v2.44.0...v2.45.0) (2026-11-21)


### Bug Fixes

* **run-ai-agent:** default to OpenHands on the local medium role ([#264](https://github.com/JacobPEvans/.github-ai/issues/264)) ([8f9c8ff](https://github.com/JacobPEvans/.github-ai/commit/8f9c8ff6cd609ccd131e9ea804bc88d448d32984))

## [2.44.0](https://github.com/JacobPEvans/.github-ai/compare/v2.43.0...v2.44.0) (2026-11-21)


### Bug Fixes

* **conflict-fix:** pin prompts to v1.127.2 ([#261](https://github.com/JacobPEvans/.github-ai/issues/261)) ([7001dcf](https://github.com/JacobPEvans/.github-ai/commit/7001dcf1518ab71864bd4eab718cb0edd5f01006))

## [2.43.0](https://github.com/JacobPEvans/.github-ai/compare/v2.42.0...v2.43.0) (2026-11-21)


### Features

* **ci-fix:** add the cc-ci-fix-oidc entry that publishes workflow fixes with an OpenBao token ([#258](https://github.com/JacobPEvans/.github-ai/issues/258)) ([f55199f](https://github.com/JacobPEvans/.github-ai/commit/f55199fcc4558606a7fe0cce1cdd50056d542e16))

## [2.42.0](https://github.com/JacobPEvans/.github-ai/compare/v2.41.0...v2.42.0) (2026-11-21)


### Bug Fixes

* **conflict-fix:** share one CI path rule between reconcile and publish ([#253](https://github.com/JacobPEvans/.github-ai/issues/253)) ([ffb207b](https://github.com/JacobPEvans/.github-ai/commit/ffb207b1a3bde19a5d9a6d912d1aee2451c40183))

## [2.41.0](https://github.com/JacobPEvans/.github-ai/compare/v2.40.0...v2.41.0) (2026-11-21)


### Bug Fixes

* **pr-reconcile:** mint the sweep token inside the reconcile step without issues access ([#251](https://github.com/JacobPEvans/.github-ai/issues/251)) ([3e51904](https://github.com/JacobPEvans/.github-ai/commit/3e519042970f4704b0582b2f8b9493a474d53397))

## [2.40.0](https://github.com/JacobPEvans/.github-ai/compare/v2.39.0...v2.40.0) (2026-11-21)


### Bug Fixes

* **pr-reconcile:** retry an unpublished conflict fix once per head after 45 minutes ([#248](https://github.com/JacobPEvans/.github-ai/issues/248)) ([6dac9c2](https://github.com/JacobPEvans/.github-ai/commit/6dac9c2d3b8dd8445882fe9b76cfa609ccff61bb))

## [2.39.0](https://github.com/JacobPEvans/.github-ai/compare/v2.38.0...v2.39.0) (2026-11-20)


### Bug Fixes

* **conflict-fix:** read the commit token from the github OpenBao mount ([#246](https://github.com/JacobPEvans/.github-ai/issues/246)) ([f66d834](https://github.com/JacobPEvans/.github-ai/commit/f66d83429ba8dd8b638ca25d6a24209beec1d69c))

## [2.38.0](https://github.com/JacobPEvans/.github-ai/compare/v2.37.0...v2.38.0) (2026-11-20)


### Bug Fixes

* **ci-fix:** void the attempt marker when the commit token could not be minted ([#239](https://github.com/JacobPEvans/.github-ai/issues/239)) ([f04945e](https://github.com/JacobPEvans/.github-ai/commit/f04945eee923ab9afcc7b77ca5d61dbf645c4daa))

## [2.37.0](https://github.com/JacobPEvans/.github-ai/compare/v2.36.0...v2.37.0) (2026-11-20)


### Features

* **ci-fix:** use AI review gate findings as failure input and re-run gateway outages ([#237](https://github.com/JacobPEvans/.github-ai/issues/237)) ([9f127f6](https://github.com/JacobPEvans/.github-ai/commit/9f127f6b51c5f1aa7080115fc939d1f013d4463f))

## [2.36.0](https://github.com/JacobPEvans/.github-ai/compare/v2.35.0...v2.36.0) (2026-11-20)


### Features

* **pr-reconcile:** re-run crashed reviews and Uses Resolve before a CI fix ([#235](https://github.com/JacobPEvans/.github-ai/issues/235)) ([c322f66](https://github.com/JacobPEvans/.github-ai/commit/c322f66745b6a48fbd6203615aa0436ec9be1488))

## [2.35.0](https://github.com/JacobPEvans/.github-ai/compare/v2.34.0...v2.35.0) (2026-11-20)


### Features

* **pr-reconcile:** start the conflict fix from a push to the base ([#232](https://github.com/JacobPEvans/.github-ai/issues/232)) ([3224342](https://github.com/JacobPEvans/.github-ai/commit/32243421e8f0090fc4ae53846ee156877b123a30))

## [2.34.0](https://github.com/JacobPEvans/.github-ai/compare/v2.33.0...v2.34.0) (2026-11-20)


### Features

* **pr-reconcile:** hold stacked pull requests in the sweep merge ([#230](https://github.com/JacobPEvans/.github-ai/issues/230)) ([66f1321](https://github.com/JacobPEvans/.github-ai/commit/66f13219a3321e8fbc955a33437fdf48d5f259ae))

## [2.33.0](https://github.com/JacobPEvans/.github-ai/compare/v2.32.0...v2.33.0) (2026-11-20)


### Features

* **pr-reconcile:** judge the newest check run and hold Renovate majors for the AI gate ([#228](https://github.com/JacobPEvans/.github-ai/issues/228)) ([8f96ced](https://github.com/JacobPEvans/.github-ai/commit/8f96cedd24601db170aa14f265782e6663a76bb1))

## [2.32.0](https://github.com/JacobPEvans/.github-ai/compare/v2.31.0...v2.32.0) (2026-11-20)


### Features

* **pr-reconcile:** accept the repository Merge Gate for dependency, release and promotion PRs ([#225](https://github.com/JacobPEvans/.github-ai/issues/225)) ([959a46e](https://github.com/JacobPEvans/.github-ai/commit/959a46ec907f114e56de861330e62c4a440ce75b))

## [2.31.0](https://github.com/JacobPEvans/.github-ai/compare/v2.30.0...v2.31.0) (2026-11-20)


### Features

* **pr-reconcile:** merge a green release promotion and skip a major one ([#222](https://github.com/JacobPEvans/.github-ai/issues/222)) ([f6685da](https://github.com/JacobPEvans/.github-ai/commit/f6685da59a36108aae8800dbd0abe2cc3c6d17f6))

## [2.30.0](https://github.com/JacobPEvans/.github-ai/compare/v2.29.0...v2.30.0) (2026-11-20)


### Features

* **pr-reconcile:** start a CI fix for review verdicts and workflow policy ([#181](https://github.com/JacobPEvans/.github-ai/issues/181)) ([57d539b](https://github.com/JacobPEvans/.github-ai/commit/57d539b36c9e81eab05bff1dfce8e1a51e9d7c4c))

## [2.29.0](https://github.com/JacobPEvans/.github-ai/compare/v2.28.1...v2.29.0) (2026-11-20)


### Bug Fixes

* **pr-reconcile:** never merge a pull request labelled needs-lead ([#188](https://github.com/JacobPEvans/.github-ai/issues/188)) ([73a93fc](https://github.com/JacobPEvans/.github-ai/commit/73a93fc2d33a4d51acc74dfb05dca3d176526086))

## [2.28.1](https://github.com/JacobPEvans/.github-ai/compare/v2.28.0...v2.28.1) (2026-11-20)


### Bug Fixes

* **prompts:** release the ai-llm-prompts v1.126.3 pin ([#219](https://github.com/JacobPEvans/.github-ai/issues/219)) ([d96d0b4](https://github.com/JacobPEvans/.github-ai/commit/d96d0b4565fe434c65d92a720bf446a53d4094eb))

## [2.28.0](https://github.com/JacobPEvans/.github-ai/compare/v2.27.0...v2.28.0) (2026-11-20)


### Bug Fixes

* **ci-fix:** fail the publish job when the .github guard stops a patch ([#215](https://github.com/JacobPEvans/.github-ai/issues/215)) ([ecbc56a](https://github.com/JacobPEvans/.github-ai/commit/ecbc56ab6067a3d74d2a2d154b9fabba217a2de0))

## [2.27.0](https://github.com/JacobPEvans/.github-ai/compare/v2.26.0...v2.27.0) (2026-11-20)


### Bug Fixes

* **conflict-fix:** check the agent patch's paths with git apply --numstat -z ([#204](https://github.com/JacobPEvans/.github-ai/issues/204)) ([7082f5e](https://github.com/JacobPEvans/.github-ai/commit/7082f5eca53a9ecb1824c450dfd4ae2af2727832))

## [2.26.0](https://github.com/JacobPEvans/.github-ai/compare/v2.25.0...v2.26.0) (2026-11-20)


### Features

* **conflict-fix:** never arm auto-merge on the v2 pull request ([#202](https://github.com/JacobPEvans/.github-ai/issues/202)) ([f0d4388](https://github.com/JacobPEvans/.github-ai/commit/f0d43880a67603400aea719dcb311dde7be9b53c))

## [2.25.0](https://github.com/JacobPEvans/.github-ai/compare/v2.24.0...v2.25.0) (2026-11-20)


### Features

* **pr-reconcile:** dispatch a conflict fix for a conflicted pull request idle over a day ([#200](https://github.com/JacobPEvans/.github-ai/issues/200)) ([e49cea6](https://github.com/JacobPEvans/.github-ai/commit/e49cea69f6095419a804e5eb02952ceaf677835e))

## [2.24.0](https://github.com/JacobPEvans/.github-ai/compare/v2.23.0...v2.24.0) (2026-11-20)


### Bug Fixes

* **run-ai-agent:** stop OpenHands at a time limit below the job timeout ([#207](https://github.com/JacobPEvans/.github-ai/issues/207)) ([1bbcf7e](https://github.com/JacobPEvans/.github-ai/commit/1bbcf7e117854c4ed70318349f682c7c8bab03d6))

## [2.23.0](https://github.com/JacobPEvans/.github-ai/compare/v2.22.0...v2.23.0) (2026-11-20)


### Bug Fixes

* **policy-gate:** give each pull request its own review concurrency group ([#206](https://github.com/JacobPEvans/.github-ai/issues/206)) ([72a4798](https://github.com/JacobPEvans/.github-ai/commit/72a479843e4d5d31d47565c5c2262a2ab576fc86))

## [2.22.0](https://github.com/JacobPEvans/.github-ai/compare/v2.21.0...v2.22.0) (2026-11-20)


### Features

* **policy-gate:** mark a truncated superseded diff in the semantic review input ([#205](https://github.com/JacobPEvans/.github-ai/issues/205)) ([776b79a](https://github.com/JacobPEvans/.github-ai/commit/776b79a845516680a6f4a2af916a72272a28da19))

## [2.21.0](https://github.com/JacobPEvans/.github-ai/compare/v2.20.0...v2.21.0) (2026-11-20)


### Features

* **policy-gate:** give the semantic review the superseded pull request's diff ([#199](https://github.com/JacobPEvans/.github-ai/issues/199)) ([38eb221](https://github.com/JacobPEvans/.github-ai/commit/38eb221d09da316f69db9e5511d874d6f870dfa9))

## [2.20.0](https://github.com/JacobPEvans/.github-ai/compare/v2.19.0...v2.20.0) (2026-11-20)


### Features

* **conflict-fix:** add the cc-conflict-fix reusable that replaces a conflicted pull request with a v2 ([#198](https://github.com/JacobPEvans/.github-ai/issues/198)) ([4eba2b6](https://github.com/JacobPEvans/.github-ai/commit/4eba2b6ba99cabbda135c2857b3713b3483ff254))

## [2.19.0](https://github.com/JacobPEvans/.github-ai/compare/v2.18.0...v2.19.0) (2026-11-20)


### Features

* **pr-reconcile:** merge the base in before a CI fix when the check passes on the base ([#194](https://github.com/JacobPEvans/.github-ai/issues/194)) ([96d5813](https://github.com/JacobPEvans/.github-ai/commit/96d5813a6e17d693c09829a2a3f8f77c0356719f))

## [2.18.0](https://github.com/JacobPEvans/.github-ai/compare/v2.17.0...v2.18.0) (2026-11-20)


### Features

* **pr-reconcile:** mint the sweep token with actions write and checks read ([#183](https://github.com/JacobPEvans/.github-ai/issues/183)) ([4a84269](https://github.com/JacobPEvans/.github-ai/commit/4a84269aaafa3ec588695cf62e54127a425c262d))

## [2.17.0](https://github.com/JacobPEvans/.github-ai/compare/v2.16.0...v2.17.0) (2026-11-20)


### Features

* **ci-fix:** make the example caller the canonical sweep-dispatched ci-fix.yml ([#184](https://github.com/JacobPEvans/.github-ai/issues/184)) ([c136700](https://github.com/JacobPEvans/.github-ai/commit/c13670087afaac7d20697e71dfe0e60a44c89f41))
* **pr-reconcile:** merge bot pull requests that are green at their head ([#182](https://github.com/JacobPEvans/.github-ai/issues/182)) ([298b1df](https://github.com/JacobPEvans/.github-ai/commit/298b1df91181abebbb17f1c63da6303bd00aec61))

## [2.16.0](https://github.com/JacobPEvans/.github-ai/compare/v2.15.0...v2.16.0) (2026-11-20)


### Bug Fixes

* **oidc:** request the calling owner audience in OpenBao reads ([#177](https://github.com/JacobPEvans/.github-ai/issues/177)) ([c8df5a1](https://github.com/JacobPEvans/.github-ai/commit/c8df5a1ded776fbabac8bc63387ffa60fcc9a0dc))
* **oidc:** request the calling owner's audience in OpenBao reads ([c8df5a1](https://github.com/JacobPEvans/.github-ai/commit/c8df5a1ded776fbabac8bc63387ffa60fcc9a0dc))

## [2.15.0](https://github.com/JacobPEvans/.github-ai/compare/v2.14.2...v2.15.0) (2026-11-19)


### Features

* **ai-merge-gate:** add the _ai-merge-gate-oidc.yml entry ([77f476d](https://github.com/JacobPEvans/.github-ai/commit/77f476d9227311b46e9f27acc833e00db2417a74))
* **check-run:** find an earlier check run by App ID when the slug is empty ([f4654dd](https://github.com/JacobPEvans/.github-ai/commit/f4654dd826faf902fe96a67baa9ff883c9b68595))
* **policy-gate:** read the check-run token from OpenBao through OIDC ([3bb6bea](https://github.com/JacobPEvans/.github-ai/commit/3bb6bea8ab1d01f41027b82d724ff7b8106d6efb))
* **policy-gate:** read the check-run token from OpenBao through OIDC ([#169](https://github.com/JacobPEvans/.github-ai/issues/169)) ([116edb6](https://github.com/JacobPEvans/.github-ai/commit/116edb6b1650f397fc01effcd1b7180ed434b144))


### Bug Fixes

* **ci:** update the OIDC review runner defaults ([97229cf](https://github.com/JacobPEvans/.github-ai/commit/97229cf5c4dff4028132122391f88a73f00b81bb))

## [2.14.2](https://github.com/JacobPEvans/.github-ai/compare/v2.14.1...v2.14.2) (2026-11-19)


### Bug Fixes

* **ci:** rerun the AI merge gate on PR edits ([b337715](https://github.com/JacobPEvans/.github-ai/commit/b3377151e29b7d36e724a62d4039ac08a45fa343))
* **ci:** rerun the AI merge gate on PR edits ([#170](https://github.com/JacobPEvans/.github-ai/issues/170)) ([382e957](https://github.com/JacobPEvans/.github-ai/commit/382e957854b6ff0d5b0c60d26ca021167afe4590))

## [2.14.1](https://github.com/JacobPEvans/.github-ai/compare/v2.14.0...v2.14.1) (2026-11-16)


### Bug Fixes

* **ci-fix:** stop agent patches that edit any .github path ([#167](https://github.com/JacobPEvans/.github-ai/issues/167)) ([e4aadc3](https://github.com/JacobPEvans/.github-ai/commit/e4aadc358d3403665ce28e433e4a6c16aa78dcd5))

## [2.14.0](https://github.com/JacobPEvans/.github-ai/compare/v2.13.1...v2.14.0) (2026-11-16)


### Features

* **ci-fix:** install the repository pre-commit hooks before the agent runs ([#164](https://github.com/JacobPEvans/.github-ai/issues/164)) ([cf6d7b9](https://github.com/JacobPEvans/.github-ai/commit/cf6d7b904c74b0185f3aff4301a976d3c9426918))


### Bug Fixes

* **ci-fix:** keep one failure comment per pull request ([#163](https://github.com/JacobPEvans/.github-ai/issues/163)) ([b138c1d](https://github.com/JacobPEvans/.github-ai/commit/b138c1dfdc54e1be5de9dc8bc9e6351faf962b6e))

## [2.13.1](https://github.com/JacobPEvans/.github-ai/compare/v2.13.0...v2.13.1) (2026-11-16)


### Bug Fixes

* **pr-reconcile:** run the sweep on the org self-hosted runners ([#160](https://github.com/JacobPEvans/.github-ai/issues/160)) ([43ae86e](https://github.com/JacobPEvans/.github-ai/commit/43ae86e15b7d0e365394d2009b7e80f2b48bad82))

## [2.13.0](https://github.com/JacobPEvans/.github-ai/compare/v2.12.0...v2.13.0) (2026-11-16)


### Features

* **ai-review:** add the reusable verdict workflow with hold review ([#158](https://github.com/JacobPEvans/.github-ai/issues/158)) ([11230df](https://github.com/JacobPEvans/.github-ai/commit/11230df0a0e60026a5974606d235d7664a4a534c))

## [2.12.0](https://github.com/JacobPEvans/.github-ai/compare/v2.11.4...v2.12.0) (2026-11-16)


### Features

* **ai-review:** add the verdict/merge job ([#156](https://github.com/JacobPEvans/.github-ai/issues/156)) ([6d9b854](https://github.com/JacobPEvans/.github-ai/commit/6d9b8543d821f032c3ed0ffcac938c9cb73f82c3))

## [2.11.4](https://github.com/JacobPEvans/.github-ai/compare/v2.11.3...v2.11.4) (2026-11-16)


### Bug Fixes

* **ci-fix:** skip the default branch, publish only to open PRs, stop workflow-file patches ([#154](https://github.com/JacobPEvans/.github-ai/issues/154)) ([50b119d](https://github.com/JacobPEvans/.github-ai/commit/50b119dcda54eede1fe4d27a2afea685bc2f9e60))

## [2.11.3](https://github.com/JacobPEvans/.github-ai/compare/v2.11.2...v2.11.3) (2026-11-15)


### Bug Fixes

* **ci-fix:** let OpenHands and local-only runs take Renovate failures ([71ffda5](https://github.com/JacobPEvans/.github-ai/commit/71ffda546a69a266494431222107cff159337965))
* **ci-fix:** run the OpenHands fixer on Renovate pull requests ([#151](https://github.com/JacobPEvans/.github-ai/issues/151)) ([71ffda5](https://github.com/JacobPEvans/.github-ai/commit/71ffda546a69a266494431222107cff159337965))

## [2.11.2](https://github.com/JacobPEvans/.github-ai/compare/v2.11.1...v2.11.2) (2026-11-15)


### Bug Fixes

* **ci-fix:** apply no daily run cap to OpenHands and local-only runs ([25a2b9d](https://github.com/JacobPEvans/.github-ai/commit/25a2b9d5cadf12ffd23998becc8488a1148d87a1))
* **ci-fix:** skip the daily run count for OpenHands runs ([#147](https://github.com/JacobPEvans/.github-ai/issues/147)) ([25a2b9d](https://github.com/JacobPEvans/.github-ai/commit/25a2b9d5cadf12ffd23998becc8488a1148d87a1))

## [2.11.1](https://github.com/JacobPEvans/.github-ai/compare/v2.11.0...v2.11.1) (2026-11-15)


### Bug Fixes

* **ci-fix:** drop a fix whose pull request head moved ([#145](https://github.com/JacobPEvans/.github-ai/issues/145)) ([6ec6593](https://github.com/JacobPEvans/.github-ai/commit/6ec6593313c1257e1f6a9ee30a9a85e876cd5e20))

## [2.11.0](https://github.com/JacobPEvans/.github-ai/compare/v2.10.0...v2.11.0) (2026-11-15)


### Features

* **merge-gate:** add an advisory code review job ([#140](https://github.com/JacobPEvans/.github-ai/issues/140)) ([725d00c](https://github.com/JacobPEvans/.github-ai/commit/725d00c2e803737505a3513d2eb02cf305483bf4))

## [2.10.0](https://github.com/JacobPEvans/.github-ai/compare/v2.9.0...v2.10.0) (2026-11-15)


### Features

* **pr-reconcile:** pass the CI fix settings to the sweep ([#137](https://github.com/JacobPEvans/.github-ai/issues/137)) ([43e7ea7](https://github.com/JacobPEvans/.github-ai/commit/43e7ea70ef7cdd82b46e722da0cdaa68d99b73ef))

## [2.9.0](https://github.com/JacobPEvans/.github-ai/compare/v2.8.0...v2.9.0) (2026-11-15)


### Features

* **agent:** zcode run j-303b7fa0d4310129 ([fe99184](https://github.com/JacobPEvans/.github-ai/commit/fe9918419ee396ef4dfdef63b7390c57c488bdc1))
* **policy-gate:** accept the code rubric in the gate scripts ([#133](https://github.com/JacobPEvans/.github-ai/issues/133)) ([fe99184](https://github.com/JacobPEvans/.github-ai/commit/fe9918419ee396ef4dfdef63b7390c57c488bdc1))

## [2.8.0](https://github.com/JacobPEvans/.github-ai/compare/v2.7.0...v2.8.0) (2026-11-15)


### Features

* **agent:** zcode run j-551838561a0da3ce ([7fd670c](https://github.com/JacobPEvans/.github-ai/commit/7fd670c9c1aa7e6e34a4352a0111488cdc61da63))
* **pr-reconcile:** start the CI fix workflow for a failed check ([#134](https://github.com/JacobPEvans/.github-ai/issues/134)) ([7fd670c](https://github.com/JacobPEvans/.github-ai/commit/7fd670c9c1aa7e6e34a4352a0111488cdc61da63))

## [2.7.0](https://github.com/JacobPEvans/.github-ai/compare/v2.6.2...v2.7.0) (2026-11-15)


### Features

* **run-ai-agent:** add OpenHands as an agent ([#129](https://github.com/JacobPEvans/.github-ai/issues/129)) ([ba76cce](https://github.com/JacobPEvans/.github-ai/commit/ba76ccec9152ead230c9d75f345564d5583d3585))

## [2.6.2](https://github.com/JacobPEvans/.github-ai/compare/v2.6.1...v2.6.2) (2026-11-14)


### Bug Fixes

* **deps:** resolve ai-llm-prompts from jpe-ai-agents ([#126](https://github.com/JacobPEvans/.github-ai/issues/126)) ([dad51e7](https://github.com/JacobPEvans/.github-ai/commit/dad51e777642b6bb60df8c82f6bf3e6adde184ab))

## [2.6.1](https://github.com/JacobPEvans/.github-ai/compare/v2.6.0...v2.6.1) (2026-11-14)


### Bug Fixes

* **ci:** pass runner_label to the merge gate ([#124](https://github.com/JacobPEvans/.github-ai/issues/124)) ([8147814](https://github.com/JacobPEvans/.github-ai/commit/8147814f25a397836abef872a086c5ba9677bd11))

## [2.6.0](https://github.com/JacobPEvans/.github-ai/compare/v2.5.1...v2.6.0) (2026-11-13)


### Features

* **pr-reconcile:** run the sweep on its runner group with an OIDC-minted owner token ([#115](https://github.com/JacobPEvans/.github-ai/issues/115)) ([356b011](https://github.com/JacobPEvans/.github-ai/commit/356b011a21b9ed920bc0cbed9606e78c7f0def18))

## [2.5.1](https://github.com/JacobPEvans/.github-ai/compare/v2.5.0...v2.5.1) (2026-11-13)


### Bug Fixes

* **policy-gate:** run the leak review on the standard lane and salvage truncated findings ([#114](https://github.com/JacobPEvans/.github-ai/issues/114)) ([e8f03cb](https://github.com/JacobPEvans/.github-ai/commit/e8f03cb1a1dcf655f0bc7b7f6101f12ac95fc61c))

## [2.5.0](https://github.com/JacobPEvans/.github-ai/compare/v2.4.5...v2.5.0) (2026-11-12)


### Features

* **pr-reconcile:** skip repositories on a private exclusion list ([#112](https://github.com/JacobPEvans/.github-ai/issues/112)) ([fd3c893](https://github.com/JacobPEvans/.github-ai/commit/fd3c893befde77cda1a82529ebc6cbc25562719e))

## [2.4.5](https://github.com/JacobPEvans/.github-ai/compare/v2.4.4...v2.4.5) (2026-11-12)


### Bug Fixes

* **policy-gate:** raise the leak review completion ceiling and report truncated replies ([#110](https://github.com/JacobPEvans/.github-ai/issues/110)) ([ee4683f](https://github.com/JacobPEvans/.github-ai/commit/ee4683f932c993403e280d39e0856ef45565a586))

## [2.4.4](https://github.com/JacobPEvans/.github-ai/compare/v2.4.3...v2.4.4) (2026-11-12)


### Bug Fixes

* **ci:** bound the learning-gate evaluation step at 60 minutes ([#108](https://github.com/JacobPEvans/.github-ai/issues/108)) ([9a06526](https://github.com/JacobPEvans/.github-ai/commit/9a065262bbe5c1f6e08ef91ecd9a98882fbe1e11))

## [2.4.3](https://github.com/JacobPEvans/.github-ai/compare/v2.4.2...v2.4.3) (2026-11-11)


### Bug Fixes

* **tests:** pin bun to 1.4.4 and isolate fixture git config ([#102](https://github.com/JacobPEvans/.github-ai/issues/102)) ([2762948](https://github.com/JacobPEvans/.github-ai/commit/27629483ef01fbe5c6d605c0f3377ae718c03d34))

## [2.4.2](https://github.com/JacobPEvans/.github-ai/compare/v2.4.1...v2.4.2) (2026-11-11)


### Bug Fixes

* **policy-gate:** report a truncated verdict as output truncated ([#101](https://github.com/JacobPEvans/.github-ai/issues/101)) ([de7d0c0](https://github.com/JacobPEvans/.github-ai/commit/de7d0c0618fa337fa87736a21f65b4f6bd21e9fa))

## [2.4.1](https://github.com/JacobPEvans/.github-ai/compare/v2.4.0...v2.4.1) (2026-11-11)


### Bug Fixes

* **pr-reconcile:** bound a sweep by a run budget and validate the resolver ([#97](https://github.com/JacobPEvans/.github-ai/issues/97)) ([1a970ce](https://github.com/JacobPEvans/.github-ai/commit/1a970cefa28d91b0ad67543b09bd515be382eb06))

## [2.4.0](https://github.com/JacobPEvans/.github-ai/compare/v2.3.16...v2.4.0) (2026-11-11)


### Features

* **pr-reconcile:** keep open pull requests mergeable with update-branch, conflict labels and a merge-hold status ([#95](https://github.com/JacobPEvans/.github-ai/issues/95)) ([f572168](https://github.com/JacobPEvans/.github-ai/commit/f5721688b832c1b618d73a47d634b8b36202a06d))

## [2.3.16](https://github.com/JacobPEvans/.github-ai/compare/v2.3.15...v2.3.16) (2026-11-09)


### Bug Fixes

* **issue-agents:** pass only trusted authors' issue text to the AI agents ([#91](https://github.com/JacobPEvans/.github-ai/issues/91)) ([852fb79](https://github.com/JacobPEvans/.github-ai/commit/852fb79a26d3f046c4562e2ac4e8f30133a5b1a7))

## [2.3.15](https://github.com/JacobPEvans/.github-ai/compare/v2.3.14...v2.3.15) (2026-11-09)


### Bug Fixes

* **policy-gate:** keep the leak review advisory until its period ends ([#88](https://github.com/JacobPEvans/.github-ai/issues/88)) ([5c1b316](https://github.com/JacobPEvans/.github-ai/commit/5c1b316e05607fa5213de4d4a7e1fac730954094))

## [2.3.14](https://github.com/JacobPEvans/.github-ai/compare/v2.3.13...v2.3.14) (2026-11-08)


### Bug Fixes

* **policy-gate:** keep one review check run per head and end gateway errors neutral ([#84](https://github.com/JacobPEvans/.github-ai/issues/84)) ([f002d3d](https://github.com/JacobPEvans/.github-ai/commit/f002d3de320f17e2d6e01e5f6164373901aa9412))

## [2.3.13](https://github.com/JacobPEvans/.github-ai/compare/v2.3.12...v2.3.13) (2026-11-08)


### Bug Fixes

* **dep-review:** end a max-turns stop neutral like the time bound ([#81](https://github.com/JacobPEvans/.github-ai/issues/81)) ([76a967a](https://github.com/JacobPEvans/.github-ai/commit/76a967ad50b191f97049bb3db3d65415de83637e))

## [2.3.12](https://github.com/JacobPEvans/.github-ai/compare/v2.3.11...v2.3.12) (2026-11-08)


### Bug Fixes

* **gateway:** treat router key refusals as gateway errors ([#80](https://github.com/JacobPEvans/.github-ai/issues/80)) ([88ce28a](https://github.com/JacobPEvans/.github-ai/commit/88ce28a6cdfdde85b328a020d3de7c3d18633205))

## [2.3.11](https://github.com/JacobPEvans/.github-ai/compare/v2.3.10...v2.3.11) (2026-11-08)


### Bug Fixes

* **dep-review:** post the time-bound check without an ops alert ([#78](https://github.com/JacobPEvans/.github-ai/issues/78)) ([7460778](https://github.com/JacobPEvans/.github-ai/commit/7460778888ba83f418912706e4a4f2a3bdbec4b8))

## [2.3.10](https://github.com/JacobPEvans/.github-ai/compare/v2.3.9...v2.3.10) (2026-11-08)


### Bug Fixes

* **dep-review:** bound the review agent and end neutral at its time limit ([#74](https://github.com/JacobPEvans/.github-ai/issues/74)) ([527d001](https://github.com/JacobPEvans/.github-ai/commit/527d00147cfafab779ef30b5c10ba677ddd1e455))

## [2.3.9](https://github.com/JacobPEvans/.github-ai/compare/v2.3.8...v2.3.9) (2026-11-07)


### Bug Fixes

* **merge-gate:** run the leak review on public repositories only ([#72](https://github.com/JacobPEvans/.github-ai/issues/72)) ([94abd42](https://github.com/JacobPEvans/.github-ai/commit/94abd42c76733d2efc73c6e2d360a6693a2fec3c))

## [2.3.8](https://github.com/JacobPEvans/.github-ai/compare/v2.3.7...v2.3.8) (2026-11-07)


### Bug Fixes

* **policy-gate:** keep grounded leak findings ([#70](https://github.com/JacobPEvans/.github-ai/issues/70)) ([96805ac](https://github.com/JacobPEvans/.github-ai/commit/96805acde1d46d0294dc931dd49d2cdb25009cec))

## [2.3.7](https://github.com/JacobPEvans/.github-ai/compare/v2.3.6...v2.3.7) (2026-11-07)


### Bug Fixes

* **dep-review:** configure Claude request reasoning ([#66](https://github.com/JacobPEvans/.github-ai/issues/66)) ([fbc7367](https://github.com/JacobPEvans/.github-ai/commit/fbc7367c2acfb72d34e13b1a74e3304764073366))

## [2.3.6](https://github.com/JacobPEvans/.github-ai/compare/v2.3.5...v2.3.6) (2026-11-07)


### Bug Fixes

* **workflows:** align v2 dogfood caller contracts ([#64](https://github.com/JacobPEvans/.github-ai/issues/64)) ([f09eb72](https://github.com/JacobPEvans/.github-ai/commit/f09eb725283c67743e074b4bc54bf03430736344))

## [2.3.5](https://github.com/JacobPEvans/.github-ai/compare/v2.3.4...v2.3.5) (2026-11-07)


### Bug Fixes

* **policy-gate:** collect zero-context diffs for leak reviews ([0f10601](https://github.com/JacobPEvans/.github-ai/commit/0f1060159154ba962c0491ccb49d30d733f4122e))
* **policy-gate:** give the leak rubric added lines only ([#60](https://github.com/JacobPEvans/.github-ai/issues/60)) ([0f10601](https://github.com/JacobPEvans/.github-ai/commit/0f1060159154ba962c0491ccb49d30d733f4122e))

## [2.3.4](https://github.com/JacobPEvans/.github-ai/compare/v2.3.3...v2.3.4) (2026-11-07)


### Bug Fixes

* **policy-gate:** replace reference-only lines for leak review ([b7b4f25](https://github.com/JacobPEvans/.github-ai/commit/b7b4f2537f3f3ac1a0462732638f0b4b0e7c641a))
* **policy-gate:** show reference-only lines to the leak rubric as a placeholder ([#58](https://github.com/JacobPEvans/.github-ai/issues/58)) ([b7b4f25](https://github.com/JacobPEvans/.github-ai/commit/b7b4f2537f3f3ac1a0462732638f0b4b0e7c641a))

## [2.3.3](https://github.com/JacobPEvans/.github-ai/compare/v2.3.2...v2.3.3) (2026-11-07)


### Bug Fixes

* **policy-gate:** describe the marked secret reference in the leak rubric ([#56](https://github.com/JacobPEvans/.github-ai/issues/56)) ([2aa9e10](https://github.com/JacobPEvans/.github-ai/commit/2aa9e103574a1ae3bf3d24332b893458029e521c))

## [2.3.2](https://github.com/JacobPEvans/.github-ai/compare/v2.3.1...v2.3.2) (2026-11-07)


### Bug Fixes

* **policy-gate:** mark secret references before the rubrics read the diff ([#54](https://github.com/JacobPEvans/.github-ai/issues/54)) ([5addfa2](https://github.com/JacobPEvans/.github-ai/commit/5addfa285e73c42b0237351b571ea162e4bbf141))
* **policy-gate:** mark secret references in collected diffs ([5addfa2](https://github.com/JacobPEvans/.github-ai/commit/5addfa285e73c42b0237351b571ea162e4bbf141))

## [2.3.1](https://github.com/JacobPEvans/.github-ai/compare/v2.3.0...v2.3.1) (2026-11-07)


### Bug Fixes

* **policy-gate:** calibrate the leak, security and semantic rubrics ([#52](https://github.com/JacobPEvans/.github-ai/issues/52)) ([5650d72](https://github.com/JacobPEvans/.github-ai/commit/5650d720a7618919321e7107204f349a774b4bf0))

## [2.3.0](https://github.com/JacobPEvans/.github-ai/compare/v2.2.0...v2.3.0) (2026-11-06)


### Features

* **github:** forward events to Dify webhooks ([#47](https://github.com/JacobPEvans/.github-ai/issues/47)) ([96cb499](https://github.com/JacobPEvans/.github-ai/commit/96cb4992223522eca9e1e366c94ae660a235ed73))

## [2.2.0](https://github.com/JacobPEvans/.github-ai/compare/v2.1.0...v2.2.0) (2026-11-06)


### Features

* **dep-review:** limit risk notes to dependency update PRs ([#42](https://github.com/JacobPEvans/.github-ai/issues/42)) ([a4097c6](https://github.com/JacobPEvans/.github-ai/commit/a4097c61009e3d0e0404c815ec4d49b369bc04ee))

## [2.1.0](https://github.com/JacobPEvans/.github-ai/compare/v2.0.3...v2.1.0) (2026-11-06)


### Features

* add local_model input to shared AI workflows ([#43](https://github.com/JacobPEvans/.github-ai/issues/43)) ([4606037](https://github.com/JacobPEvans/.github-ai/commit/4606037f0b957019ceb71c192da1e02b38b37b2e))
* **docs-drift:** support local_model routing ([#44](https://github.com/JacobPEvans/.github-ai/issues/44)) ([6d914a2](https://github.com/JacobPEvans/.github-ai/commit/6d914a28764105555d837733b87dce58468d18aa))

## [2.0.3](https://github.com/JacobPEvans/.github-ai/compare/v2.0.2...v2.0.3) (2026-11-05)


### Bug Fixes

* move the App key out of the review responder and policy gate agent jobs ([#40](https://github.com/JacobPEvans/.github-ai/issues/40)) ([a73166f](https://github.com/JacobPEvans/.github-ai/commit/a73166f8b7cfe8aa4aa526498f99fc7e46298521))

## [2.0.2](https://github.com/JacobPEvans/.github-ai/compare/v2.0.1...v2.0.2) (2026-10-27)


### Bug Fixes

* **deps:** pin actions/ai-inference to v2.1.1 ([#37](https://github.com/JacobPEvans/.github-ai/issues/37)) ([fec0ef9](https://github.com/JacobPEvans/.github-ai/commit/fec0ef95cd5fb0ffefba5d05c143a055a54c2fe3))

## [2.0.1](https://github.com/JacobPEvans/.github-ai/compare/v2.0.0...v2.0.1) (2026-10-27)


### Bug Fixes

* **learning-gate:** split evaluate and publish jobs ([#35](https://github.com/JacobPEvans/.github-ai/issues/35)) ([40539cc](https://github.com/JacobPEvans/.github-ai/commit/40539ccb3dacc72b2245345dc1a74de38068e0d6))

## [2.0.0](https://github.com/JacobPEvans/.github-ai/compare/v1.6.0...v2.0.0) (2026-10-26)


### ⚠ BREAKING CHANGES

* **merge-gate:** require secret scan and blocking leak, security and semantic reviews ([#30](https://github.com/JacobPEvans/.github-ai/issues/30))

### Features

* **merge-gate:** require secret scan and blocking leak, security and semantic reviews ([#30](https://github.com/JacobPEvans/.github-ai/issues/30)) ([1d1d666](https://github.com/JacobPEvans/.github-ai/commit/1d1d66611d923f9c6b1acbab75a1e8d7f45aa73e))

## [1.6.0](https://github.com/JacobPEvans/.github-ai/compare/v1.5.1...v1.6.0) (2026-10-26)


### Features

* **learning-gate:** add nightly held-out evaluation gate ([#31](https://github.com/JacobPEvans/.github-ai/issues/31)) ([6ca3010](https://github.com/JacobPEvans/.github-ai/commit/6ca3010445191a3383105caaacea768ee057710c))

## [1.5.1](https://github.com/JacobPEvans/.github-ai/compare/v1.5.0...v1.5.1) (2026-10-24)


### Bug Fixes

* **cc-dep-review:** use review-oss for public repositories ([#28](https://github.com/JacobPEvans/.github-ai/issues/28)) ([f2b2f45](https://github.com/JacobPEvans/.github-ai/commit/f2b2f4592d8ffaccc6fe74ad5a86b8f10c10bba4))

## [1.5.0](https://github.com/JacobPEvans/.github-ai/compare/v1.4.4...v1.5.0) (2026-10-24)


### Features

* **policy-gate:** add security, leak and semantic review rubrics ([#26](https://github.com/JacobPEvans/.github-ai/issues/26)) ([52eccfa](https://github.com/JacobPEvans/.github-ai/commit/52eccfa548fbb44c658ed0a5be5d3de4251668b8))

## [1.4.4](https://github.com/JacobPEvans/.github-ai/compare/v1.4.3...v1.4.4) (2026-10-24)


### Bug Fixes

* enforce seven-day Bun package age ([#24](https://github.com/JacobPEvans/.github-ai/issues/24)) ([e1c1628](https://github.com/JacobPEvans/.github-ai/commit/e1c1628da2be853bda539802e0a81bbb6fc947f3))

## [1.4.3](https://github.com/JacobPEvans/.github-ai/compare/v1.4.2...v1.4.3) (2026-10-20)


### CI

* pass the App ID through the client-id input of create-github-app-token ([#20](https://github.com/JacobPEvans/.github-ai/issues/20)) ([28f843f](https://github.com/JacobPEvans/.github-ai/commit/28f843f834bd07b012679fa7a540bcaa9da05104))

## [1.4.2](https://github.com/JacobPEvans/.github-ai/compare/v1.4.1...v1.4.2) (2026-10-20)


### Bug Fixes

* **release-notes:** end the job neutrally when the agent hits its deadline ([#18](https://github.com/JacobPEvans/.github-ai/issues/18)) ([20ef46b](https://github.com/JacobPEvans/.github-ai/commit/20ef46b433b6acbf236fe895b13ed8e20ac3dbf4))

## [1.4.1](https://github.com/JacobPEvans/.github-ai/compare/v1.4.0...v1.4.1) (2026-10-19)


### CI

* gate self-hosted dogfood callers on DOGFOOD_SELF_HOSTED ([#16](https://github.com/JacobPEvans/.github-ai/issues/16)) ([71f90bf](https://github.com/JacobPEvans/.github-ai/commit/71f90bf516ee7f0736614289d1940718028b5e2b))

## [1.4.0](https://github.com/JacobPEvans/.github-ai/compare/v1.3.2...v1.4.0) (2026-10-19)


### Features

* **gateway:** classify router budget and 5xx errors; advisory callers warn without an App token ([#12](https://github.com/JacobPEvans/.github-ai/issues/12)) ([b92ee3c](https://github.com/JacobPEvans/.github-ai/commit/b92ee3c8f3cb053b1e7b7433bca6251e38e22924))

## [1.3.2](https://github.com/JacobPEvans/.github-ai/compare/v1.3.1...v1.3.2) (2026-10-19)


### CI

* run the self-hosted dogfood jobs only when DOGFOOD_SELF_HOSTED is set ([#13](https://github.com/JacobPEvans/.github-ai/issues/13)) ([3f24a11](https://github.com/JacobPEvans/.github-ai/commit/3f24a11b276cf6cddfd328cc8331c4799b517097))

## [1.3.1](https://github.com/JacobPEvans/.github-ai/compare/v1.3.0...v1.3.1) (2026-10-18)


### Bug Fixes

* **dep-review:** merge pull request [#9](https://github.com/JacobPEvans/.github-ai/issues/9) from JacobPEvans/fix/dep-review-router-runner ([84970f2](https://github.com/JacobPEvans/.github-ai/commit/84970f26b312a0ce8007cc4de37e4eb9f659215c))
* **dep-review:** run the review job on the self-hosted pool ([84970f2](https://github.com/JacobPEvans/.github-ai/commit/84970f26b312a0ce8007cc4de37e4eb9f659215c))
* **dep-review:** run the review job on the self-hosted pool ([bda09e4](https://github.com/JacobPEvans/.github-ai/commit/bda09e43dcec393f746c7d0ae65be40e5e9db530))


### CI

* **release:** call the central release workflow ([#8](https://github.com/JacobPEvans/.github-ai/issues/8)) ([19ed2ba](https://github.com/JacobPEvans/.github-ai/commit/19ed2ba6e1cba99a5b1ed70901d7fc2b5b5b3428))

## [0.49.1](https://github.com/dryvist/ai-workflows/compare/v0.49.0...v0.49.1) (2026-10-13)


### CI

* **release-notes:** run the dogfood job only on release-please PRs ([#553](https://github.com/dryvist/ai-workflows/issues/553)) ([546eaa4](https://github.com/dryvist/ai-workflows/commit/546eaa400d0c52c622bdbc258115b59a53b2fc01))
* **release:** pin the release-please workflow to v1.17.0 ([#554](https://github.com/dryvist/ai-workflows/issues/554)) ([19206be](https://github.com/dryvist/ai-workflows/commit/19206be63cdfe25edc47856232c4d8806f418819))

## [0.49.0](https://github.com/dryvist/ai-workflows/compare/v0.48.9...v0.49.0) (2026-10-12)


### Features

* **workflows:** default the review models to the medium capability ([5f62cc6](https://github.com/dryvist/ai-workflows/commit/5f62cc648ae42d41bb5ab42194db993757401433))
* **workflows:** default the review models to the medium capability ([#550](https://github.com/dryvist/ai-workflows/issues/550)) ([8625786](https://github.com/dryvist/ai-workflows/commit/8625786dae224123b6e0e80ea78f63f2d08970b3))

## [0.48.9](https://github.com/dryvist/ai-workflows/compare/v0.48.8...v0.48.9) (2026-10-12)


### Bug Fixes

* **ai-workflows:** use capability model names ([a62453f](https://github.com/dryvist/ai-workflows/commit/a62453f75f0332fc658c618012154f1615f71719))
* **ai-workflows:** use capability model names ([#544](https://github.com/dryvist/ai-workflows/issues/544)) ([956f7b3](https://github.com/dryvist/ai-workflows/commit/956f7b36041dd26163fd2734aaeceb7e9e9541b1))

## [0.48.8](https://github.com/dryvist/ai-workflows/compare/v0.48.7...v0.48.8) (2026-10-11)


### Bug Fixes

* **dep-review:** pick the router key and role by repository visibility ([#542](https://github.com/dryvist/ai-workflows/issues/542)) ([a8bbc30](https://github.com/dryvist/ai-workflows/commit/a8bbc3092de519aaed459e019e8678c958e83cca))

## [0.48.7](https://github.com/dryvist/ai-workflows/compare/v0.48.6...v0.48.7) (2026-10-11)


### Bug Fixes

* **docs-sync:** update the default private docs repository name ([#535](https://github.com/dryvist/ai-workflows/issues/535)) ([9b60cb7](https://github.com/dryvist/ai-workflows/commit/9b60cb7b899701044f63096c9d8fa5f3ec930c86))
* **run-ai-agent:** run Claude when the runner cannot give Codex sudo ([#539](https://github.com/dryvist/ai-workflows/issues/539)) ([2ee202e](https://github.com/dryvist/ai-workflows/commit/2ee202e3fa8cdc622ce034942fe04cc5753374a7))

## [0.48.6](https://github.com/dryvist/ai-workflows/compare/v0.48.5...v0.48.6) (2026-10-11)


### CI

* **workflows:** hold the prompt catalog pin in one composite action ([#530](https://github.com/dryvist/ai-workflows/issues/530)) ([43d7f8b](https://github.com/dryvist/ai-workflows/commit/43d7f8b705b14ebcf2934cb184046f2cf9635f2a))

## [0.48.5](https://github.com/dryvist/ai-workflows/compare/v0.48.4...v0.48.5) (2026-10-11)


### CI

* promote the floating major tag after each release ([#528](https://github.com/dryvist/ai-workflows/issues/528)) ([49ea1ef](https://github.com/dryvist/ai-workflows/commit/49ea1ef17e1cd88697de7aeb5830a7ddecf1b3e3))

## [0.48.4](https://github.com/dryvist/ai-workflows/compare/v0.48.3...v0.48.4) (2026-10-11)


### Bug Fixes

* **docs-drift:** report an unparseable model reply as neutral invalid-response ([#521](https://github.com/dryvist/ai-workflows/issues/521)) ([3393d56](https://github.com/dryvist/ai-workflows/commit/3393d56a6ff503c4d0244858d53932e31c121aba))
* **docs:** carry only the source commit in the publisher trailer ([#524](https://github.com/dryvist/ai-workflows/issues/524)) ([169c7f1](https://github.com/dryvist/ai-workflows/commit/169c7f1360cb2e06bb8546ad4b33bfa6d8e0f94c))
* **policy-gate:** report a non-JSON verdict as invalid-response ([#523](https://github.com/dryvist/ai-workflows/issues/523)) ([298ade7](https://github.com/dryvist/ai-workflows/commit/298ade7e1e7ca302c947e3d92b0f62bdf4be0d76))

## [0.48.3](https://github.com/dryvist/ai-workflows/compare/v0.48.2...v0.48.3) (2026-10-10)


### Bug Fixes

* **ci:** resolve actionlint findings in workflow scripts ([#515](https://github.com/dryvist/ai-workflows/issues/515)) ([f498e01](https://github.com/dryvist/ai-workflows/commit/f498e01c807be7d2e4e314b3abc3930622ea1272))
* **thread-triage:** rename the needs-human verdict to escalate ([#516](https://github.com/dryvist/ai-workflows/issues/516)) ([3869eaa](https://github.com/dryvist/ai-workflows/commit/3869eaa2d84a2233a5e3d5eb7ddb0ed785eaab75))

## [0.48.2](https://github.com/dryvist/ai-workflows/compare/v0.48.1...v0.48.2) (2026-10-10)


### CI

* pin first-party workflow refs by commit SHA ([#513](https://github.com/dryvist/ai-workflows/issues/513)) ([11a1a55](https://github.com/dryvist/ai-workflows/commit/11a1a55bff10a4c4111e1002658021c2df126ce8))

## [0.48.1](https://github.com/dryvist/ai-workflows/compare/v0.48.0...v0.48.1) (2026-10-10)


### Bug Fixes

* **gateway:** classify router timeouts and the current no-fallback wording ([#510](https://github.com/dryvist/ai-workflows/issues/510)) ([3618883](https://github.com/dryvist/ai-workflows/commit/3618883e3e7175ec700617c1f632b200e1cca683))

## [0.48.0](https://github.com/dryvist/ai-workflows/compare/v0.47.6...v0.48.0) (2026-10-10)


### Features

* **scope:** decide promotions, lockfile and documentation-only changes by rule ([#508](https://github.com/dryvist/ai-workflows/issues/508)) ([a80127a](https://github.com/dryvist/ai-workflows/commit/a80127a21cc26f8282b2910b2da95517e4350c85))

## [0.47.6](https://github.com/dryvist/ai-workflows/compare/v0.47.5...v0.47.6) (2026-10-10)


### Bug Fixes

* **policy-gate:** default to the local review role ([#490](https://github.com/dryvist/ai-workflows/issues/490)) ([5551c5b](https://github.com/dryvist/ai-workflows/commit/5551c5b929bb0aaa6ac208d410ecf28e291defbe))
* **release-notes:** default highlights model to the local review role ([#491](https://github.com/dryvist/ai-workflows/issues/491)) ([6273088](https://github.com/dryvist/ai-workflows/commit/62730884439086d3bfba5dbf31385d08208e404c))

## [0.47.5](https://github.com/dryvist/ai-workflows/compare/v0.47.4...v0.47.5) (2026-10-10)


### CI

* set the gate profile ([#505](https://github.com/dryvist/ai-workflows/issues/505)) ([aeea364](https://github.com/dryvist/ai-workflows/commit/aeea36471baaa46a086c02fb7dee8b742f250c03))

## [0.47.4](https://github.com/dryvist/ai-workflows/compare/v0.47.3...v0.47.4) (2026-10-10)


### Bug Fixes

* **ci:** run the agent action from the same commit as its workflow ([#503](https://github.com/dryvist/ai-workflows/issues/503)) ([a21fabb](https://github.com/dryvist/ai-workflows/commit/a21fabb709ee8fe8fa553272cf67d59e0d2e6f8f))

## [0.47.3](https://github.com/dryvist/ai-workflows/compare/v0.47.2...v0.47.3) (2026-10-10)


### Bug Fixes

* **ci:** pin the workflows to ubuntu-24.04 ([#501](https://github.com/dryvist/ai-workflows/issues/501)) ([31f8836](https://github.com/dryvist/ai-workflows/commit/31f883658003c3dd3f48bf1a7524cc58986d5b45))

## [0.47.2](https://github.com/dryvist/ai-workflows/compare/v0.47.1...v0.47.2) (2026-10-10)


### CI

* consume shared workflows from v1 ([#499](https://github.com/dryvist/ai-workflows/issues/499)) ([7f0367e](https://github.com/dryvist/ai-workflows/commit/7f0367e7cc52ae09bd5fa926dd0a0c9f45bcb5aa))

## [0.47.1](https://github.com/dryvist/ai-workflows/compare/v0.47.0...v0.47.1) (2026-10-10)


### Bug Fixes

* **release:** cut a release for ci commits ([#497](https://github.com/dryvist/ai-workflows/issues/497)) ([014f51b](https://github.com/dryvist/ai-workflows/commit/014f51b169f712620de32f245f27477147cb3b18))


### CI

* pin reusable permission ceilings and gate increases behind a breaking title ([#494](https://github.com/dryvist/ai-workflows/issues/494)) ([15c8a69](https://github.com/dryvist/ai-workflows/commit/15c8a694ba937ebfcfa0af6658ab16db33b86bb7))
* run repo tests through one script in the Tests workflow and the Merge Gate ([#495](https://github.com/dryvist/ai-workflows/issues/495)) ([25e0a32](https://github.com/dryvist/ai-workflows/commit/25e0a32868b6aff2bbd86889ff66cc289e25dd11))

## [0.47.0](https://github.com/dryvist/ai-workflows/compare/v0.46.8...v0.47.0) (2026-10-10)


### Features

* **ci:** resilient advisory AI jobs and bounded release highlights ([#492](https://github.com/dryvist/ai-workflows/issues/492)) ([e3a6ccc](https://github.com/dryvist/ai-workflows/commit/e3a6ccc62207fa74614e2ede6b9c309f4714f5a2))

## [0.46.8](https://github.com/dryvist/ai-workflows/compare/v0.46.7...v0.46.8) (2026-10-08)


### Bug Fixes

* **ci:** grant actions: read to daily run limit callers ([#487](https://github.com/dryvist/ai-workflows/issues/487)) ([a080970](https://github.com/dryvist/ai-workflows/commit/a080970b5038987fa7ba0a11669a848bdd462367))

## [0.46.7](https://github.com/dryvist/ai-workflows/compare/v0.46.6...v0.46.7) (2026-10-08)


### Bug Fixes

* **ci:** request actions: read in daily run limit jobs ([#485](https://github.com/dryvist/ai-workflows/issues/485)) ([797584b](https://github.com/dryvist/ai-workflows/commit/797584b75268814a37cff1653d25b79cad13767d))

## [0.46.6](https://github.com/dryvist/ai-workflows/compare/v0.46.5...v0.46.6) (2026-10-08)


### Bug Fixes

* **ci:** default docs drift and hygiene digest to a role the router key reaches ([#483](https://github.com/dryvist/ai-workflows/issues/483)) ([1d6c10a](https://github.com/dryvist/ai-workflows/commit/1d6c10aa0a83fce124ce6f1117d0c7e7b57f2eca))

## [0.46.5](https://github.com/dryvist/ai-workflows/compare/v0.46.4...v0.46.5) (2026-10-08)


### Bug Fixes

* **ci:** run Codex as a non-root user on root self-hosted runners ([#481](https://github.com/dryvist/ai-workflows/issues/481)) ([09621ea](https://github.com/dryvist/ai-workflows/commit/09621ea75e723e1e047afe7c1840b019b9b660a3))

## [0.46.4](https://github.com/dryvist/ai-workflows/compare/v0.46.3...v0.46.4) (2026-10-08)


### Bug Fixes

* **ci:** drop id-token grant from reusable CI fix and review jobs ([#478](https://github.com/dryvist/ai-workflows/issues/478)) ([1cbf859](https://github.com/dryvist/ai-workflows/commit/1cbf85960bd2ea4f512d3684305feaca887b7a72))

## [0.46.3](https://github.com/dryvist/ai-workflows/compare/v0.46.2...v0.46.3) (2026-10-08)


### Bug Fixes

* **ci:** quote router header expression in run-ai-agent action ([#476](https://github.com/dryvist/ai-workflows/issues/476)) ([92cea2f](https://github.com/dryvist/ai-workflows/commit/92cea2f9f0f4f33ab0acef9b0e0d62095a7b7e4e))

## [0.46.2](https://github.com/dryvist/ai-workflows/compare/v0.46.1...v0.46.2) (2026-10-08)


### Bug Fixes

* **ci:** pass failure context to reusable handler ([#471](https://github.com/dryvist/ai-workflows/issues/471)) ([38ff7ee](https://github.com/dryvist/ai-workflows/commit/38ff7eef1523aad094bd11d675e7b0766e398799))

## [0.46.1](https://github.com/dryvist/ai-workflows/compare/v0.46.0...v0.46.1) (2026-10-08)


### Bug Fixes

* read staged blobs for verified commits ([#473](https://github.com/dryvist/ai-workflows/issues/473)) ([42d49dd](https://github.com/dryvist/ai-workflows/commit/42d49dd8f070f813563b5a025de4af8d315503c1))

## [0.46.0](https://github.com/dryvist/ai-workflows/compare/v0.45.8...v0.46.0) (2026-10-08)


### Features

* add local event agent modes ([1943ebe](https://github.com/dryvist/ai-workflows/commit/1943ebed73e9c3fb417b0691b6deb17ec9e190c7))
* add local event agent workflows ([5e36fc3](https://github.com/dryvist/ai-workflows/commit/5e36fc3b09a4ef6a4f3863e98165e94422af59cf))


### Bug Fixes

* select an allowed local policy-gate model ([7043e4f](https://github.com/dryvist/ai-workflows/commit/7043e4f057eb667c85783694027c8434679c1fb2))

## [0.45.8](https://github.com/dryvist/ai-workflows/compare/v0.45.7...v0.45.8) (2026-10-05)


### Bug Fixes

* **ai-agent:** log sanitized Claude result errors ([#468](https://github.com/dryvist/ai-workflows/issues/468)) ([fd80e05](https://github.com/dryvist/ai-workflows/commit/fd80e055a5ba82076689c88a459aa3edbd289c39))

## [0.45.7](https://github.com/dryvist/ai-workflows/compare/v0.45.6...v0.45.7) (2026-10-05)


### Bug Fixes

* **docs-drift:** parse wrapped JSON responses ([d987fcd](https://github.com/dryvist/ai-workflows/commit/d987fcd068cd0fed55355d24543fad2302901849))

## [0.45.6](https://github.com/dryvist/ai-workflows/compare/v0.45.5...v0.45.6) (2026-10-05)


### Bug Fixes

* **workflows:** retain docs review path ([#465](https://github.com/dryvist/ai-workflows/issues/465)) ([95448fa](https://github.com/dryvist/ai-workflows/commit/95448fa35f47e066bd86d800cd95c1cab2e2f336))

## [0.45.5](https://github.com/dryvist/ai-workflows/compare/v0.45.4...v0.45.5) (2026-10-04)


### Bug Fixes

* **ci:** run workflows via dispatch ([#463](https://github.com/dryvist/ai-workflows/issues/463)) ([3942788](https://github.com/dryvist/ai-workflows/commit/3942788015fe25c5856ed03abf23e2e97988048a))

## [0.45.4](https://github.com/dryvist/ai-workflows/compare/v0.45.3...v0.45.4) (2026-10-04)


### Bug Fixes

* **ci:** route release highlights to configured runner ([#461](https://github.com/dryvist/ai-workflows/issues/461)) ([db75f12](https://github.com/dryvist/ai-workflows/commit/db75f12e5abe02406f734424420722b19b9d21dd))

## [0.45.3](https://github.com/dryvist/ai-workflows/compare/v0.45.2...v0.45.3) (2026-10-04)


### Bug Fixes

* **ci:** enforce release highlights deadline ([#459](https://github.com/dryvist/ai-workflows/issues/459)) ([174d408](https://github.com/dryvist/ai-workflows/commit/174d408b17e750829a9a5c727702780f428aa1cb))

## [0.45.2](https://github.com/dryvist/ai-workflows/compare/v0.45.1...v0.45.2) (2026-10-04)


### Bug Fixes

* **ci:** bound release highlights agent call ([#457](https://github.com/dryvist/ai-workflows/issues/457)) ([a76bb2e](https://github.com/dryvist/ai-workflows/commit/a76bb2e49beddd60c8a77ce5f53a6fb88815c6f2))

## [0.45.1](https://github.com/dryvist/ai-workflows/compare/v0.45.0...v0.45.1) (2026-10-04)


### Bug Fixes

* **ci:** allow Code Simplifier dispatch bot ([e0ecd7c](https://github.com/dryvist/ai-workflows/commit/e0ecd7cdaae9f316a1182412c27b37ccbe9777c9))

## [0.45.0](https://github.com/dryvist/ai-workflows/compare/v0.44.3...v0.45.0) (2026-10-04)


### Features

* **ci:** add opt-in full Claude output ([f70f454](https://github.com/dryvist/ai-workflows/commit/f70f4546a8198b1f82a57728817d410e0413f60c))

## [0.44.3](https://github.com/dryvist/ai-workflows/compare/v0.44.2...v0.44.3) (2026-10-04)


### Bug Fixes

* **ci:** allow scheduled Actions bot in Codex adapter ([#450](https://github.com/dryvist/ai-workflows/issues/450)) ([a8a33ea](https://github.com/dryvist/ai-workflows/commit/a8a33ead49230cdffa32c4e3a905b42a63160a29))

## [0.44.2](https://github.com/dryvist/ai-workflows/compare/v0.44.1...v0.44.2) (2026-10-02)


### Bug Fixes

* **docs-drift:** fail loudly on a non-JSON drift response ([#444](https://github.com/dryvist/ai-workflows/issues/444)) ([62e28a1](https://github.com/dryvist/ai-workflows/commit/62e28a143b364312aa93327d70247dae54efee5b))

## [0.44.1](https://github.com/dryvist/ai-workflows/compare/v0.44.0...v0.44.1) (2026-09-26)


### Bug Fixes

* **scope-rubric:** route Molecule-executed test fixture changes to molecule:full ([#445](https://github.com/dryvist/ai-workflows/issues/445)) ([25e7312](https://github.com/dryvist/ai-workflows/commit/25e7312adcd886f6b29576cbbcc292e7483aba15))

## [0.44.0](https://github.com/dryvist/ai-workflows/compare/v0.43.9...v0.44.0) (2026-09-24)


### Features

* **workflows:** add docs-sync reusable workflow ([094480c](https://github.com/dryvist/ai-workflows/commit/094480cdb7d61dabfbc39ab80147e784923f7a28))
* **workflows:** add docs-sync reusable workflow ([f1de81e](https://github.com/dryvist/ai-workflows/commit/f1de81e58f5d4b64636a46c1e9fbed9ba5685a2c))

## [0.43.9](https://github.com/dryvist/ai-workflows/compare/v0.43.8...v0.43.9) (2026-09-21)


### Bug Fixes

* **scope-rubric:** a change to Molecule's own workflow forces molecule:full ([#436](https://github.com/dryvist/ai-workflows/issues/436)) ([1fc1a7d](https://github.com/dryvist/ai-workflows/commit/1fc1a7de2c65a18df002ad2503d3395428a83da6))

## [0.43.8](https://github.com/dryvist/ai-workflows/compare/v0.43.7...v0.43.8) (2026-09-20)


### Bug Fixes

* **pr-agent:** derive the client deadline from the job cap ([55a3358](https://github.com/dryvist/ai-workflows/commit/55a33587eb9d2414b42ac401a9eb17849d22f6e3))
* **pr-agent:** derive the client deadline from the job cap ([48d5301](https://github.com/dryvist/ai-workflows/commit/48d53013c2f6d7e5feb823ed647c67e531cb1154))

## [0.43.7](https://github.com/dryvist/ai-workflows/compare/v0.43.6...v0.43.7) (2026-09-20)


### Bug Fixes

* **ci:** run reusable-workflow scripts from the called workflow's own ref ([36d72a0](https://github.com/dryvist/ai-workflows/commit/36d72a0782f6ce459d6cf895db938a802ef508f4))

## [0.43.6](https://github.com/dryvist/ai-workflows/compare/v0.43.5...v0.43.6) (2026-09-20)


### Bug Fixes

* **scope-classify:** job summary lists one row per output ([#422](https://github.com/dryvist/ai-workflows/issues/422)) ([07c4abe](https://github.com/dryvist/ai-workflows/commit/07c4abe5cf2f5825c06014c3abb1c68cc032df20))

## [0.43.5](https://github.com/dryvist/ai-workflows/compare/v0.43.4...v0.43.5) (2026-09-19)


### Bug Fixes

* **policy-gate:** render the verdict from the ai-inference response file ([be7886c](https://github.com/dryvist/ai-workflows/commit/be7886c7dc5f128c26f6aac078d2cd4481e1fbf5))

## [0.43.4](https://github.com/dryvist/ai-workflows/compare/v0.43.3...v0.43.4) (2026-09-19)


### Bug Fixes

* **pr-agent:** default the open-source review role to review-oss ([8c53970](https://github.com/dryvist/ai-workflows/commit/8c53970b17524684dc40f71ce1f6a1e67b093e96))
* **pr-agent:** default the open-source review role to review-oss ([2ea788c](https://github.com/dryvist/ai-workflows/commit/2ea788c1e46b83a36e6ea1fffcc03708abde5def))

## [0.43.3](https://github.com/dryvist/ai-workflows/compare/v0.43.2...v0.43.3) (2026-09-19)


### Bug Fixes

* **ci:** scope-classify.yml checkout is now caller-agnostic ([88df2cd](https://github.com/dryvist/ai-workflows/commit/88df2cd07389eace6d7936f5e22aeef761ef9edd))

## [0.43.2](https://github.com/dryvist/ai-workflows/compare/v0.43.1...v0.43.2) (2026-09-19)


### Bug Fixes

* **pr-agent:** fail the step when PR-Agent logs a failed request ([9c08cba](https://github.com/dryvist/ai-workflows/commit/9c08cba0c7d6215a962dab954efee65fe097b4ce))
* **pr-agent:** fail the step when PR-Agent logs a failed request ([e255e9b](https://github.com/dryvist/ai-workflows/commit/e255e9bd97095ede57e752a888082e821bd9d620))

## [0.43.1](https://github.com/dryvist/ai-workflows/compare/v0.43.0...v0.43.1) (2026-09-19)


### Bug Fixes

* **review:** keep the review-public role default until the router carries review-oss ([c8c2b1c](https://github.com/dryvist/ai-workflows/commit/c8c2b1cfdf6013afa40b0e525e432fa851cb15f0))
* **review:** name the open-source review key and role without the word public ([6484d24](https://github.com/dryvist/ai-workflows/commit/6484d24aed4344c6bee759a3683c09201472745a))
* **review:** name the open-source review key and role without the word public ([e3470f3](https://github.com/dryvist/ai-workflows/commit/e3470f316979a1bfa78e9c3bd73f248739323d8b))

## [0.43.0](https://github.com/dryvist/ai-workflows/compare/v0.42.1...v0.43.0) (2026-09-19)


### Features

* **ci:** scope-classify gate (Jev, via typesafe-sdk) ([453286e](https://github.com/dryvist/ai-workflows/commit/453286ecaa870f328418e3f6e84a13cbd3903676))
* **review:** pick the router key and role by repository visibility ([5fb876d](https://github.com/dryvist/ai-workflows/commit/5fb876d407c233eb01ff58c1d407631717a5cc39))
* **review:** pick the router key and role by repository visibility ([328801a](https://github.com/dryvist/ai-workflows/commit/328801a8ebd5a67baa6846b8e47ba5c3590ec570))
* **run-ai-agent:** every agent and review call goes through the model router ([7f6219c](https://github.com/dryvist/ai-workflows/commit/7f6219c8b9d1dcc89416e3293784888a708038ae))
* **run-ai-agent:** reach the model router with one base URL and one key ([d9cb5fe](https://github.com/dryvist/ai-workflows/commit/d9cb5fe0f0c90b5f68e03b9b32334e46c4b422c6))


### Bug Fixes

* **ci:** close 5 review findings - fail-open, injection, rename evasion ([0ea9a4a](https://github.com/dryvist/ai-workflows/commit/0ea9a4a03269210d70a063c557cf1cbec9acd76b))
* **ci:** the promotion override was a no-op on every trunk repo ([2863510](https://github.com/dryvist/ai-workflows/commit/2863510345f860f40a6882f8547e6e915ac2583b))
* **ci:** tighten check_overrides() typing, avoid os.environ aliasing ([3b034d0](https://github.com/dryvist/ai-workflows/commit/3b034d0fffd1dc24c58ddf3a1ac2dedeb4f0ff3d))
* **run-ai-agent:** drop the claude_code_oauth_token alias ([8cdf27c](https://github.com/dryvist/ai-workflows/commit/8cdf27caa0ad14532ab78150da16b7f66932a2e7))
* **run-ai-agent:** fall back to the Claude role for Codex and to the cheap role for issue tasks ([691b8da](https://github.com/dryvist/ai-workflows/commit/691b8daa93bddb13e533a3d18c77172fc1e4d093))

## [0.42.1](https://github.com/dryvist/ai-workflows/compare/v0.42.0...v0.42.1) (2026-09-19)


### Bug Fixes

* **pr-agent:** accept LLM_PUBLIC_REVIEW_API_KEY so the org-required caller validates ([b84966b](https://github.com/dryvist/ai-workflows/commit/b84966b642c98ccd0b69309c144bde5c6a7b471d))
* **pr-agent:** accept LLM_PUBLIC_REVIEW_API_KEY so the org-required caller validates ([efce8ac](https://github.com/dryvist/ai-workflows/commit/efce8acb75b838b7a5a1fb354e2651cf406973d4))

## [0.42.0](https://github.com/dryvist/ai-workflows/compare/v0.41.0...v0.42.0) (2026-09-19)


### Features

* **review:** instruct PR-Agent, commit-review, and policy-gate to enforce Native-First ([fd0053b](https://github.com/dryvist/ai-workflows/commit/fd0053b2804f500a4a8540d9acd2b5bb6d12df67))
* **review:** instruct PR-Agent, commit-review, and policy-gate to enforce Native-First ([67c5783](https://github.com/dryvist/ai-workflows/commit/67c5783675e8881a611f8fc311a8675d6293fd4f))


### Bug Fixes

* **ai-review:** scope pr-agent and commit-review concurrency groups per pull request and per ref ([#396](https://github.com/dryvist/ai-workflows/issues/396)) ([da58c77](https://github.com/dryvist/ai-workflows/commit/da58c77c394aaeb3bab792de7513e107279ebd9c))

## [0.41.0](https://github.com/dryvist/ai-workflows/compare/v0.40.1...v0.41.0) (2026-09-18)


### Features

* **workflows:** commit-review — an AI review of every push on every branch ([#393](https://github.com/dryvist/ai-workflows/issues/393)) ([03e4c68](https://github.com/dryvist/ai-workflows/commit/03e4c6879d77c1c3133501dd5f5e4437b52ea472))

## [0.40.1](https://github.com/dryvist/ai-workflows/compare/v0.40.0...v0.40.1) (2026-09-13)


### Bug Fixes

* **policy-gate:** inherit the caller's permissions instead of requesting write ([#390](https://github.com/dryvist/ai-workflows/issues/390)) ([99d90bf](https://github.com/dryvist/ai-workflows/commit/99d90bf57652d398178d25f9b36d53beb1b6a1e1))
* **policy-gate:** make router secrets optional, fail closed in-job ([#391](https://github.com/dryvist/ai-workflows/issues/391)) ([43f563e](https://github.com/dryvist/ai-workflows/commit/43f563e8b859ad56aa2a1868b109223a9d9b47ac))

## [0.40.0](https://github.com/dryvist/ai-workflows/compare/v0.39.0...v0.40.0) (2026-09-13)


### Features

* **pricing-discovery:** orchestration + reusable workflow (PR B of 2) ([#388](https://github.com/dryvist/ai-workflows/issues/388)) ([438006d](https://github.com/dryvist/ai-workflows/commit/438006db9bd87a53a96e154010629c6f2f275383))
* **pricing-discovery:** registry diff/patch library (PR A of 2) ([#387](https://github.com/dryvist/ai-workflows/issues/387)) ([b11b9cc](https://github.com/dryvist/ai-workflows/commit/b11b9ccc6189a822073185e93d73d3f12f2458db))

## [0.39.0](https://github.com/dryvist/ai-workflows/compare/v0.38.0...v0.39.0) (2026-09-12)


### Features

* **policy-gate:** add advisory PR policy-gate reusable workflow ([#384](https://github.com/dryvist/ai-workflows/issues/384)) ([ea3f010](https://github.com/dryvist/ai-workflows/commit/ea3f0107b94982271d4b532cc02829864736485e))

## [0.38.0](https://github.com/dryvist/ai-workflows/compare/v0.37.0...v0.38.0) (2026-09-12)


### Features

* **pr-agent:** run PR-Agent on the router with a retry-then-fail contract ([53e565c](https://github.com/dryvist/ai-workflows/commit/53e565c536df185fdf7294f6c5d34335dfbca8d2))
* **pr-agent:** run PR-Agent on the router with a retry-then-fail contract ([ac98c2b](https://github.com/dryvist/ai-workflows/commit/ac98c2b5395b40d55b8df884bbe799468c5b27c1))


### Bug Fixes

* **ci:** copy the org markdownlint config and assert the scripts ref ([3036afb](https://github.com/dryvist/ai-workflows/commit/3036afb488678092689a729a35bde0897f63534a))
* **workflows:** take the scripts ref from an input, not job_workflow_sha ([6f7b0ad](https://github.com/dryvist/ai-workflows/commit/6f7b0ad20b95f386a9570700c17220f25c5cf2e1))

## [0.37.0](https://github.com/dryvist/ai-workflows/compare/v0.36.0...v0.37.0) (2026-09-04)


### Features

* **code-simplifier:** add router provider mode with advisory sticky comment ([92de4ea](https://github.com/dryvist/ai-workflows/commit/92de4ea4283b10b80e69793e9d169c5d92732e02))
* **docs-drift:** post-merge docs-drift detector on the router ([23fbf04](https://github.com/dryvist/ai-workflows/commit/23fbf048b139c44a63bdf8b9cc727734264a6546))
* **local-review:** add router-backed advisory PR review workflow ([9be6d16](https://github.com/dryvist/ai-workflows/commit/9be6d166b388c2d9c3812318aabb005e71375082))
* **repo-hygiene-digest:** nightly read-only branch, PR, and promotion digest ([dfe5dac](https://github.com/dryvist/ai-workflows/commit/dfe5dac840dd88a08a6dbe360cb9d14e9152a442))
* **thread-triage:** classify unresolved review threads via the router ([11224bf](https://github.com/dryvist/ai-workflows/commit/11224bfb54385688865b4660f4328e0e6ec114e0))

## [0.36.0](https://github.com/dryvist/ai-workflows/compare/v0.35.1...v0.36.0) (2026-09-04)


### Features

* **workflows:** add secure docs publisher ([d231b72](https://github.com/dryvist/ai-workflows/commit/d231b72958c0d3e8ecd540224d7fecdbd4f5b4ef))
* **workflows:** add secure docs publisher ([028f0b4](https://github.com/dryvist/ai-workflows/commit/028f0b48f742fd7bd046527931ef9b760c6f586c))


### Bug Fixes

* **workflows:** install bun dependencies before running tests ([f794775](https://github.com/dryvist/ai-workflows/commit/f794775978f46286409423a1c18434aeb706e188))
* **workflows:** scan publisher output with private policy ([61a4bdc](https://github.com/dryvist/ai-workflows/commit/61a4bdc419c052bb9a4ba75ca81d9056b9bc7337))

## [0.35.1](https://github.com/dryvist/ai-workflows/compare/v0.35.0...v0.35.1) (2026-08-07)


### Bug Fixes

* **run-ai-agent:** fall back to claude when codex fails at runtime ([#367](https://github.com/dryvist/ai-workflows/issues/367)) ([7c02164](https://github.com/dryvist/ai-workflows/commit/7c02164d8cb65fd18b3c322c31e21d1878e95ee4))

## [0.35.0](https://github.com/dryvist/ai-workflows/compare/v0.34.0...v0.35.0) (2026-08-01)


### Features

* **workflows:** declare explicit secrets contracts on 3 more reusable workflows ([#364](https://github.com/dryvist/ai-workflows/issues/364)) ([bde7526](https://github.com/dryvist/ai-workflows/commit/bde75264e035c5d7b30e0b5c0bfc54733c8b97cb))

## [0.34.0](https://github.com/dryvist/ai-workflows/compare/v0.33.1...v0.34.0) (2026-08-01)


### Features

* **post-merge-docs-review:** support draft PRs and per-caller prompt notes ([#362](https://github.com/dryvist/ai-workflows/issues/362)) ([1de2cb7](https://github.com/dryvist/ai-workflows/commit/1de2cb7469b375146b1b664b74fa6a40d19142d9))

## [0.33.1](https://github.com/dryvist/ai-workflows/compare/v0.33.0...v0.33.1) (2026-07-23)


### Bug Fixes

* **run-ai-agent:** fall back to claude when codex has no openai_api_key ([#358](https://github.com/dryvist/ai-workflows/issues/358)) ([6e10b39](https://github.com/dryvist/ai-workflows/commit/6e10b39408d8fffbdd24da24621ec56501c3862f))

## [0.33.0](https://github.com/dryvist/ai-workflows/compare/v0.32.0...v0.33.0) (2026-07-19)


### Features

* **prompts:** consume central catalog and retire GH-AW ([#354](https://github.com/dryvist/ai-workflows/issues/354)) ([9144bb5](https://github.com/dryvist/ai-workflows/commit/9144bb5f537d5f0a0d4e42d0e898047130b14e8b))

## [0.32.0](https://github.com/dryvist/ai-workflows/compare/v0.31.0...v0.32.0) (2026-07-18)


### Features

* support Claude or Codex in reusable AI workflows ([e1d6aa8](https://github.com/dryvist/ai-workflows/commit/e1d6aa861736de1015746c2203c4b04ea280b914))

## [0.31.0](https://github.com/dryvist/ai-workflows/compare/v0.30.3...v0.31.0) (2026-07-12)


### Features

* **reusables:** derive repo_context/workflow_name from github.* context ([#346](https://github.com/dryvist/ai-workflows/issues/346)) ([7828ea5](https://github.com/dryvist/ai-workflows/commit/7828ea58ca9a7c3a9ddc6987a0671551bd21524b))


### Bug Fixes

* **lint:** clear markdown-lint failures blocking release 0.31.0 ([#349](https://github.com/dryvist/ai-workflows/issues/349)) ([d99dfb0](https://github.com/dryvist/ai-workflows/commit/d99dfb039bc0857df6945dd1e0228edd277b39a0))

## [0.30.3](https://github.com/dryvist/ai-workflows/compare/v0.30.2...v0.30.3) (2026-07-05)


### Bug Fixes

* issue workflows mint an App token instead of OIDC exchange ([4c2ae28](https://github.com/dryvist/ai-workflows/commit/4c2ae28174c75c8c51625bd18cddd88bd9f4246b))

## [0.30.2](https://github.com/dryvist/ai-workflows/compare/v0.30.1...v0.30.2) (2026-07-05)


### Bug Fixes

* daily-limit gate robustness (skip on cap + fail-open, no caller actions:read) ([#332](https://github.com/dryvist/ai-workflows/issues/332)) ([a529037](https://github.com/dryvist/ai-workflows/commit/a529037d1936645e2a90e3734df915bfb7afa7ac))

## [0.30.1](https://github.com/dryvist/ai-workflows/compare/v0.30.0...v0.30.1) (2026-07-05)


### Bug Fixes

* responder forwards explicit secrets, not inherit ([#330](https://github.com/dryvist/ai-workflows/issues/330)) ([d8e06cc](https://github.com/dryvist/ai-workflows/commit/d8e06cc03f98e8baa1d3136f6a7c1dd5eb78a093))

## [0.30.0](https://github.com/dryvist/ai-workflows/compare/v0.29.1...v0.30.0) (2026-07-04)


### Features

* **dep-review:** consolidate the two dependency reviewers into cc-dep-review ([#328](https://github.com/dryvist/ai-workflows/issues/328)) ([2737601](https://github.com/dryvist/ai-workflows/commit/27376018bf56c8ab3953c7ae6e23b5450673f743))

## [0.29.1](https://github.com/dryvist/ai-workflows/compare/v0.29.0...v0.29.1) (2026-07-03)


### Bug Fixes

* responder commits fixes via shared verified-commit path ([13d3ef7](https://github.com/dryvist/ai-workflows/commit/13d3ef73e10341f26a8304904a85a4a6aa2e25c3))

## [0.29.0](https://github.com/dryvist/ai-workflows/compare/v0.28.0...v0.29.0) (2026-07-03)


### Features

* add cc-pr-review-responder reusable workflow ([dfd9a5e](https://github.com/dryvist/ai-workflows/commit/dfd9a5e10d5fc093b24779c5f21a5cd6d430d4ab))

## [0.28.0](https://github.com/dryvist/ai-workflows/compare/v0.27.0...v0.28.0) (2026-07-03)


### Features

* **dependency-review:** untrusted-tier AI reviewer with native gate ([b014198](https://github.com/dryvist/ai-workflows/commit/b0141982a633d12d790bb75746ca45c2b5d0c459))

## [0.27.0](https://github.com/dryvist/ai-workflows/compare/v0.26.2...v0.27.0) (2026-07-03)


### Features

* declare GH_APP_CLAUDE_BOT_PRIVATE_KEY on review-thread-resolver ([#320](https://github.com/dryvist/ai-workflows/issues/320)) ([6c762e3](https://github.com/dryvist/ai-workflows/commit/6c762e3773969aa5b6d8f09b8a427201b1b25934))

## [0.26.2](https://github.com/dryvist/ai-workflows/compare/v0.26.1...v0.26.2) (2026-07-03)


### Bug Fixes

* validate check-runs API response in _ai-merge-gate ([#315](https://github.com/dryvist/ai-workflows/issues/315)) ([71d2c1c](https://github.com/dryvist/ai-workflows/commit/71d2c1c845d5f00b6dcac635e2d45a01386c6c69)), closes [#302](https://github.com/dryvist/ai-workflows/issues/302)

## [0.26.1](https://github.com/dryvist/ai-workflows/compare/v0.26.0...v0.26.1) (2026-07-03)


### Bug Fixes

* declare GH_ACTION_AI_API_KEY on comment workflows for explicit secret passing ([#313](https://github.com/dryvist/ai-workflows/issues/313)) ([b4875cc](https://github.com/dryvist/ai-workflows/commit/b4875cc763fc8908bbf8d9e1e50a085e75bb7fa1))

## [0.26.0](https://github.com/dryvist/ai-workflows/compare/v0.25.0...v0.26.0) (2026-07-03)


### Features

* add cc-release-notes reusable workflow ([#310](https://github.com/dryvist/ai-workflows/issues/310)) ([fd915df](https://github.com/dryvist/ai-workflows/commit/fd915df17e0b46bafb8d8ad97ee614cf4fbf8735))

## [0.25.0](https://github.com/dryvist/ai-workflows/compare/v0.24.0...v0.25.0) (2026-07-03)


### Features

* add cc-dep-review reusable workflow ([#307](https://github.com/dryvist/ai-workflows/issues/307)) ([7849e22](https://github.com/dryvist/ai-workflows/commit/7849e22ad594cfc268fa55b5f035e4eaf9be3d5a))

## [0.24.0](https://github.com/dryvist/ai-workflows/compare/v0.23.7...v0.24.0) (2026-07-03)


### Features

* add review-thread-resolver reusable workflow ([#306](https://github.com/dryvist/ai-workflows/issues/306)) ([6cb6a79](https://github.com/dryvist/ai-workflows/commit/6cb6a799795238280bc513e7f3f7b8c9e2958f1f))

## [0.23.7](https://github.com/dryvist/ai-workflows/compare/v0.23.6...v0.23.7) (2026-07-02)


### Bug Fixes

* remove inputs-in-with from backlog example (schedule startup failure) ([7556708](https://github.com/dryvist/ai-workflows/commit/7556708c402d6c1fac07ba7329ea724d5dcce940))

## [0.23.6](https://github.com/dryvist/ai-workflows/compare/v0.23.5...v0.23.6) (2026-07-02)


### Bug Fixes

* remove colliding concurrency from backlog example caller ([a6bbfad](https://github.com/dryvist/ai-workflows/commit/a6bbfad94ffba90c706509948b0a56558efb9464))

## [0.23.5](https://github.com/dryvist/ai-workflows/compare/v0.23.4...v0.23.5) (2026-07-02)


### Bug Fixes

* remove actions:read from issue-backlog-sweep (broke workflow_call) ([50c2053](https://github.com/dryvist/ai-workflows/commit/50c20530b2fcf93465f4928008d2986c31c12208))

## [0.23.4](https://github.com/dryvist/ai-workflows/compare/v0.23.3...v0.23.4) (2026-07-02)


### Bug Fixes

* **write-workflows:** stage via add+reset so gitignored .ai-workflows doesn't break commits ([#294](https://github.com/dryvist/ai-workflows/issues/294)) ([9290f35](https://github.com/dryvist/ai-workflows/commit/9290f35799d08c3853161fabcf2126b09d989f1b))

## [0.23.3](https://github.com/dryvist/ai-workflows/compare/v0.23.2...v0.23.3) (2026-07-02)


### Bug Fixes

* **write-workflows:** clear stale index.lock + surface git stderr in verified-commit ([#292](https://github.com/dryvist/ai-workflows/issues/292)) ([46844c2](https://github.com/dryvist/ai-workflows/commit/46844c2d441786d3603cdc336d4ea709a8b9caeb))

## [0.23.2](https://github.com/dryvist/ai-workflows/compare/v0.23.1...v0.23.2) (2026-07-02)


### Bug Fixes

* drop issue-backlog-sweep secrets block (broke workflow_call) ([9fb2d01](https://github.com/dryvist/ai-workflows/commit/9fb2d011207e689fa75c8344a9ca127ce3854f94))

## [0.23.1](https://github.com/dryvist/ai-workflows/compare/v0.23.0...v0.23.1) (2026-07-02)


### Bug Fixes

* declare explicit secrets on issue-backlog-sweep reusable ([4e8a526](https://github.com/dryvist/ai-workflows/commit/4e8a52670fe056a9282627f3fba6733ae4aeaa0c))

## [0.23.0](https://github.com/dryvist/ai-workflows/compare/v0.22.0...v0.23.0) (2026-07-02)


### Features

* add issue-backlog-sweep reusable workflow ([4d14e0d](https://github.com/dryvist/ai-workflows/commit/4d14e0d2b357000a88d1956eb141c2f2e5c7aff2))

## [0.22.0](https://github.com/dryvist/ai-workflows/compare/v0.21.1...v0.22.0) (2026-07-02)


### Features

* **run-claude-code:** inject canonical org instructions into CI Claude ([#281](https://github.com/dryvist/ai-workflows/issues/281)) ([96433fa](https://github.com/dryvist/ai-workflows/commit/96433fa661254eeb32723d645f079231979d3a19))

## [0.21.1](https://github.com/dryvist/ai-workflows/compare/v0.21.0...v0.21.1) (2026-06-22)


### Bug Fixes

* **issue-resolver:** open PR via createCommitOnBranch instead of Claude git/gh ([#272](https://github.com/dryvist/ai-workflows/issues/272)) ([75adb53](https://github.com/dryvist/ai-workflows/commit/75adb53a38c5f374012ca820d64946393bb86d3f))

## [0.21.0](https://github.com/dryvist/ai-workflows/compare/v0.20.3...v0.21.0) (2026-06-22)


### Features

* **issue-resolver:** ai:ready label trigger, no size cap, autonomous triage→resolve chain ([#270](https://github.com/dryvist/ai-workflows/issues/270)) ([52a6b75](https://github.com/dryvist/ai-workflows/commit/52a6b75a073625fa05d42d5415dfbdf1c2d9dc0d))

## [0.20.3](https://github.com/dryvist/ai-workflows/compare/v0.20.2...v0.20.3) (2026-06-21)


### Bug Fixes

* **cc-ci-fix:** commit fixes to PR branch via createCommitOnBranch (workflow_run-compatible) ([#265](https://github.com/dryvist/ai-workflows/issues/265)) ([1b8f128](https://github.com/dryvist/ai-workflows/commit/1b8f12845f25c0843907e91b188e7668d7d205dd))

## [0.20.2](https://github.com/dryvist/ai-workflows/compare/v0.20.1...v0.20.2) (2026-06-21)


### Bug Fixes

* **cc-ci-fix:** revert to web-flow commit signing ([#261](https://github.com/dryvist/ai-workflows/issues/261) broke signed-commit repos) ([#263](https://github.com/dryvist/ai-workflows/issues/263)) ([9349890](https://github.com/dryvist/ai-workflows/commit/9349890dd7468a153265c27a8cc74cf2cfd86990))

## [0.20.1](https://github.com/dryvist/ai-workflows/compare/v0.20.0...v0.20.1) (2026-06-21)


### Bug Fixes

* **cc-ci-fix:** commit all working-tree changes (capture formatter fixes) ([#261](https://github.com/dryvist/ai-workflows/issues/261)) ([774c3aa](https://github.com/dryvist/ai-workflows/commit/774c3aa1a329000f8cbbed0f5b3d9bebaa5e91c7))

## [0.20.0](https://github.com/dryvist/ai-workflows/compare/v0.19.1...v0.20.0) (2026-06-21)


### Features

* **suite-ci:** forward daily_run_limit to cc-ci-fix ([#259](https://github.com/dryvist/ai-workflows/issues/259)) ([c641354](https://github.com/dryvist/ai-workflows/commit/c641354cfb6461dd4ecce8964e808b2be6b0d388))

## [0.19.1](https://github.com/dryvist/ai-workflows/compare/v0.19.0...v0.19.1) (2026-06-20)


### Bug Fixes

* **auth:** keep generic GH_ACTION_AI_API_KEY name for the OAuth credential ([#257](https://github.com/dryvist/ai-workflows/issues/257)) ([2ab1098](https://github.com/dryvist/ai-workflows/commit/2ab10980fe591c77e7ab6d3ccfb94414b89d8c57))

## [0.19.0](https://github.com/dryvist/ai-workflows/compare/v0.18.0...v0.19.0) (2026-06-20)


### ⚠ BREAKING CHANGES

* **auth:** workflows now read secrets.GH_ACTION_AI_OAUTH_TOKEN (a Claude Code OAuth token, sk-ant-oat-...) instead of secrets.GH_ACTION_AI_API_KEY. Create the GH_ACTION_AI_OAUTH_TOKEN org secret before running.

### Bug Fixes

* **auth:** authenticate via Claude Code OAuth token, not API key ([#255](https://github.com/dryvist/ai-workflows/issues/255)) ([25c4fdc](https://github.com/dryvist/ai-workflows/commit/25c4fdcc09af0d21ab94bb2c91fadfce03efeeb0))

## [0.18.0](https://github.com/dryvist/ai-workflows/compare/v0.17.1...v0.18.0) (2026-06-20)


### ⚠ BREAKING CHANGES

* reusable workflow paths gain a cc- prefix and auth/model secret+var names move to GH_ACTION_AI_*. Consumers must update uses: paths and provision GH_ACTION_AI_API_KEY (secret) + GH_ACTION_AI_BASE_URL/_MODEL* (vars).

### Features

* generic GH_ACTION_AI_* auth namespace + cc- prefix on Claude write-workflows ([#251](https://github.com/dryvist/ai-workflows/issues/251)) ([9385ceb](https://github.com/dryvist/ai-workflows/commit/9385ceb71371bc3a6c80f359ee76dea43b625222))

## [0.17.1](https://github.com/dryvist/ai-workflows/compare/v0.17.0...v0.17.1) (2026-06-12)


### Bug Fixes

* **actions:** remove expression syntax from action input descriptions ([#246](https://github.com/dryvist/ai-workflows/issues/246)) ([456f7d9](https://github.com/dryvist/ai-workflows/commit/456f7d967b6cb7aabf11fb8c7c4859755ab1a9ab))

## [0.17.0](https://github.com/dryvist/ai-workflows/compare/v0.16.1...v0.17.0) (2026-06-04)


### Features

* **project-router:** native routing + drop invalid openrouter/free fallback ([#244](https://github.com/dryvist/ai-workflows/issues/244)) ([2f28cd4](https://github.com/dryvist/ai-workflows/commit/2f28cd47cd24afae842629b44716cf1fdf81cb13))

## [0.16.1](https://github.com/dryvist/ai-workflows/compare/v0.16.0...v0.16.1) (2026-06-01)


### Bug Fixes

* **ci:** repoint release-please caller to org-native reusable workflow ([#240](https://github.com/dryvist/ai-workflows/issues/240)) ([3d92946](https://github.com/dryvist/ai-workflows/commit/3d92946486d7bdf29aea886f8cafe6d1cde0e38c))
* **ci:** retarget reusable-workflow uses: refs to current org homes ([#238](https://github.com/dryvist/ai-workflows/issues/238)) ([5b25275](https://github.com/dryvist/ai-workflows/commit/5b252758ed4edd6c46b32e1c9a586c9d5394bd9b))

## [0.16.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.15.1...v0.16.0) (2026-05-24)


### Features

* **attribution:** apply agentic-workflows label to declarative bot PRs/issues ([#232](https://github.com/JacobPEvans/ai-workflows/issues/232)) ([fc97d3f](https://github.com/JacobPEvans/ai-workflows/commit/fc97d3fbeaf59c1d7ca8583b5da88fcb7a05fc40))

## [0.15.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.15.0...v0.15.1) (2026-05-21)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#226](https://github.com/JacobPEvans/ai-workflows/issues/226)) ([b8c3c64](https://github.com/JacobPEvans/ai-workflows/commit/b8c3c640d909fdb16dad35024590032a82bf6412))

## [0.15.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.14.1...v0.15.0) (2026-05-19)


### Features

* **workflows:** add runner_label input to all reusable workflows ([#223](https://github.com/JacobPEvans/ai-workflows/issues/223)) ([3514f98](https://github.com/JacobPEvans/ai-workflows/commit/3514f98a6120ebfd75fb6e03c0261418e6142984))

## [0.14.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.14.0...v0.14.1) (2026-05-18)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#221](https://github.com/JacobPEvans/ai-workflows/issues/221)) ([8c63606](https://github.com/JacobPEvans/ai-workflows/commit/8c63606f9300958aeeceab27340b4e16c8216e18))

## [0.14.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.6...v0.14.0) (2026-05-17)


### Features

* **actions:** centralize claude-code-action invocation via composite ([#217](https://github.com/JacobPEvans/ai-workflows/issues/217)) ([a06a2f0](https://github.com/JacobPEvans/ai-workflows/commit/a06a2f0b86cbf5e26547260f55fd6ce23fa6f8f4))

## [0.13.6](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.5...v0.13.6) (2026-05-14)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#215](https://github.com/JacobPEvans/ai-workflows/issues/215)) ([8716952](https://github.com/JacobPEvans/ai-workflows/commit/87169525c7e36f139242604198dd253955791c95))

## [0.13.5](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.4...v0.13.5) (2026-05-11)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#212](https://github.com/JacobPEvans/ai-workflows/issues/212)) ([6c417a9](https://github.com/JacobPEvans/ai-workflows/commit/6c417a9e6bd62a3d1d2940541dc69ac2e71cadcb))

## [0.13.4](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.3...v0.13.4) (2026-05-07)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#210](https://github.com/JacobPEvans/ai-workflows/issues/210)) ([ed1d2ee](https://github.com/JacobPEvans/ai-workflows/commit/ed1d2ee8cb5cfc27ecfb1b21cd0e3ea2f7d720bb))

## [0.13.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.2...v0.13.3) (2026-05-06)


### Bug Fixes

* **issue-resolver:** restrict git tools to read-only to enforce signed commits ([14b27a3](https://github.com/JacobPEvans/ai-workflows/commit/14b27a3c698768f6522ce5acb74b89fd138a038c))

## [0.13.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.1...v0.13.2) (2026-05-04)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#206](https://github.com/JacobPEvans/ai-workflows/issues/206)) ([0e65c2c](https://github.com/JacobPEvans/ai-workflows/commit/0e65c2c2fa315dd8e5cee0f79dd766108d240825))

## [0.13.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.13.0...v0.13.1) (2026-05-03)


### Bug Fixes

* **ci:** remove deprecated app-id secret passthrough ([f0b762e](https://github.com/JacobPEvans/ai-workflows/commit/f0b762e4fcfb413144ba92c63f4356eadabb67b0))

## [0.13.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.12...v0.13.0) (2026-05-02)


### Features

* **shared:** host + trim repo-health-audit in ai-workflows ([#191](https://github.com/JacobPEvans/ai-workflows/issues/191)) ([0f90f66](https://github.com/JacobPEvans/ai-workflows/commit/0f90f66b3501c607585f49c3ea58029ffbc8042d))

## [0.12.12](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.11...v0.12.12) (2026-05-02)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#196](https://github.com/JacobPEvans/ai-workflows/issues/196)) ([54b8bd1](https://github.com/JacobPEvans/ai-workflows/commit/54b8bd1e13841c2ade3879346f7def3827a6d0f4))

## [0.12.11](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.10...v0.12.11) (2026-05-02)


### Bug Fixes

* **ai-moderator:** reduce hide_comment blast radius and fix lockfile compilation ([#189](https://github.com/JacobPEvans/ai-workflows/issues/189)) ([946f7d9](https://github.com/JacobPEvans/ai-workflows/commit/946f7d980be5ee13183e997e4a91551e1cfe52bd))

## [0.12.10](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.9...v0.12.10) (2026-04-29)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#192](https://github.com/JacobPEvans/ai-workflows/issues/192)) ([4b4846b](https://github.com/JacobPEvans/ai-workflows/commit/4b4846b9e289ccf0314aa15a46b0429d728d5b52))

## [0.12.9](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.8...v0.12.9) (2026-04-26)


### Bug Fixes

* **workflows:** remove invalid openrouter/free fallback and add preflight check ([d44891f](https://github.com/JacobPEvans/ai-workflows/commit/d44891f6b9b5b1624278c8c92ca03c8363c4d9a8)), closes [#235](https://github.com/JacobPEvans/ai-workflows/issues/235)

## [0.12.8](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.7...v0.12.8) (2026-04-25)


### Bug Fixes

* **workflows:** replace dogfood-all nested calls with gh API ([#180](https://github.com/JacobPEvans/ai-workflows/issues/180)) ([d3ec148](https://github.com/JacobPEvans/ai-workflows/commit/d3ec148a8e19509f29daf4767f9e3f54577a0f5f))

## [0.12.7](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.6...v0.12.7) (2026-04-25)


### Bug Fixes

* **workflows:** repair dogfood-all so dispatches and cron actually run ([3c7a320](https://github.com/JacobPEvans/ai-workflows/commit/3c7a320098935da8f4a4b3f784e38695baac2e1b)), closes [#175](https://github.com/JacobPEvans/ai-workflows/issues/175)

## [0.12.6](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.5...v0.12.6) (2026-04-24)


### Bug Fixes

* **deps:** refresh gh-aw action SHA pins ([#172](https://github.com/JacobPEvans/ai-workflows/issues/172)) ([d7d86e0](https://github.com/JacobPEvans/ai-workflows/commit/d7d86e0179628bc9934ceb1af51110b9afa20d1b))

## [0.12.5](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.4...v0.12.5) (2026-04-21)


### Bug Fixes

* **ci:** add gh-aw-pin-refresh workflow and recompile lock files ([3aa3551](https://github.com/JacobPEvans/ai-workflows/commit/3aa35511581e641312bf59b20061f12a002447ff))

## [0.12.4](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.3...v0.12.4) (2026-04-19)


### Bug Fixes

* **workflows:** move ANTHROPIC_BASE_URL to job-level env ([#165](https://github.com/JacobPEvans/ai-workflows/issues/165)) ([230055f](https://github.com/JacobPEvans/ai-workflows/commit/230055f7ce3f0e1fba9fc2527d7c724cfc5c31b1))

## [0.12.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.2...v0.12.3) (2026-04-18)


### Bug Fixes

* **workflows:** exclude copilot[bot], make notify-ai-pr configurable ([#162](https://github.com/JacobPEvans/ai-workflows/issues/162)) ([4ef802c](https://github.com/JacobPEvans/ai-workflows/commit/4ef802c2e11ddf0f0d88143858ac873aff94344b))

## [0.12.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.1...v0.12.2) (2026-04-13)


### Bug Fixes

* add automation bots to AI Moderator skip-bots ([#155](https://github.com/JacobPEvans/ai-workflows/issues/155)) ([0ed80f0](https://github.com/JacobPEvans/ai-workflows/commit/0ed80f0489e7992d02ccebe7c338025775e8cd2c))

## [0.12.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.12.0...v0.12.1) (2026-04-12)


### Bug Fixes

* remove deliberate failing test after ci-doctor validation ([#152](https://github.com/JacobPEvans/ai-workflows/issues/152)) ([a366fbc](https://github.com/JacobPEvans/ai-workflows/commit/a366fbc36f341dd0449b21440cc9617b38985381))

## [0.12.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.11.4...v0.12.0) (2026-04-08)


### Features

* add AI merge gate and documentation drift detector ([#132](https://github.com/JacobPEvans/ai-workflows/issues/132)) ([0f255e1](https://github.com/JacobPEvans/ai-workflows/commit/0f255e19a948e4165faf8f7117aed516aaffe1b3))

## [0.11.4](https://github.com/JacobPEvans/ai-workflows/compare/v0.11.3...v0.11.4) (2026-04-07)


### Bug Fixes

* disable claude-review workflow — replaced by Gemini + Copilot ([#130](https://github.com/JacobPEvans/ai-workflows/issues/130)) ([3fc7892](https://github.com/JacobPEvans/ai-workflows/commit/3fc7892413412a02a6f7bed5fd81eb48c3cb51da))

## [0.11.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.11.2...v0.11.3) (2026-04-03)


### Bug Fixes

* rename "Copilot coding agent" → "Copilot cloud agent" ([#127](https://github.com/JacobPEvans/ai-workflows/issues/127)) ([03c1cd8](https://github.com/JacobPEvans/ai-workflows/commit/03c1cd84f9edb55c92bbf449371b6e23df58ad73))

## [0.11.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.11.1...v0.11.2) (2026-03-26)


### Bug Fixes

* switch OPENROUTER_BASE_URL from vars to secrets ([#123](https://github.com/JacobPEvans/ai-workflows/issues/123)) ([6c8add4](https://github.com/JacobPEvans/ai-workflows/commit/6c8add4c217d65a2b15a895ccc085c779379e7ae))

## [0.11.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.11.0...v0.11.1) (2026-03-25)


### Bug Fixes

* extract shared date-window utility and centralize ceiling constants ([#119](https://github.com/JacobPEvans/ai-workflows/issues/119)) ([dc7ca0d](https://github.com/JacobPEvans/ai-workflows/commit/dc7ca0d1d021f6880487faf1fe9e9725fa1c5697))

## [0.11.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.10.1...v0.11.0) (2026-03-25)


### Features

* migrate to OpenRouter with AI_MODEL category system ([#116](https://github.com/JacobPEvans/ai-workflows/issues/116)) ([40696f7](https://github.com/JacobPEvans/ai-workflows/commit/40696f7ec5c94080061f75406edbba2219168938))

## [0.10.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.10.0...v0.10.1) (2026-03-19)


### Bug Fixes

* standardize release-please workflow and config ([0f6bf97](https://github.com/JacobPEvans/ai-workflows/commit/0f6bf979f20cf9cd245e1008bed156a5b7b8a25c))

## [0.10.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.9.4...v0.10.0) (2026-03-08)


### Features

* disable automatic triggers on Claude-executing workflows ([912eede](https://github.com/JacobPEvans/ai-workflows/commit/912eedea8cc19f3fdbe73a2d517ba902c364d034))

## [0.9.4](https://github.com/JacobPEvans/ai-workflows/compare/v0.9.3...v0.9.4) (2026-03-07)


### Bug Fixes

* add shared PR ceiling gate and duplicate check prompts ([#107](https://github.com/JacobPEvans/ai-workflows/issues/107)) ([76ee11e](https://github.com/JacobPEvans/ai-workflows/commit/76ee11ea09857a816951f4378d9f36efb4a06bcb))

## [0.9.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.9.2...v0.9.3) (2026-03-07)


### Bug Fixes

* allow claude[bot] to trigger ci-fix on its own PRs ([#105](https://github.com/JacobPEvans/ai-workflows/issues/105)) ([899cbb4](https://github.com/JacobPEvans/ai-workflows/commit/899cbb40be886d7287806dedb970c22c7fd9c8fe))

## [0.9.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.9.1...v0.9.2) (2026-03-06)


### Bug Fixes

* AI workflow safety & reliability ([#90](https://github.com/JacobPEvans/ai-workflows/issues/90) root cause + systemic hardening) ([#94](https://github.com/JacobPEvans/ai-workflows/issues/94)) ([2552dcc](https://github.com/JacobPEvans/ai-workflows/commit/2552dccbb92e41005f89bcdaf7afe652e948baca))

## [0.9.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.9.0...v0.9.1) (2026-03-06)


### Bug Fixes

* never auto-cancel AI workflow runs ([#91](https://github.com/JacobPEvans/ai-workflows/issues/91)) ([ee95b06](https://github.com/JacobPEvans/ai-workflows/commit/ee95b066746621748e2a5845814bf1be9975ae79))

## [0.9.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.8.0...v0.9.0) (2026-03-06)


### Features

* increase prompt scope, raise timeouts, and add ai-workflows dogfooding ([#83](https://github.com/JacobPEvans/ai-workflows/issues/83)) ([7afa3f7](https://github.com/JacobPEvans/ai-workflows/commit/7afa3f7633f9fa45daabe1668638e21cad45cb5f))


### Bug Fixes

* correct dogfood permissions and docs-review threshold ([#84](https://github.com/JacobPEvans/ai-workflows/issues/84)) ([0a2e6b7](https://github.com/JacobPEvans/ai-workflows/commit/0a2e6b74dcab67f8ee9854f8776c4399b42ce394))
* remove blanket auto-merge workflow ([#85](https://github.com/JacobPEvans/ai-workflows/issues/85)) ([aaa0ae7](https://github.com/JacobPEvans/ai-workflows/commit/aaa0ae76841e082e25214047082e55f0471eccf1))

## [0.8.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.7.0...v0.8.0) (2026-03-05)


### Features

* add AI provenance footers and Slack PR notifications ([#75](https://github.com/JacobPEvans/ai-workflows/issues/75)) ([94d3c9c](https://github.com/JacobPEvans/ai-workflows/commit/94d3c9cf55e49cb89f9b8c7170b386c2cc131629))
* add suite grouping reusable workflows ([#72](https://github.com/JacobPEvans/ai-workflows/issues/72)) ([3924519](https://github.com/JacobPEvans/ai-workflows/commit/3924519482a87166e0d4337bf40e5df1c4b8411b))
* soft bot guard — skip instead of fail when bot creates PR ([#73](https://github.com/JacobPEvans/ai-workflows/issues/73)) ([8b26d6a](https://github.com/JacobPEvans/ai-workflows/commit/8b26d6ab5918f6a4c4d6bcb09132b752f0c15dd0))


### Bug Fixes

* add git write permissions, failure comments, and anti-loop ceilings ([#77](https://github.com/JacobPEvans/ai-workflows/issues/77)) ([6ccdb87](https://github.com/JacobPEvans/ai-workflows/commit/6ccdb873664997548b8dbbb14c4e46821969e977))
* add workflow_dispatch to all suite workflows and correct nesting limit comment ([#74](https://github.com/JacobPEvans/ai-workflows/issues/74)) ([5c84ebd](https://github.com/JacobPEvans/ai-workflows/commit/5c84ebd3cdd503b39ce7c123bdf99dc959a73c22))
* add workflow_dispatch trigger to release-please ([#79](https://github.com/JacobPEvans/ai-workflows/issues/79)) ([cf22534](https://github.com/JacobPEvans/ai-workflows/commit/cf225349a1b2aee5c2a483e3c00036e1a370128d))
* rename SLACK_WEBHOOK_URL secret to GH_SLACK_WEBHOOK_URL_GITHUB_AUTOMATION ([#76](https://github.com/JacobPEvans/ai-workflows/issues/76)) ([cc89482](https://github.com/JacobPEvans/ai-workflows/commit/cc8948286e2d6682a4b658a30b76b3823aa5fc05))

## [0.6.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.5.1...v0.6.0) (2026-02-27)


### Features

* auto-enable squash merge on all PRs when opened ([#62](https://github.com/JacobPEvans/ai-workflows/issues/62)) ([f9eff8d](https://github.com/JacobPEvans/ai-workflows/commit/f9eff8d5a0676873270584e2da63f30a24d0ec65))
* **copilot:** Copilot coding agent + post-merge CI fail issue workflow ([#60](https://github.com/JacobPEvans/ai-workflows/issues/60)) ([bfb0f91](https://github.com/JacobPEvans/ai-workflows/commit/bfb0f9147b81d8f0a377d1af037180a4d992117a))

## [0.5.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.5.0...v0.5.1) (2026-02-27)


### Bug Fixes

* **claude-review:** fix self-cancellation + add review limits ([#58](https://github.com/JacobPEvans/ai-workflows/issues/58)) ([1176a7f](https://github.com/JacobPEvans/ai-workflows/commit/1176a7f6a8c1d6681d2bbf6d21b37bfbc819c241))

## [0.5.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.4.0...v0.5.0) (2026-02-26)


### Features

* **signing:** switch to API commit signing, remove draft PR mode ([#55](https://github.com/JacobPEvans/ai-workflows/issues/55)) ([7ec52b9](https://github.com/JacobPEvans/ai-workflows/commit/7ec52b9bb35768f999394235d08049a16f7870f9))

## [0.4.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.3.3...v0.4.0) (2026-02-25)


### Features

* **issue-pipeline:** AI-created issue dispatch + daily resolver limit ([#53](https://github.com/JacobPEvans/ai-workflows/issues/53)) ([611f61b](https://github.com/JacobPEvans/ai-workflows/commit/611f61bf894de457a3679ceadf07efc9609d3117))

## [0.3.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.3.2...v0.3.3) (2026-02-24)


### Bug Fixes

* **post-merge:** add dispatch pattern and bot guard ([#51](https://github.com/JacobPEvans/ai-workflows/issues/51)) ([eabd685](https://github.com/JacobPEvans/ai-workflows/commit/eabd685d570939af670732a1537bb8bae5029891))

## [0.3.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.3.1...v0.3.2) (2026-02-24)


### Bug Fixes

* **e2e:** correct repo name from nix-config to nix ([#50](https://github.com/JacobPEvans/ai-workflows/issues/50)) ([6d8b83e](https://github.com/JacobPEvans/ai-workflows/commit/6d8b83e6d6537ff58c0d732ded76c4d2657eb5f6))
* **e2e:** filter wait_for_run by start time and use unique issue titles ([#47](https://github.com/JacobPEvans/ai-workflows/issues/47)) ([f7f069b](https://github.com/JacobPEvans/ai-workflows/commit/f7f069b8c112fafb6e1eef37b7d26fa4a4d6cb81))
* **e2e:** use technitium_dns README as test issue topic ([#49](https://github.com/JacobPEvans/ai-workflows/issues/49)) ([7e56a8b](https://github.com/JacobPEvans/ai-workflows/commit/7e56a8b27ff24a9b04a76951ab17f87a58c863a6))

## [0.3.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.3.0...v0.3.1) (2026-02-23)


### Bug Fixes

* **triage:** apply size:* and priority:* labels per label policy ([da8fc05](https://github.com/JacobPEvans/ai-workflows/commit/da8fc0523a21e9335c0f3b4933cce93c267edb35))

## [0.3.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.9...v0.3.0) (2026-02-23)


### Features

* migrate all workflows to claude-code-action@v1 with OIDC auth ([32160f9](https://github.com/JacobPEvans/ai-workflows/commit/32160f97fda88ef1465fada6aa2ae70030013ab9))

## [0.2.9](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.8...v0.2.9) (2026-02-21)


### Bug Fixes

* use Claude's SSH signing key and default bot identity ([#40](https://github.com/JacobPEvans/ai-workflows/issues/40)) ([7257494](https://github.com/JacobPEvans/ai-workflows/commit/725749420ae347643e17b20a139590f5df6be4db))

## [0.2.8](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.7...v0.2.8) (2026-02-21)


### Bug Fixes

* switch to SSH commit signing for agent-mode workflows ([#38](https://github.com/JacobPEvans/ai-workflows/issues/38)) ([a6fdea8](https://github.com/JacobPEvans/ai-workflows/commit/a6fdea86cff7d3a2d430acba497148f83aa7850b))

## [0.2.7](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.6...v0.2.7) (2026-02-21)


### Bug Fixes

* enable commit signing and migrate triage to v1 action ([#36](https://github.com/JacobPEvans/ai-workflows/issues/36)) ([ec1df59](https://github.com/JacobPEvans/ai-workflows/commit/ec1df5992c1b5ac032e2fcd77e23d5b1e86c7083))

## [0.2.6](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.5...v0.2.6) (2026-02-20)


### Bug Fixes

* migrate claude-code-action inputs and bump action versions ([#34](https://github.com/JacobPEvans/ai-workflows/issues/34)) ([6bb0823](https://github.com/JacobPEvans/ai-workflows/commit/6bb0823b7ab76bfa12f782f38ac578146e6ef969))

## [0.2.5](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.4...v0.2.5) (2026-02-20)


### Bug Fixes

* change issue-resolver inputs from type:number to type:string ([#32](https://github.com/JacobPEvans/ai-workflows/issues/32)) ([ec031ab](https://github.com/JacobPEvans/ai-workflows/commit/ec031aba31f54f89c522bc8b29734a00f3f57cc3))

## [0.2.4](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.3...v0.2.4) (2026-02-20)


### Bug Fixes

* remove inputs context from concurrency group in issue-resolver ([#30](https://github.com/JacobPEvans/ai-workflows/issues/30)) ([f954ad6](https://github.com/JacobPEvans/ai-workflows/commit/f954ad666ae69c79ce58f376392cee3b97a90924))

## [0.2.3](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.2...v0.2.3) (2026-02-20)


### Bug Fixes

* replace permissions: {} with explicit permissions on all reusable workflows ([#28](https://github.com/JacobPEvans/ai-workflows/issues/28)) ([0849d64](https://github.com/JacobPEvans/ai-workflows/commit/0849d649e4c878873ba975d11f2190a8de912abf))

## [0.2.2](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.1...v0.2.2) (2026-02-20)


### Bug Fixes

* remove sender.type bot check from reusable workflow jobs ([#26](https://github.com/JacobPEvans/ai-workflows/issues/26)) ([603e293](https://github.com/JacobPEvans/ai-workflows/commit/603e2934e4b06284ca8904b13026ffc907ed3bb7))

## [0.2.1](https://github.com/JacobPEvans/ai-workflows/compare/v0.2.0...v0.2.1) (2026-02-20)


### Bug Fixes

* replace permissions: {} with explicit permissions on issue workflows ([#24](https://github.com/JacobPEvans/ai-workflows/issues/24)) ([65f63a0](https://github.com/JacobPEvans/ai-workflows/commit/65f63a0e702950e6b1edbc165eb14cd7a2138b26))

## [0.2.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.1.0...v0.2.0) (2026-02-20)


### Features

* add issue-resolver reusable workflow ([#20](https://github.com/JacobPEvans/ai-workflows/issues/20)) ([d05bc90](https://github.com/JacobPEvans/ai-workflows/commit/d05bc90117c4ceea617a13f68e58dc8e4f274f39))
* add manual dispatch and spam prevention to issue-resolver ([#21](https://github.com/JacobPEvans/ai-workflows/issues/21)) ([1785b16](https://github.com/JacobPEvans/ai-workflows/commit/1785b1629325c130d64d4b869530fd34bb54f279))


### Bug Fixes

* add packages key to release-please config for manifest strategy ([#22](https://github.com/JacobPEvans/ai-workflows/issues/22)) ([0620a9e](https://github.com/JacobPEvans/ai-workflows/commit/0620a9e2e54e86c3a34b9b92667be3a59c9b6fa1))
* rename release-please config file and enhance config ([#18](https://github.com/JacobPEvans/ai-workflows/issues/18)) ([7d8af0c](https://github.com/JacobPEvans/ai-workflows/commit/7d8af0cfd15bb1c5f2ac4b024b8337b9fa563ace))

## [0.1.0](https://github.com/JacobPEvans/ai-workflows/compare/v0.0.1...v0.1.0) (2026-02-18)


### Features

* add Next Steps daily workflow and momentum analysis ([#9](https://github.com/JacobPEvans/ai-workflows/issues/9)) ([564a984](https://github.com/JacobPEvans/ai-workflows/commit/564a984a538dffbf1dc05a9c2beca5b9e2e5adf0))
* add Phase 2 workflows — final PR review, post-merge tests, post-merge docs ([#11](https://github.com/JacobPEvans/ai-workflows/issues/11)) ([bfe0d30](https://github.com/JacobPEvans/ai-workflows/commit/bfe0d30151d3f5ac220c5f53dba0715b59fc6df7))
* add Phase 3 workflows — best practices recommender, issue hygiene ([#12](https://github.com/JacobPEvans/ai-workflows/issues/12)) ([292b457](https://github.com/JacobPEvans/ai-workflows/commit/292b45793eb7d4b7b336e2c16df72f7b5c7971c9))
* convert to reusable workflows for v0.1.0 ([#13](https://github.com/JacobPEvans/ai-workflows/issues/13)) ([6de2ce8](https://github.com/JacobPEvans/ai-workflows/commit/6de2ce8e9a90add7f9d8eeee5165f88af75f8d39))
* release pipeline, HIGH security fixes, MCP tool trim, version bump ([#15](https://github.com/JacobPEvans/ai-workflows/issues/15)) ([da8a0ab](https://github.com/JacobPEvans/ai-workflows/commit/da8a0ab9dc6351d70abd3386552d12434faa40ea))


### Bug Fixes

* skip all workflows when triggered by a bot actor ([#14](https://github.com/JacobPEvans/ai-workflows/issues/14)) ([be4fe8d](https://github.com/JacobPEvans/ai-workflows/commit/be4fe8dc4039d4c4b625524b89c59974fb14021d))

## [0.0.1] - 2026-02-14

### Added

- 6 gh-aw workflows: issue-sweeper, issue-triage, code-simplifier, label-sync, project-router, repo-orchestrator
- 3 custom agents: issue-analyst, dry-enforcer, label-expert
- 4 shared importable components: github-read tools, label-policy config, dry-principles prompt, issue-analysis prompt
- README with workflow catalog and import instructions
- CONTRIBUTING, SECURITY, and LICENSE files
- Documentation: getting started guide and patterns reference
