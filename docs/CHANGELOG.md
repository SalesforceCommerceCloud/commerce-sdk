# CHANGELOG

## v6.8.0

_ECOM v27.1_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.39 |
| slas-admin | 1.23.0 |
| shopper-login | 1.50.2 |
| campaigns | 1.2.0 |
| catalogs | 1.1.0 |
| cors-preferences | 1.1.1 |
| coupons | 1.1.0 |
| customers | 1.2.0 |
| gift-certificates | 1.1.0 |
| orders | 1.7.2 |
| preferences | 1.2.3 |
| products | 1.4.0 |
| promotions | 1.3.0 |
| shopper-availability | 1.4.3 |
| shopper-baskets | 1.12.3 |
| shopper-baskets | 2.14.0 |
| shopper-configurations | 1.4.3 |
| shopper-consents | 1.2.3 |
| shopper-context | 1.1.5 |
| shopper-customers | 1.14.0 |
| shopper-delivery-estimates | 1.2.3 |
| shopper-experience | 1.8.1 |
| shopper-gift-certificates | 1.3.3 |
| shopper-orders | 1.25.0 |
| shopper-products | 1.16.0 |
| shopper-promotions | 1.4.3 |
| shopper-search | 1.15.3 |
| shopper-seo | 1.5.1 |
| shopper-stores | 1.4.3 |
| source-code-groups | 1.0.42 |
| cdn-api-process-apis | 1.6.0 |


### Breaking Changes

This release moves to the API specifications shipped with ECOM 27.1. It follows the repository convention that changes driven by the API specification ship as a minor version, but it removes and renames SDK methods. Pin `commerce-sdk` to an exact version if you cannot take these changes yet.

- **BREAKING**: The Zones (`CDNZones`) WAF v1 methods are removed because the Zones 1.6.0 specification no longer defines them: `getWafGroups`, `updateWafGroup`, `getWafRules`, `getWafRule`, `updateWafRule`, `getOwaspWafPackage`, `patchOwaspWafPackage` and `migrateZoneToWafV2`. The types that only they used are removed too: `WafGroup`, `WafRule`, `WAFRulePackage`, the `WafPackagePatchRequest` type, their envelope types and their enum types. WAF v2 is the replacement: use `getWafManagedRulesets`, `getWafManagedRulesInRuleset`, `updateWafManagedRuleInRuleset` and `updateWafManagedRuleset`, whose parameters and request bodies are unchanged. Salesforce announced the WAF v1 sunset in [Migrate Your Zones to eCDN with WAFv2](https://help.salesforce.com/s/articleView?id=commerce.b2c_rn_ecdn_upgraded_with_wafv2.htm&type=5), which required all zones to move to WAF v2 by June 15, 2025. The WAF v2 ruleset operations are described in [Configure Managed Rulesets](https://developer.salesforce.com/docs/commerce/commerce-api/guide/cdn-zones-wafv2.html).
- **BREAKING**: The Orders method `createOmsStatusEvent` is renamed `emitOmsStatusEvent`. It calls the same endpoint (`POST /organizations/{organizationId}/orders/{orderNo}/oms-status-events`) with the same parameters. The request body is now optional, and `OmsStatusEventRequest` is a union of `OmsSignalRequest` (an empty object), `OmsFulfillmentEventRequest` and `OmsAdjustmentEventRequest` instead of one object with `fulfillmentEvent` and `adjustment` properties.
- **BREAKING**: Two Shopper Login request bodies gain required fields. `getPasswordLessAccessToken` now requires `channel_id` and `login_id` in addition to `grant_type`, `hint` and `pwdless_login_token`, and `resetPassword` now requires `user_id` in addition to `channel_id`, `client_id` and `pwd_action_token`. Calls that omit them no longer type-check.
- **BREAKING**: The Zones `securityLevel` setting accepts only `essentially_off` and `under_attack`. The values `off`, `low`, `medium` and `high` are removed from `SecuritySettingSecurityLevelEnum`, so code that passes or switches on them no longer type-checks.
- **BREAKING**: The optional `sfdc_dw_dnt` header parameter is removed from the Shopper Products, Shopper Orders and Shopper Baskets v2 specifications, so the 45 exported `*SfdcDwDntEnum` types are removed. Code that imports one of these types must stop importing it. The SDK has no `dnt` client option, so request behavior is otherwise unchanged.

### Features

- Update all APIs to the versions shipped with ECOM 27.1 (see the table above).
- The specifications also add optional parameters, optional fields and documented response codes that are not listed here. See the generated reference in `docs/` for the full surface.
- New methods:
  - Customers: `createCustomerGroup`, `getCustomerGroup`, `updateCustomerGroup`, `deleteCustomerGroup`, `getCustomerGroupMembers` and `searchCustomerGroupMembers`.
  - Gift Certificates: `emailGiftCertificate`.
  - Shopper Experience: `getSlot` and `applyPreviewContext`.
  - Shopper Orders: `attemptOrderTransition`.
  - Shopper SEO: `getPageMetaTags`.
  - SLAS Admin: `revokeChannelTokens`.
  - Zones: `rotateTurnstileWidgetSecret`, `createLeakedCredentialDetector`, `getLeakedCredentialDetectors`, `deleteLeakedCredentialDetector` and `getLogpushAvailableFields`.

### Bug Fixes

- Fix the generated model type for a schema that has an inline enum property and also a schema-level `oneOf` of `required` constraints (for example Shopper Orders `OmsChange`). It referenced an enum type that was never declared, which failed the TypeScript build. The enum type is now declared and exported.
- Generated method signatures now mark `body` as optional whenever the specification does not set `requestBody.required: true`, so a call such as `emitOmsStatusEvent({ parameters: { orderNo } })` type-checks. This applies to every such operation across the APIs (for example `createOrder` and `promotionsSearch`), not only `emitOmsStatusEvent`. The signature was previously always required, although the runtime client accepted a missing body. A call that omits a body the server needs now compiles and fails at runtime instead of at build time.

### Tooling

- `npm run updateApis` now fetches SCAPI specs from ECOM instead of Anypoint Exchange. It also accepts `--api <key> --ref <ref>` to update only the named APIs from any ECOM ref. See `ECOM_SPEC_CONTRACT.md`.
- The `apis/` folders no longer contain an `exchange.json`. API names are derived from the spec file name, so the generated SDK is unchanged.
- Removed the Anypoint CLI tooling (`anypoint-cli-v4`, `anypoint-cli-exchange-plugin`, `adm-zip`) and the `ANYPOINT_*` environment variables.
- CI now tests Node 24 and 26, and the publish workflow and `.nvmrc` use Node 24. The minimum `@commerce-apps/core` is raised to `^2.0.1`, which requires `jsonwebtoken ^9.0.3` (`jws` 4.0.1, `jwa` 2.0.1), so the SDK loads on Node 26, where the old `jwa` crashed on the removed `SlowBuffer`.

## v6.7.0

_ECOM v26.10_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.39 |
| slas-admin | 1.19.1 |
| shopper-login | 1.50.0 |
| campaigns | 1.1.1 |
| catalogs | 1.0.47 |
| cors-preferences | 1.1.1 |
| coupons | 1.0.44 |
| customers | 1.1.4 |
| gift-certificates | 1.0.43 |
| orders | 1.6.4 |
| preferences | 1.2.3 |
| products | 1.2.0 |
| promotions | 1.2.0 |
| shopper-availability | 1.4.2 |
| shopper-baskets | 1.12.2 |
| shopper-baskets | 2.13.4 |
| shopper-configurations | 1.4.2 |
| shopper-consents | 1.2.2 |
| shopper-context | 1.1.4 |
| shopper-customers | 1.10.1 |
| shopper-delivery-estimates | 1.2.2 |
| shopper-experience | 1.7.2 |
| shopper-gift-certificates | 1.3.2 |
| shopper-orders | 1.22.4 |
| shopper-products | 1.13.0 |
| shopper-promotions | 1.4.2 |
| shopper-search | 1.15.2 |
| shopper-seo | 1.3.1 |
| shopper-stores | 1.4.2 |
| source-code-groups | 1.0.42 |
| cdn-api-process-apis | 1.3.0 |

## v6.6.0

_ECOM v26.9_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.18.0 |
| shopper-login | 1.50.0 |
| campaigns | 1.1.0 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.5.3 |
| preferences | 1.2.2 |
| products | 1.2.0 |
| promotions | 1.0.36 |
| shopper-availability | 1.4.0 |
| shopper-baskets | 1.12.0 |
| shopper-baskets | 2.12.0 |
| shopper-configurations | 1.4.0 |
| shopper-consents | 1.2.0 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.9.0 |
| shopper-experience | 1.7.0 |
| shopper-gift-certificates | 1.3.0 |
| shopper-orders | 1.20.1 |
| shopper-products | 1.12.0 |
| shopper-promotions | 1.4.0 |
| shopper-search | 1.14.0 |
| shopper-seo | 1.3.0 |
| shopper-stores | 1.4.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.3.0 |

## v6.5.0

_ECOM v26.8_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.18.0 |
| shopper-login | 1.50.0 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.5.2 |
| preferences | 1.2.2 |
| products | 1.2.0 |
| promotions | 1.0.36 |
| shopper-availability | 1.3.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.11.1 |
| shopper-configurations | 1.3.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.6.0 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.17.1 |
| shopper-products | 1.11.1 |
| shopper-promotions | 1.3.0 |
| shopper-search | 1.10.0 |
| shopper-seo | 1.2.0 |
| shopper-stores | 1.3.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.3.0 |

### Bug Fixes

- Fixed a class-name collision that blocked the CDN Zones spec from generating when operations were split across multiple tags.
- Fixed auto-publish to npm on release-PR merge. Both `release-on-merge.yml` and `publish.yml` now fire off the same `pull_request: closed` event, avoiding GitHub's chain-block on `GITHUB_TOKEN`-authored release events.

## v6.4.0

_ECOM v26.7_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.18.0 |
| shopper-login | 1.50.0 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.4.16 |
| preferences | 1.2.2 |
| products | 1.2.0 |
| promotions | 1.0.36 |
| shopper-availability | 1.2.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.9.0 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.5.2 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.15.0 |
| shopper-products | 1.10.1 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.10.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.2.0 |

## v6.3.0

_ECOM v26.6_

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.18.0 |
| shopper-login | 1.48.0 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.4.16 |
| preferences | 1.2.2 |
| products | 1.2.0 |
| promotions | 1.0.36 |
| shopper-availability | 1.1.0 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.8.0 |
| shopper-experience | 1.4.1 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-products | 1.5.1 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.9.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.2.0 |

### Enhancements

- Add Shopper Availability API (`shopperAvailability`).

## v6.2.0

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.17.0 |
| shopper-login | 1.46.0 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.4.16 |
| preferences | 1.2.1 |
| products | 1.1.5 |
| promotions | 1.0.36 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.7.0 |
| shopper-experience | 1.3.0 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-products | 1.3.0 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.8.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.2.0 |

## v6.1.0

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| slas-admin | 1.17.0 |
| shopper-login | 1.46.0 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cors-preferences | 1.1.0 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.4.16 |
| preferences | 1.1.6 |
| products | 1.1.5 |
| promotions | 1.0.36 |
| shopper-baskets | 1.11.0 |
| shopper-baskets | 2.5.1 |
| shopper-configurations | 1.2.0 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.6.1 |
| shopper-experience | 1.2.1 |
| shopper-gift-certificates | 1.2.0 |
| shopper-orders | 1.12.1 |
| shopper-products | 1.3.0 |
| shopper-promotions | 1.2.0 |
| shopper-search | 1.8.0 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.2.0 |
| source-code-groups | 1.0.40 |
| cdn-api-process-apis | 1.2.0 |

## v6.0.0

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.38 |
| campaigns | 1.0.40 |
| catalogs | 1.0.46 |
| cdn-api-process-apis | 1.0.41 |
| cors-preferences | 1.0.9 |
| coupons | 1.0.43 |
| customers | 1.1.3 |
| gift-certificates | 1.0.42 |
| orders | 1.4.15 |
| preferences | 1.1.6 |
| products | 1.1.5 |
| promotions | 1.0.36 |
| shopper-baskets | 1.9.4 |
| shopper-baskets | 2.3.3 |
| shopper-configurations | 1.0.2 |
| shopper-consents | 1.1.4 |
| shopper-context | 1.1.3 |
| shopper-customers | 1.3.2 |
| shopper-experience | 1.1.2 |
| shopper-gift-certificates | 1.0.29 |
| shopper-login | 1.42.2 |
| shopper-orders | 1.10.2 |
| shopper-products | 1.1.3 |
| shopper-promotions | 1.0.39 |
| shopper-search | 1.5.4 |
| shopper-seo | 1.0.17 |
| shopper-stores | 1.0.19 |
| slas-admin | 1.14.1 |
| source-code-groups | 1.0.40 |

## v5.1.0

### API Versions

New API:
- Shopper Configuration

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.36 |
| campaigns | 1.0.38 |
| catalogs | 1.0.43 |
| cdn-api-process-apis | 1.0.40 |
| cors-preferences | 1.0.7 |
| coupons | 1.0.40 |
| customers | 1.0.33 |
| gift-certificates | 1.0.40 |
| orders | 1.4.11 |
| preferences | 1.1.4 |
| products | 1.0.41 |
| promotions | 1.0.34 |
| shopper-baskets | 1.9.1 |
| shopper-baskets | 2.1.1 |
| shopper-configurations | 1.0.0 |
| shopper-consents | 1.1.2 |
| shopper-context | 1.1.2 |
| shopper-customers | 1.1.2 |
| shopper-experience | 1.0.9 |
| shopper-gift-certificates | 1.0.27 |
| shopper-login | 1.40.0 |
| shopper-orders | 1.5.1 |
| shopper-products | 1.0.39 |
| shopper-promotions | 1.0.37 |
| shopper-search | 1.5.1 |
| shopper-seo | 1.0.14 |
| shopper-stores | 1.0.18 |
| slas-admin | 1.12.31 |
| source-code-groups | 1.0.38 |

### Bug Fixes
- Fix incorrect encoding of multi-segment endpoint paths in `callCustomEndpoint` [#435](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/435)

## v5.0.0

### API Versions

| API Name | API Version |
|----------|-------------|
| assignments | 1.0.35 |
| campaigns | 1.0.37 |
| catalogs | 1.0.42 |
| cdn-api-process-apis | 1.0.39 |
| cors-preferences | 1.0.5 |
| coupons | 1.0.39 |
| customers | 1.0.32 |
| gift-certificates | 1.0.39 |
| orders | 1.4.10 |
| preferences | 1.1.3 |
| products | 1.0.40 |
| promotions | 1.0.33 |
| shopper-baskets | 1.9.0 |
| shopper-baskets | 2.1.0 |
| shopper-consents | 1.1.0 |
| shopper-context | 1.1.1 |
| shopper-customers | 1.1.1 |
| shopper-experience | 1.0.7 |
| shopper-gift-certificates | 1.0.26 |
| shopper-login | 1.39.41 |
| shopper-orders | 1.5.0 |
| shopper-products | 1.0.37 |
| shopper-promotions | 1.0.36 |
| shopper-search | 1.3.0 |
| shopper-seo | 1.0.13 |
| shopper-stores | 1.0.17 |
| slas-admin | 1.12.30 |
| source-code-groups | 1.0.37 |

### Enchancements
- Enum types have been added for certain operations and types
- Certain operations have had types updated for query parameters
- SLAS helpers have been refactored to accept a single `options` object argument, where the properties are the old arguments
  - `loginGuestUserPrivate` now passes `usid` under `options.parameters`
- Path parameter special characters are encoded by default
- API family layer and API namespace has been removed. To import API classes, please refer to the [README](https://github.com/SalesforceCommerceCloud/commerce-sdk?tab=readme-ov-file#sample-code)
- Docs Site has been upgraded to reflect new directory structure [#426](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/426)


## v4.2.0

### Enchancements
- Allow custom params for 'loginGuestUser' and custom body for 'loginRegisteredUserB2C' function [#415](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/415)
- Add helper to encode special SCAPI characters [#416](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/416)

## v4.1.0

### Enchancements
- Support Node 22 [#412](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/412)

### API Changes

*Shopper Products*

* The `expand` query parameter now includes a new argument, `page_meta_tags`

*Shopper Search*

* The `expand` query parameter now includes a new argument, `page_meta_tags`

*Shopper Context*

* `X-Geolocation` header was added to `Shopper Context`

*CDN Zones API*

* Endpoints added
  | **Endpoint Name** | **Description**                   |
  | ------------- |-----------------------------------|
  | getCodeUploadCertificates | Returns all the mTLS certificates for the account |
  | createCodeUploadCertificate | Set up two-factor mTLS certificates for the account and associate the staging zone code upload hostname |
  | getCodeUploadCertificate | Returns the mTLS certificate for the given account's mTLS certificate ID |
  | deleteCodeUploadCertificate | Successfully deleted the mTLS certificate from the account |


## v4.0.0

### :warning: Planned API Changes :warning: 

#### Shopper Context

Starting July 31st 2024, all endpoints in the Shopper context API will require the `siteId` parameter for new customers. This field is marked as optional for backward compatibility and will be changed to mandatory tentatively by January 2025. You can read more about the planned change [here](https://developer.salesforce.com/docs/commerce/commerce-api/references/shopper-context?meta=Summary) in the notes section.

#### Shopper Login (SLAS)

SLAS will soon require new tenants to pass `channel_id` as an argument for retrieving guest access tokens. You can read more about the planned change [here](https://developer.salesforce.com/docs/commerce/commerce-api/guide/slas.html#guest-tokens).

Please be aware that existing tenants are on a temporary allow list and will see no immediate disruption to service.  We do ask that all users seek to adhere to the `channel_id` requirement before the end of August to enhance your security posture before the holiday peak season.

In practice, we recommend that customers using the SLAS helper functions upgrade to `v4.0.0` of the `commerce-sdk`.

### Enchancements

- Update SLAS helper function `loginGuestUserPrivate` to require `channel_id` and `loginGuestUser` to pass in `channel_id` to SLAS through `clientConfig.parameters.siteId` [#406](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/406)

### API Changes

*CDN Zones API*

* Endpoints added
  | **Endpoint Name** | **Description**                   |
  | ------------- |-----------------------------------|
  | getOwaspWafPackage | Get a OWASP ModSecurity Core Rule Set. |
  | patchOwaspWafPackage | Patch a OWASP ModSecurity Core Rule Set. |
  | getWafManagedRulesInRuleset | Retrieves all rules in the specified WAFv2 managed ruleset. |
  | updateWafManagedRuleInRuleset | Updates a WAF managed rule in the specified WAFv2 managed ruleset. |
  | migrateZoneToWafV2 | Migrates a zone to WAFv2. Only applicable for existing zones using WAFv1. |
  | upsertOriginHeaderModification | Upsert origin header modification. |
  | getOriginHeaderModification | Get origin header modification associated with a zone. |
  | deleteOriginHeaderModification | Delete the origin header modification associated with a zone. |

* **BREAKING**: Removed deprecated endpoints
  * getFirewallRules
  * createFirewallRule
  * getFirewallRule
  * updateFirewallRule
  * deleteFirewallRule

  NOTE: As of February 6th, 2024, firewall rules are deprecated and customers can use [eCDN custom rules](https://developer.salesforce.com/docs/commerce/commerce-api/guide/cdn-zones-custom-rules.html) moving forward.

## v3.1.0

### API Changes
*Shopper Baskets*

  | **Endpoint Name** | **Description**                   |
  | ------------- |-----------------------------------|
  | updateItemsInBasket | Updates multiple items in a basket. |

## v3.0.0

#### API Changes

*Shopper Customers*

- Removal of deprecated endpoints:
  - `invalidateCustomerAuth`
  - `authorizeCustomer`
  - `authorizeTrustedSystem`

*Shopper Orders*

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | guestOrderLookup | Lookup a guest order |

*Customers*

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | searchCustomerGroup | Search for customer groups in a given Site Id |

*Coupons*

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | redeemCoupon | Redeems a coupon code for an existing coupon within the selected site. The coupon code must be redeemable. |

#### Enchancements

- Add helper function `customApiHelper.callCustomEndpoint` to call [Custom APIs](https://developer.salesforce.com/docs/commerce/commerce-api/guide/custom-apis.html) - [#402](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/402)

#### Other Changes

- Removal of deprecated helper function `getShopperToken`

## v2.15.0

#### API Changes

- Update APIs for [Shopper Search](https://developer.salesforce.com/docs/commerce/commerce-api/references/about-commerce-api/about.html#282024)

* New Endpoints

  | **Endpoint Name** | **Description**                   |
  | ------------- |-----------------------------------|
  | getWafManagedRulesets | Retrieves WAFv2 managed rulesets. |
  | updateWafManagedRuleset | Updates WAFv2 managed ruleset.    |  

## v2.14.0

* Shopper SEO API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getUrlMapping | Gets URL mapping information for a URL that a shopper clicked or typed in. The mapping information is based on URL rules and redirects set up in Business Manager. For more information about prerequisites and sample usage, see [URL Resolution](/docs/commerce/commerce-api/guide/url-resolution.html). You can customize the behavior of this endpoint by using hooks. See the hooks for getUrlMapping in the [Hook List](https://developer.salesforce.com/docs/commerce/commerce-api/guide/hook_list.html).|


## v2.13.0

#### Enchancements

* Add support for custom query parameters [#396](https://github.com/SalesforceCommerceCloud/commerce-sdk/pull/396)

## v2.12.0

#### New APIs

* *Shopper Experience* has been added to the SDK.

## v2.11.2

#### Bug fixes

- Mark `expand` query parameter for `getProduct` endpoint as optional instead of required

### v2.11.1

#### Bug fixes

- Fix `expand` query parameter for `shopper-products`
- Remove `retrieveCredQualityUserInfo` endpoint from `shopper-login` as this functionality was removed from SLAS

### v2.11.0

#### API Changes

*CDN Zones API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getSecuritySettings | Retrieve security settings for a zone |
  | updateSecuritySettings | Update security settings for a zone |
  | deleteCertificate | This action deletes a custom hostname and the certificate associated with it. Note that a valid certificate is necessary for a site to remain operational. DELETING AN IN-USE CERTIFICATE MAY RESULT IN DOWNTIME |
  | createMrtRules | Create MRT rules |
  | updateMrtRuleset | Update the MRT hostname or add MRT rules to the ruleset |
  | getMrtRules | Get MRT rules associated with a zone |
  | deleteMrtRuleset | Delete the MRT ruleset specified for that particular zone |
  | deleteMrtRule | elete an MRT rule in the specified ruleset |
  | updateMrtRule | Update the expression and enable or disable an MRT rule |
  | createLogpushOwnership | Create Logpush ownership token file |
  | createLogpushJob | Create Logpush job |
  | listLogpushJob | List Logpush job |
  | getLogpushJob | Get Logpush job details |
  | updateLogpushJob | Update Logpush job |
  | deleteLogpushJob | Delete Logpush job by job ID |
  | createCustomRule | Creates a custom rule |
  | getCustomRules | Retrieves existing custom rules |
  | updateOrderOfCustomRules | Updates the order of all existing custom rules |
  | getCustomRule | Retrieves a specific custom rule |
  | updateCustomRule | Updates a specific custom rule |
  | deleteCustomRule | Deletes a specific custom rule |
  | createRateLimitingRule | Creates a rate limiting rule |
  | getRateLimitingRules | Retrieves existing rate limiting rules |
  | getRateLimitingRule | Retrieves a specific rate limiting rule |
  | updateRateLimitingRule | Updates a specific rate limiting rule |
  | deleteRateLimitingRule | Deletes a specific rate limiting rule |

*Shopper Baskets API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | updateAsAgentBasket | Marks a basket as an agent basket |
  | addPriceAdjustmentToBasket | Adds a custom manual price adjustment to the basket |
  | removePriceAdjustmentFromBasket | Removes a custom manual price adjustment from the basket |
  | updatePriceAdjustmentInBasket | Updates a custom manual price adjustment on the basket. Only the following path values are considered for the update (`discount`, `itemText`, `reasonCode`, `custom properties`); all other attributes are ignored. The discount `type` of a price adjustment cannot be updated and therefore, the value of the existing type must be passed. For an adjustment of type `percentage`, the `percentage` attribute is mandatory. For adjustments of type `amount` and `fixed_price`, the `amount` attribute is mandatory.|
  | updateAsStorefrontBasket | Marks a basket as a storefront basket |

*SLAS Admin API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | retrievePwdlessTemplate | Retrieve/get a password action template |
  | registerPwdlessTemplate | Create or update a password action template |
  | deletePwdlessTemplate | Delete a password action template |

* Removed Endpoints
  - `retrieveCredQuailtyStats` and `retrieveCredQuailtyUserStats` endpoints have been removed as that functionality has been eliminated from SLAS and no customers were using these operations. 

#### Documentation

* Admin API examples have been updated in the [generated documentation site](https://salesforcecommercecloud.github.io/commerce-sdk/)

### v2.10.1

#### **Bug Fixes**

* Fixes `nanoid` dependency issue

### v2.10.0

#### API Changes

*CDN Zones API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | validateCustomHostname | Restart the validation checks for a given custom hostname for a particular zone |

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getSessionBridgeAccessToken | Get a shopper JWT access token for a registered customer using session bridge |
  | getTrustedAgentAuthorizationToken | Obtains a new agent on behalf authorization token for a registered customer |
  | getTrustedAgentAccessToken | Get a shopper JWT access token for a registered customer using a trusted agent (Merchant) |

### v2.9.0

#### API Changes

*CDN Zones API*

* Removal of non operational endpoint `workerUpdate`
* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | createStorefrontZone | Create a new storefront zone |
  | cachePurge | Request to purge the cache for the host given in the request body |
  | toggleOcapiCachingPageRule | Request to enable or disable OCAPI Caching page rule |
  | addCertificateForZone | Add Certificates For Zone |


*Orders API*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | createOrders | Create an order in the Commerce Cloud platform by passing the order as json payload in the body of the POST request |

*Shopper Login (SLAS) Admin*

* Removal of non-operational endpoints `retrieveTenants` and `deleteTenant`

#### **Bug Fixes**

* Fixes SLAS endpoints `getPasswordResetToken` and `resetPassword`

### v2.8.0

#### Enchancements

* SLAS helper functions have been added
* `fetchOptions` are able to be passed to modify the fetch call behavior

#### API Changes

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | getPasswordResetToken | Request a reset password token |
  | resetPassword | Creates a new password |

#### Documentation

* Code examples have been added for the SLAS helpers and registering a shopper
* `README` has been updated to reflect support for Node 16 LTS
### v2.7.1

#### Documentation

Sample data has been updated to use inclusive language. 

### v2.7.0

#### New APIs

* *Shopper Context* has been added to the SDK.

#### API Changes

*Shopper Login*

* New Endpoints

  | **Endpoint Name** | **Description** |
  | ------------- |-------------|
  | authorizePasswordlessCustomer | Logs a customer in using Core with their customer profiles loaded in ECOM. Allows the user to authenticate when their identity provider (Core) is down. |
  | getPasswordLessAccessToken | Evaluate the `pwdless_token` and issue the shopper token (JWT). |

### v2.6.1

#### Bug Fixes

* The `Content-Type` header is now set for all requests with payloads, enabling the *Shopper Login* endpoints to work as expected.

### v2.6.0

#### API Changes

*CDN Zones*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| workerUpdate | Updates the worker for the zone to the specified version |

*Shopper Baskets*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| transferBasket | Transfer the previous shopper's basket to the current shopper by updating the basket's owner. No other values change. You must obtain the shopper authorization token via SLAS, and it must contain both the previous and current shopper IDs. |
| mergeBasket | Merge data from the previous shopper's basket into the current shopper's active basket and delete the previous shopper's basket. This endpoint doesn't merge Personally Identifiable Information (PII). You must obtain the shopper authorization token via SLAS, and it must contain both the previous and current shopper IDs. After the merge, all basket amounts are recalculated and totaled, including lookups for prices, taxes, shipping, and promotions. |
| updatePaymentInstrumentInBasket | Success, the response body contains the basket with the updated payment instrument. |

*Shopper Login*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| retrieveCredQualityUserInfo | Retrieve credential quality statistics for a user. |
| getTrustedSystemAccessToken | Get a shopper JWT/access token for registered customers whose credentials are stored using a third party system.</br></br>Mandatory fields for <b>Trusted On Behalf Of</b> to get an access token are grant_type, hint, login_id, login_origin, and channel_id.</br></br>Valid grant type for <b>Trusted On Behalf Of</b> is <i>client_credentials.</i></br></br>For<b>Trusted System External On Behalf Of</b> a basic auth authorization header of SLAS client id and SLAS client secret should be used in place of the bearer Token.</br></br>For <b>Trusted System Internal On Behalf Of </b>the authorization header bearer token should be a C2C JWT.</br> |

*SLAS Admin*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| retrieveCredQuailtyStats | Retrieve credential quality statistics for a user. |
| retrieveCredQuailtyUserStats | Retrieve credential quality statistics for a tenant. |

### v2.5.2

* Added support for boolean query parameters.

### v2.5.1

#### API Changes

* The *Discovery* API has added a new optional parameter `FacetRequest` to the `QueryInput` type
* The `getTrustedSystemAccessToken` endpoint has been removed from the *Shopper Login* API. It was introduced prematurely in v2.4.0 and will be reintroduced in a future release.

### v2.5.0

#### API Changes

* The endpoints `getOrder` and `getOrders` have been added to the *Orders* API.

#### Enhancements

* The SDK now sends a custom user agent with requests, `commerce-sdk@<version>;`.
If you specify your own user agent in the client config, it will be replaced.
If you specify your own user agent when making a request, it will be merged with
the SDK user agent.

### v2.4.0

#### Moved APIs

* The *Shopper Search* API is now in the *Discovery* API family. To maintain
backwards compatibility, the API is also available under the old *Search* family.
Future changes to the *Shopper Search* API will only be applied to the version in
the *Discovery* family.

#### New APIs

* *Shopper Discovery Search* has been added to the SDK.

#### API Changes

*Shopper Login*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| getTrustedSystemAccessToken | Get a shopper JWT/access token, along with a refresh token for registered customers whose credentials are stored using a third party system. |

### v2.3.0

#### **New API**

*SLAS (Shopper Login & API Authentication Service) Administration* is now supported in the SDK

#### **API Changes**

*Shopper Customers*

* New operations
  * registerExternalProfile
  * getExternalProfile

### v2.2.0

#### **New API**

*Shopper Login Authentication Service* is now supported in the SDK

#### **API Changes**

*CDN Zones API*

* New operations
  * getCertificates
  * updateCertificates  

*Shopper Login* *BETA*

* New operation
  * logoutCustomer

* Operation changed
  * authenticateCustomer changed from GET to POST
  
*Catalogs*

* New operations
  * runCategoryRules
  * getCategorizationStatus
  * createUpdateRule
  * deleteRule
  * getCategoryRuleConditions
  * deleteCategoryRuleConditions

*Products*

* New operation
  * getCategorizationAttributeDefinitions

### v2.1.1

#### **API Changes**

*CDN Zones API*

* Scopes added

*Shopper Login*

* Updates made

* Security and documentation updates made.

### v2.1.0

#### **API Changes**

*CDN Zones API*

* Endpoints Added
  * /organizations/{organizationId}/zones/{zoneId}/speed-settings
*Shopper Baskets*
* Endpoints Added
  * /organizations/{organizationId}/baskets/{basketId}/price-books

#### Documentation

* Updated Readme with Security Information.
* Added examples to retrieve shopper auth token

### v2.0.1

#### Enhancements

* Minor documentation updates

### v2.0.0

#### GA

* SDK GA Release
* All APIs are now GA except Shopper Login which is still in Beta

#### **Bug Fixes**

* Fixes an issue resolving nested data types

### v1.7.0-beta.0

#### Breaking

* Customer API now includes Shopper Login
* Types have been migrated into their corresponding class, making them easier to import.

### v1.6.0-beta.0

#### **API Changes**

None

#### **Bug Fixes**

Authentication was not being persisted by clients.

### v1.5.0-beta.0

#### **API Changes**

*Shopper Stores API*

* Shopper Stores API has been removed

*Customer API*

* Type Name Removed
  * CustomerGroupMember
  * CustomerGroup type removed from Customer API
  * Customer API
  * CustomerGroupMemberSearchResult
  * CustomerGroupMembers
  * CustomerGroupSearchResult
  * Rule

* Display Name Changed
  * CreateAddressForCustomerInCustomerList renamed to createAddressForCustomerInCustomerList

* Endpoints Removed
  * /organizations/{organizationId}/sites/{siteId}/customer-groups
  * /organizations/{organizationId}/{customerGroupId}
  * /organizations/{organizationId}/member-search
  * /organizations/{organizationId}/members
  * /organizations/{organizationId}/sites/{siteId}/customer-group-search

*Shopper Baskets API*

* Display Name Changed
  * addTaxForBasketItem renamed to addTaxesForBasketItem

*Shopper Login SLAS*

* Shopper Login & API Access Service - SLAS renamed to Shopper Login

### **Bug Fixes**

* Authorization header is not removed for conditional get requests
* Debug logging now prints working curl commands

### **Breaking**

* Types have been moved to a types object and 'T' postfix has been removed to avoid collisions between method and type names

## CHANGELOG

### v1.4.5-beta.0

### **API Changes**

#### Shopper APIs

*Shopper Baskets API*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| addTaxForBasket | Enables external taxation for the specified basket |
| addTaxForBasketItem | Add tax items in external tax mode |
| getTaxesFromBasket | Retrieves taxes for specified basket |

*Shopper Orders API*

* New endpoints

| **Endpoint Name** | **Description** |
| ------------- |-------------|
| getTaxesFromOrder | Retrieves external taxes for the specified order |

### **Bug Fixes**

* Fixed default cache issue when the HTTP response is large

### v1.4.4-beta.0

### **API Changes**

* Einstein APIs have been removed from the SDK.

### **Core Functionality**

* Exposed logger configuration to user

```javascript
import { sdkLogger } from "@commerce-sdk"

# To set log level
sdkLogger.setLevel(sdkLogger.levels.INFO);
```

* User-agent now defaults to `commerce-sdk@${VERSION}`
* Retry settings has been exposed.  README.md has more details.
Example:

```javascript
    productClient = new Product({
      retrySettings: {
        // This means 3 total calls are made
        retries: 2,
        // Max wait between retries
        maxTimeout: 200,
        // Min wait between retries
        minTimeout: 100
      }
    }
```

* Exchange connector has been removed from the commerce-sdk repository
* Method prototype documentation has been improved

### v1.4.1-beta.0

### **API Changes**

#### Product APIs

*Customer API*

* **BREAKING**: Removed endpoint method changes

  **Removed**:
  * getCustomerList

*Product API*

* **BREAKING**: Endpoint method name changes

    **Changed**:

    | **Existing Method Name** | **New Method Name** |
    | ------------- |-------------|
    | deleteVariationGroupForMaster | unassignVariationGroupFromMasterProduct |
    | updateVariationGroupInMasterProduct | updateVariationGroupForMasterProduct |
    | assignVariationGroupForMasterProduct | assignVariationGroupToMasterProduct |
    | deleteVariationForMaster | unassignVariationFromMasterProduct |
    | updateVariationsInMasterProduct | updateVariationForMasterProduct |
    | createVariationForMasterProduct | assignVariationForMasterProduct |

*Shopper Customer API*

* **BREAKING**: Removed endpoint method changes

    **Removed**:
  * getCustomerAddresses
  * getCustomerPaymentInstruments
  * getCustomerProductListItems

    **Changed**:

    | **Existing Method Name** | **New Method Name** |
    | ------------- |-------------|
    | postResetPasswordToken | getResetPasswordToken |

### **Core Functionality**

#### Enhancements

* SDK does not set TTL for cached assets based on the HTTP headers
* Added logging capability
* Exchange Connector is deprecated on commerce-sdk in favor of the raml-toolkit
* Examples of client instantiations have been added to APICLIENTS.md

### v1.4.0-beta.0

### **Core Functionality**

#### Enhancements

* Added support for Redis cache
Example:

```
import { CacheManagerRedis } from "@commerce-apps/core"

const cacheManager = new CacheManagerRedis({ connection: "redis://localhost:6379" });
const config = {
    cacheManager: cacheManager,
    parameters: {
...
    }
}
```

### **API Changes**

#### Product APIs

*Product API*

* **BREAKING**: Endpoint method name changes

| **Existing Method Name** | **New Method Name** |
| ------------- |-------------|
| deleteVariationGroupForMaster | unassignVariationGroupFromMasterProduct |
| updateVariationGroupInMasterProduct | updateVariationGroupForMasterProduct |
| assignVariationGroupForMasterProduct | assignVariationGroupToMasterProduct |
| deleteVariationForMaster | unassignVariationFromMasterProduct |
| updateVariationsInMasterProduct | updateVariationForMasterProduct |
| createVariationForMasterProduct | assignVariationForMasterProduct |

### v1.3.1-alpha.0

### **Core Functionality**

#### Enhancements

* Request body of the endpoints now have data types
    Example:

    ```
    updateOrder(
            options: {
              parameters?: {
                organizationId?: string
                orderNo: string
                siteId?: string
              },
              headers?: { [key: string]: string },
              body: OrderUpdateRequestT
            }
          ): Promise<void>;
    ```

_____________________________________________

### v1.3.0-alpha.9

### **Core Functionality**

#### Authentication helper changes

* ShopperToken now contains customer info from auth response
  * Potentially breaking if you are currently instantiating a ShopperToken yourself

#### Enhancements

* SDK now returns the cached asset on HTTP 304 response
* SDK now closes the network connection by default
  * It can be kept open by passing a Connection header set to keep-alive
* Parameters in API methods now have specific data types

    Example:

    ```
    productSearch(
        options?: {
            parameters?: {
            organizationId?: string
            siteId?: string
            q?: string
            refine?: Array<string>
            sort?: string
            currency?: string
            locale?: string
            offset?: number
            limit?: number
            },
            headers?: { [key: string]: string }
        }
    ): Promise<ProductSearchResultT>;
    ```

#### Documentation

* VERSION.md has been renamed to APICLIENTS.md
  * APICLIENTS.md now links to developer.commercecloud.com

### **API Changes**

#### CDN APIs

*CDN Zones/CDN API*

* **BREAKING**: API client `CdnApi` has been renamed to `CdnZones`

* **BREAKING**: Endpoint method name changes

| **Existing Method Name** | **New Method Name** |
| ------------- |-------------|
| getZoneInfo | getZonesInfo |
| updateWafGroupById | updateWafGroup |
| updateWafRuleById | updateWafRule |
| updateFirewallRuleById | updateFirewallRule |

_____________________________________________

### v1.3.0-alpha.8

### **Core Functionality**

#### Authentication helper changes

* **BREAKING**: helpers.getAuthToken method is replaced by helpers.getShopperToken
* helpers.getShopperToken supports Client Configuration. Refer to [Sample Code](./README.md#Sample Code)

#### API Clients

* **BREAKING**: API client MUST be instantiated using API name, e.g. `new Product.ShopperProduct(clientConfig)`

#### Endpoint Methods

* **BREAKING**: Raw response option has been moved out of the options
* Each endpoint now has overloaded method to return raw response

#### Additional Properties

* Unrestricted type definitions now accepts additonal properties
* Refer to this [article](https://help.mulesoft.com/s/article/How-to-restrict-additional-properties-in-a-RAML) to learn about additional properties

### **API Changes**

#### Shopper Baskets

*Checkout/ShopperBaskets*

* **BREAKING**: Endpoint method name changes

| **Existing Method Name** | **New Method Name** |
| ------------- |-------------|
| postBaskets | createBasket |
| deleteBasketsById | deleteBasket |
| getBasketsById | getBasket |
| patchBasketsById | updateBasket |
| putBasketsByIdBillingAddress | updateBillingAddressForBasket |
| postBasketsByIdCoupons | addCouponToBasket |
| deleteBasketsByIdCouponsById | removeCouponFromBasket |
| putBasketsByIdCustomer | updateCustomerForBasket |
| postBasketsByIdGiftCertificateItems | addGiftCertificateItemToBasket |
| deleteBasketsByIdGiftCertificateItemsById | removeGiftCertificateItemFromBasket |
| postBasketsByIdItems | addItemToBasket |
| deleteBasketsByIdItemsById | removeItemFromBasket |
| patchBasketsByIdItemsById | updateItemInBasket |
| postBasketsByIdPaymentInstruments | addPaymentInstrumentToBasket |
| deleteBasketsByIdPaymentInstrumentsById | removePaymentInstrumentFromBasket |
| getBasketsByIdPaymentMethods | getPaymentMethodsForBasket |
| postBasketsByIdShipments | createShipmentForBasket |
| deleteBasketsByIdShipmentsById | removeShipmentFromBasket |
| patchBasketsByIdShipmentsById | updateShipmentForBasket |
| putBasketsByIdShipmentsByIdShippingAddress | updateShippingAddressForShipment |
| putBasketsByIdShipmentsByIdShippingMethod | updateShippingMethodForShipment |
| getBasketsByIdShipmentsByIdShippingMethods | getShippingMethodsForShipment |

#### Shopper Orders

*Checkout/ShopperOrders*

* **BREAKING**: Endpoint method name changes

| **Existing Method Name** | **New Method Name** |
| ------------- |-------------|
| postOrders | createOrder |
| getOrdersById | getOrder |
| postOrdersByIdPaymentInstruments | createPaymentInstrumentForOrder |
| deleteOrdersByIdPaymentInstrumentsById | removePaymentInstrumentFromOrder |
| patchOrdersByIdPaymentInstrumentsById | updatePaymentInstrumentForOrder |
| getOrdersByIdPaymentMethods | getPaymentMethodsForOrder |

#### Einstein Recommendations

*AI/EinsteinQuickStartGuide*

* Recommender type has a new recommenderType attribute
* RecommendationsResponse type has a new recoUUID attribute
* ZoneResponse type has a new recoUUID attribute
* Added new Recommendation type

#### Coupons

*Pricing/Coupons*

* getCoupon now has an optional query parameter of "expand" which accepts an array of related attributes

_____________________________________________

### v1.3.0-alpha.7

#### Shopper Search

*Search/ShopperSearch*

* **BREAKING** refine_n query parameters have been removed from productSearch
* productSearch now has a query parameter of "refine" which accepts an array of refinements

#### Shopper Stores

*Seller/ShopperStores*

* Now uses updated standards so 'limit' is no longer a required parameter for paginated endpoints
* Max limit for paginated endpoints increased from 50 to 200

_____________________________________________

### v1.3.0-alpha.6

Initial public release
