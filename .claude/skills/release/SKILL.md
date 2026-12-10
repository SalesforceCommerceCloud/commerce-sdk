---
name: release
description: Cut a release of commerce-sdk for a target ECOM version. Walks the releaser through updating specs from the ECOM source, reviewing the generated diff, choosing the version, building, testing, regenerating the CHANGELOG and docs, and opening the release PR. Use when preparing a new SDK release.
---

# Release commerce-sdk

A guide for the person cutting a release. It does not automate anything: it tells you what to run, what to check, and when to stop. Each step ends with a check. If the check fails, stop and use the [common failures](#common-failures) table before going on.

Background on how specs are fetched and verified is in [ECOM_SPEC_CONTRACT.md](../../../ECOM_SPEC_CONTRACT.md).

## 1. Prerequisites

- **Tooling.** npm, the Node version in `.nvmrc`, a JDK on your PATH (the OpenAPI generator runs on the JVM), and `oasdiff` on your PATH (`npm run updateApis` runs `npm run diffApis`, which needs it).
- **Network.** The ECOM source is reachable only from an authorized network. Confirm you can reach it before you start.
- **Local `.env`.** Copy `.env.example` to `.env` (gitignored, never commit it). Set:
  - `ECOM_REPO_URL`: required.
  - `ECOM_BUNDLES_ROOT`: required.
  - `ECOM_OAS_REF`: leave empty unless the SDK maintainers tell you to set it. When set, it overrides the ref the script would derive from the target version. A leftover value changes where a release's specs come from (the script only warns), so clear it as soon as you no longer need it.

  Ask the SDK maintainers' team for the values. They are not in this repo, and you should not write them into any file that is committed, a PR description, or a commit message.
- **Target.** Know which ECOM version this release targets (for example `27.1`) and which SDK version it will be, if you already know it.

Check: `npm ci --legacy-peer-deps` finishes, and `.env` has both required variables.

## 2. Update the specs

First read the comment lines at the top of `api-versions.txt`. If one records a hand-supplied bundle that a full refresh would replace, find out whether the target ECOM bundle for that API has caught up. If it has not, stop and ask the SDK maintainers. Do not run the full refresh below; they will tell you which APIs to update individually instead. A full refresh over a hand-supplied bundle silently drops a deliberate correction that earlier releases shipped.

```
npm run updateApis -- --ecom-version <XX.Y>
```

npm passes flags to the script only after `--`.

This fetches every API listed in `api-versions.txt`, verifies each bundle against its manifest, rewrites `apis/`, updates the `# APIs for ECOM vXX.Y` header in `api-versions.txt`, and then runs `npm run diffApis`. If any fetch or check fails, `apis/` is left as it was.

If the maintainers told you to set `ECOM_OAS_REF`, the flag cannot be used: the script refuses `--ecom-version` while `ECOM_OAS_REF` is set. Instead, edit the `# APIs for ECOM vXX.Y` header in `api-versions.txt` by hand to the target version, then run `npm run updateApis` with no flags.

Read the log:

- `Resolved <ref> to ECOM commit <sha>` must name the ref you intend. If `ECOM_OAS_REF` is set, the script prints a warning before fetching. Make sure that is deliberate.
- `Staged <n> API(s)`: `<n>` must equal the number of keys in `api-versions.txt`.
- Write down the ref and the commit SHA. They go in the release PR so the release is reproducible.

If the release adds an API, or a new major version of one, add its `<assetId>-vN=<type>/<family>/<api>/vN` line to `api-versions.txt` first, then re-run. The location is the API's directory under the ECOM bundles directory. Ask the maintainers if you do not know it.

Check: the run ended with `ECOM API update completed successfully`, and the resolved ref is the one you meant.

## 3. Review the diff for breaking changes

`updateApis` finishes successfully even when the specs differ from the previous release. Read `temp/diffApis.txt` yourself, and read the `apis/` diff in git. The report file only exists when differences were found; if it is missing, the log said `diffApis found no differences`.

- Removed or renamed endpoints, removed or newly required parameters, and changed response shapes are breaking. Note each one for the CHANGELOG and for choosing the version in step 4.
- If a spec change looks wrong rather than intended, stop and raise it with the SDK maintainers. Do not edit files in `apis/` by hand: the next update replaces them.

Check: you can describe in one sentence per API what changed.

## 4. Choose the version

This SDK versions to track the Commerce APIs it wraps; recent releases have each been a minor bump for one ECOM release. Pick the bump like this:

- **Patch:** spec or SDK fixes with no new surface.
- **Minor:** new endpoints, new APIs, new optional parameters, and breaking changes that come only from an API change.
- **Major:** reserved for changes to how the SDK itself is structured or used.

When an API change breaks callers but the release is still minor, say so prominently in the CHANGELOG (mark each item `**BREAKING**`, as earlier releases did) and recommend pinning to an exact version. If you are unsure, ask the maintainers before bumping.

Set `version` in `package.json` to the new version now (`npm --no-git-tag-version version <patch|minor|major>` does it without creating a tag). Generation writes it into the SDK's version metadata, so bumping after the build means you test a different version than the one that ships.

Check: the new version in `package.json` matches the version you will use for the branch name and the CHANGELOG heading in the next steps.

## 5. Generate and build

```
npm run build
```

This runs `clean`, `renderTemplates` and `compile`. `renderTemplates` regenerates `renderedTemplates/` from `apis/`, and `compile` builds it into `dist/`. The generator prints `Form parameters with additionalProperties are not supported` errors; that exact message is expected. Any other error is not: a zero exit code from `npm run build` is the pass signal.

Open the generated code under `renderedTemplates/` for the APIs that changed. New endpoints and new parameters should be present where the diff said they would be.

If the build fails with a type error in generated code (for example a type name that is used but never declared), stop. That usually means the SDK's generator templates do not yet handle a construct in the new spec, not that the spec is wrong. Raise it with the SDK maintainers instead of patching generated output.

Check: `npm run build` finishes with no errors.

## 6. Test

```
npm test
```

This runs lint and depcheck (`pretest`), then the unit tests and the workflow tests.

Check: `npm test` passes. A failure in an area you did not touch still blocks the release. Find out why before going on.

## 7. Regenerate the CHANGELOG table and docs

1. Make the first `##` section of `CHANGELOG.md` the release section. If the top section is `## Unreleased`, rename its heading to `## vX.Y.Z` and keep the notes under it. Otherwise add a new `## vX.Y.Z` section above the previous release. Leave a blank line after the heading. The version table script writes into the first `##` section it finds, whatever its name, so an `## Unreleased` heading left in place receives the table instead.
2. Run `npm run doc`. It inserts (or rebuilds) the `### API Versions` table directly under the heading from the folders in `apis/`, then regenerates the typedoc output in `docs/`.
3. Add `_ECOM vXX.Y_` on its own line directly under the heading, above the table, with blank lines around it. Do this after `doc`: the script inserts the table right after the heading, so a line added earlier ends up below it.
4. Add the rest of the release notes under the table: what changed, and any breaking changes from step 4.
5. Run `npm run doc:resources`. `npm run doc` ends by copying `CHANGELOG.md` into `docs/`, which happened before you added the ECOM line and the notes, so copy it again.

The release workflow reads this section for the GitHub release notes.

Check: the top `## vX.Y.Z` section has the API Versions table and your notes, no `## Unreleased` heading is left above it, `git diff CHANGELOG.md` shows the table directly under the new heading (not under an older section), `git status` shows regenerated files under `docs/`, and `docs/CHANGELOG.md` is identical to `CHANGELOG.md` (`diff CHANGELOG.md docs/CHANGELOG.md` prints nothing).

## 8. Open the release PR

1. Create the branch `release/vX.Y.Z` from the up-to-date default branch. The release workflows only run for branches whose name starts with `release/v`, and they then require the exact version to match (below). If you ran the earlier steps on the default branch, `git switch -c release/vX.Y.Z` carries your uncommitted changes onto the new branch. Never commit them to the default branch.
2. Commit the changes (`api-versions.txt`, `apis/`, `package.json`, `package-lock.json`, `CHANGELOG.md`, `docs/`). All commits must be signed.
3. Open a PR into the default branch titled `Release vX.Y.Z for ECOM vXX.Y`. In the description, include the ECOM ref and commit SHA from step 2, and a summary of any breaking changes.

Before you push, check that these three agree on `X.Y.Z`: the branch name, `version` in `package.json`, and the top `## vX.Y.Z` heading in `CHANGELOG.md`. The release workflow checks this only after the PR merges, and pushing to a merged branch does not re-run it, so a mismatch cannot be fixed in place (see the [common failures](#common-failures) table). Check again just before you merge.

After the PR merges, the workflows create the tag and the GitHub release from the CHANGELOG section, then publish to npm. Watch the workflow runs to confirm both finish.

## Common failures

| Symptom | Likely cause | What to do |
|---|---|---|
| `updateApis` fails immediately about `ECOM_REPO_URL` or `ECOM_BUNDLES_ROOT` | `.env` missing or the variable is empty | Re-copy `.env.example` to `.env` and fill both values. Ask the maintainers' team for them. |
| `Could not resolve host` during fetch | Not on an authorized network | Connect to the network that can reach the ECOM source and retry. CI cannot run this step. |
| `couldn't find remote ref` | The resolved ref does not exist yet, or `ECOM_OAS_REF` is mistyped | Check the ref in the log line. Ask the maintainers which ref to use. `apis/` is unchanged. |
| The run fails before touching `apis/`, saying the manifest or bundle is missing | The ref exists but does not carry bundles for an API | Ask the maintainers which ref carries the bundles. Do not work around it. |
| Bundle SHA-256 mismatch | ECOM's bundles were not regenerated after a spec source change | Stop. The ECOM side has to regenerate and commit the bundles. |
| The log warns that `ECOM_OAS_REF` is set | A leftover or deliberate override | Confirm it is deliberate. If not, clear it and re-run so the release comes from the intended ref. |
| `npm run updateApis` fails at the diff step | `oasdiff` is missing or not on your PATH. `apis/` is already updated at this point; only the diff report is missing. | Install `oasdiff` and make sure it is on your PATH, then run `npm run diffApis` on its own. Do not re-run `updateApis`: it replaces the saved previous specs (`temp/oldApis`) with the already-updated ones, so the retry reports no differences and the comparison with the previous release is lost. |
| `--ecom-version cannot be used while ECOM_OAS_REF is set` | `ECOM_OAS_REF` is set in `.env` | Clear it and use the flag, or keep it and set the header by hand as described in step 2. |
| `npm run build` fails with a type error in generated code | A generator template does not handle a construct in the new spec | Stop and raise it with the maintainers. Do not hand-edit generated files. |
| `npm run doc` puts the API Versions table under `## Unreleased`, or under the previous release | The first `##` section was not the new `## vX.Y.Z` section when `doc` ran | Remove the misplaced table, make `## vX.Y.Z` the first `##` section (rename `## Unreleased`), then re-run `npm run doc`. |
| Release workflow fails with a version mismatch after the PR merged | Branch name, `package.json` and CHANGELOG heading disagree. The check runs on the merged PR's `closed` event and uses the merge commit, so no tag or release was created | Pushing to the merged branch does not re-run the workflow, and re-running the failed jobs uses the same merge commit. Open a corrective release PR from a new `release/vX.Y.Z` branch with all three versions agreeing (the next patch version, since the merged version's content is already on the default branch), and ask the maintainers before doing so. |
| Release PR merged but the npm publish failed | A transient problem, or an npm trusted publisher that is missing, expired (2 days without a successful publish) or no longer matches the repository (see Contributing.md, "Publishing to npm"), in the `Publish to NPM` workflow after the tag and GitHub release were already created | Re-run the `Publish to NPM` workflow manually (`workflow_dispatch`) with the existing tag, for example `v6.8.0`. Do not cut a new version. This applies only when the tag exists; if it does not, see the version mismatch row. |
