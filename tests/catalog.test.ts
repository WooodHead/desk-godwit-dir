import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { items, pricedItems, estimateSupportCost, findProducts, toggleProduct, getMedia } from "../src/lib/catalog";
import { comparisonPairs, budgetScenarios, guideMetas, publicPaths } from "../src/data/collections";

describe("DeskGodwit catalog & support cost engine", () => {
  it("contains >=120 live tools with local previews and >=28 verified pricing models", () => {
    assert.ok(items.length >= 120);
    assert.ok(pricedItems.length >= 28);
    for (const item of items) {
      assert.ok(item.websiteUrl.startsWith("https://"));
      assert.ok(getMedia(item.slug).preview);
    }
  });

  it("captures Gorgias ticket-volume cliff jumps (unlimited agents)", () => {
    const gorgias = items.find((x) => x.slug === "gorgias")!;
    assert.equal(estimateSupportCost(gorgias, 2, 300, 0).totalAnnualUsd, 90 * 12);
    assert.equal(estimateSupportCost(gorgias, 20, 300, 0).totalAnnualUsd, 90 * 12);
    assert.equal(estimateSupportCost(gorgias, 8, 301, 0).totalAnnualUsd, 550 * 12);
    assert.equal(estimateSupportCost(gorgias, 8, 2001, 0).totalAnnualUsd, 1430 * 12);
    assert.equal(estimateSupportCost(gorgias, 8, 8000, 0).totalAnnualUsd, null);
  });

  it("adds Intercom Fin, Help Scout Envoy, and Freshdesk Copilot AI fees cleanly", () => {
    const intercom = items.find((x) => x.slug === "intercom")!;
    const est = estimateSupportCost(intercom, 5, 1000, 500, "annual");
    assert.equal(est.baseAnnualUsd, 5 * 29 * 12);
    assert.equal(est.aiAnnualUsd, Math.round(500 * 0.99 * 12));
    assert.equal(est.totalAnnualUsd, est.baseAnnualUsd! + est.aiAnnualUsd);

    const hs = items.find((x) => x.slug === "helpscout")!;
    const hsEst = estimateSupportCost(hs, 6, 800, 400, "annual");
    assert.equal(hsEst.baseAnnualUsd, 6 * 25 * 12);
    assert.equal(hsEst.aiAnnualUsd, 3600);

    const fd = items.find((x) => x.slug === "freshdesk")!;
    assert.equal(estimateSupportCost(fd, 10, 500, 0, "annual").aiAnnualUsd, 0);
    assert.equal(estimateSupportCost(fd, 10, 500, 100, "annual").aiAnnualUsd, 10 * 29 * 12);
  });

  it("calculates Crisp flat workspace tiers and open-source zero license", () => {
    const crisp = items.find((x) => x.slug === "crisp")!;
    assert.equal(estimateSupportCost(crisp, 2, 500, 0).totalAnnualUsd, 0);
    assert.equal(estimateSupportCost(crisp, 4, 500, 0).totalAnnualUsd, 45 * 12);
    assert.equal(estimateSupportCost(crisp, 5, 500, 0).totalAnnualUsd, 95 * 12);
    assert.equal(estimateSupportCost(crisp, 11, 500, 0).totalAnnualUsd, 295 * 12);

    const fs = items.find((x) => x.slug === "freescout")!;
    assert.equal(estimateSupportCost(fs, 20, 5000, 0).totalAnnualUsd, 0);
  });

  it("filters and manages shortlist cap of 3", () => {
    assert.ok(findProducts("gorgias", "").length >= 1);
    assert.equal(findProducts("", "", true).length, pricedItems.length);
    assert.ok(findProducts("", "", false, true).length >= 10);
    let s: string[] = [];
    for (const slug of ["intercom", "gorgias", "crisp", "helpscout"]) s = toggleProduct(s, slug);
    assert.equal(s.length, 3);
    assert.ok(comparisonPairs.length >= 25);
    assert.equal(budgetScenarios.length, 24);
    assert.equal(guideMetas.length, 4);
    assert.ok(publicPaths.includes("/guides"));
  });
});
