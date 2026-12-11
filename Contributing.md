## Contributing

To contribute to commerce-sdk, follow the guidelines below. This helps us address your pull request in a more timely manner.

## Issues

First, check the [open issues](https://github.com/SalesforceCommerceCloud/commerce-sdk/issues) and [Commerce Cloud Developer Center](https://developer.salesforce.com/developer-centers/commerce-cloud) for any open issues related to the issue that you are experiencing. If not already raised please file a new issue [here](https://github.com/SalesforceCommerceCloud/commerce-sdk/issues/new) with all the necessary details. If you require an urgent resolution to your issue please ask your AM/CSM to file a support ticket with Salesforce Commerce.


## Submit a Pull Request

  1. Create a new issue. It allows us to easily communicate with you about the issue.
  2. Create a fork of this repository.
  3. Create a branch off the master branch.
  4. Add your changes to the fork.
  5. Create a pull request against the master branch.
  6. Grant _dx-runtime_ team access to your fork so we can run automated tests on your pull request prior to merging it.

## Best Practices

* To reduce merge conflicts, squash and rebase your branch before submitting your pull request.
* If applicable, reference the issue number in the comments of your pull request.
* In your pull request, include:
  * A brief description of the problem and your solution
  * Steps to reproduce
  * Screen shots
  * Error logs
* Make sure that your code builds and passes the unit tests.
* Monitor your pull requests. Please respond in a timely manner to any comments, questions for changes requested. We may close abandoned pull requests.

## Updating SCAPI specs

`npm run updateApis` refreshes the specs in `apis/` from the internal ECOM monorepo. `api-versions.txt` lists every API the SDK ships and where ECOM publishes it. Refreshing them requires access to the Salesforce network, so it is done by SDK maintainers:

1. Copy `.env.example` to `.env` and fill in `ECOM_REPO_URL` and `ECOM_BUNDLES_ROOT` (ask the SDK maintainers for the values).
2. Run `npm run updateApis` to refresh every API for the ECOM release in the `api-versions.txt` header, or `npm run updateApis -- --api <key> --ref <ecom-ref>` to refresh only some APIs from an ECOM branch.
3. Review `temp/diffApis.txt`, then run `npm run build` and `npm run test:unit`.

See [ECOM_SPEC_CONTRACT.md](./ECOM_SPEC_CONTRACT.md) for both modes, the checks each run makes, and the release steps.

## Publishing to npm

The release workflow (`publish.yml`) authenticates with npm Trusted Publishing (OIDC). No npm token is stored in the repository, so there is nothing to rotate.

A package maintainer registers the workflow once in the npm settings for `commerce-sdk`, as a GitHub Actions trusted publisher, using these case-sensitive values:

| Setting | Value |
| --- | --- |
| Organization | `SalesforceCommerceCloud` |
| Repository | `commerce-sdk` |
| Workflow filename | `publish.yml` |
| Environment | Leave unset; the job uses no GitHub environment |
| Allowed actions | Check **Allow `npm publish`**; leave `npm dist-tag` unchecked |

* npm creates each publisher with staged publishing only, and the workflow runs `npm publish` directly. Without **Allow `npm publish`**, publishing fails once the token is gone.
* A newly registered publisher expires unless it completes a successful publish within **2 days**. Register it shortly before a release is due. If it expires, delete it and register it again.
* Publishing needs npm 11.5.1 or newer and a GitHub-hosted runner. The workflow checks the npm version before it publishes.
* `repository.url` in `package.json` must match the GitHub repository exactly.
* npm validates the workflow filename, so renaming `publish.yml` breaks publishing until its trusted publisher entry is recreated.

If a publish fails with an authentication error, check the trusted publisher entry and its expiry first. To recover a release after fixing it, re-run `Publish to NPM` with `workflow_dispatch` and the existing tag.

The workflow does not read `NPM_TOKEN`. Keep the secret only so a rollback can restore publishing. Once the workflow has published once through OIDC, delete it and revoke the npm token.

**Rollback:** to return to token authentication, revert the change that introduced Trusted Publishing and make sure an `NPM_TOKEN` secret with publish access is configured. If the secret was already deleted, create a new npm token with publish access and store it as `NPM_TOKEN` first. If the package's publishing access was set to disallow tokens, switch it back to allow a granular access token with bypass 2FA in the package's npm settings, or token publishing stays blocked. The workflow no longer reads that secret.

## What to expect

After you submit your pull request, we'll look it over and consider it for merging.

As long as your submission has met the above guidelines, we should merge it in a timely manner.

## Contributor License Agreement (CLA)

All external contributors must sign our Contributor License Agreement (CLA).  
