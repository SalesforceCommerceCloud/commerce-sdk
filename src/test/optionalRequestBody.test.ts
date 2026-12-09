/*
 * Copyright (c) 2026, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: BSD-3-Clause
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/BSD-3-Clause
 */
import nock from "nock";
import { expect } from "chai";
import { Orders } from "../../renderedTemplates";

const SHORT_CODE = "SHORT_CODE";
const ORGANIZATION_ID = "ORGANIZATION_ID";

// emitOmsStatusEvent declares its request body as optional. Ts-node type-checks this file, so
// the calls below fail to compile if the generated overloads require `body`.
describe("Operations with an optional request body", () => {
  afterEach(() => nock.cleanAll());

  const client = new Orders({
    parameters: {
      shortCode: SHORT_CODE,
      organizationId: ORGANIZATION_ID,
      siteId: "SITE_ID",
    },
  });

  it("can be called without a body", async () => {
    nock(`https://${SHORT_CODE}.api.commercecloud.salesforce.com`)
      .post(
        `/checkout/orders/v1/organizations/${ORGANIZATION_ID}/orders/order-1/oms-status-events`
      )
      .query(true)
      .reply(200, {});

    await client.emitOmsStatusEvent({ parameters: { orderNo: "order-1" } });

    expect(nock.isDone()).to.equal(true);
  });

  it("can be called without a body and with a raw response", async () => {
    nock(`https://${SHORT_CODE}.api.commercecloud.salesforce.com`)
      .post(
        `/checkout/orders/v1/organizations/${ORGANIZATION_ID}/orders/order-1/oms-status-events`
      )
      .query(true)
      .reply(200, {});

    const response = await client.emitOmsStatusEvent(
      { parameters: { orderNo: "order-1" } },
      true
    );

    expect(response.status).to.equal(200);
  });
});
