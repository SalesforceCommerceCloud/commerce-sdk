/*
 * Copyright (c) 2026, salesforce.com, inc.
 * All rights reserved.
 * SPDX-License-Identifier: BSD-3-Clause
 * For full license text, see the LICENSE file in the repo root or https://opensource.org/licenses/BSD-3-Clause
 */
import os from "os";
import path from "path";
import fs from "fs-extra";
import { expect } from "chai";
import { generateFromOas } from "@commerce-apps/raml-toolkit";

// Runs the real openapi-generator (needs a JDK) because the bug lives in the Mustache
// templates, which only the generator evaluates.
describe("generated code for a model with an inline-enum property and a schema-level oneOf", () => {
  const fixtureSpec = path.join(__dirname, "fixtures/enum-model-property.yaml");
  const templateDir = path.join(__dirname, "../../templatesOas");
  let outputDir: string;

  const readGenerated = (relativePath: string): string =>
    fs.readFileSync(path.join(outputDir, relativePath), "utf8");

  // A duplicate `export type` fails the TypeScript build, so exactly one is required.
  const countDeclarations = (source: string): number =>
    (source.match(/export type ChangeTypeEnum =/g) || []).length;

  before(function generate() {
    this.timeout(120000);
    outputDir = fs.mkdtempSync(path.join(os.tmpdir(), "enum-model-property-"));
    generateFromOas.generateFromOas({
      inputSpec: fixtureSpec,
      outputDir,
      templateDir,
      flags: "--reserved-words-mappings delete=delete",
    });
  });

  after(() => {
    fs.removeSync(outputDir);
  });

  it("declares the enum type the property refers to", () => {
    const model = readGenerated("models/Change.ts");

    expect(model).to.include("type: ChangeTypeEnum;");
    expect(countDeclarations(model)).to.equal(1);
  });

  it("re-exports the enum type from the public types namespace", () => {
    expect(countDeclarations(readGenerated("index.ts"))).to.equal(1);
  });
});
