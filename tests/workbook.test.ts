import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { unzipSync, strFromU8 } from "fflate";
import { buildSupportWorkbook } from "../src/lib/workbook";
import { items } from "../src/lib/catalog";

describe("DeskGodwit Excel procurement workbook", () => {
  it("builds a valid 5-sheet sample workbook with AI & ticket formulas", () => {
    const bytes = buildSupportWorkbook({ sampleOnly: true, agents: 6, tickets: 1200, aiResolutions: 300 });
    const files = unzipSync(bytes);
    for (const s of [1, 2, 3, 4, 5]) assert.ok(files[`xl/worksheets/sheet${s}.xml`]);
    const tcoXml = strFromU8(files["xl/worksheets/sheet2.xml"]);
    assert.match(tcoXml, /Inputs!\$B\$2/);
    assert.match(tcoXml, /Inputs!\$B\$4/);
    const scoreXml = strFromU8(files["xl/worksheets/sheet4.xml"]);
    assert.match(scoreXml, /SUMPRODUCT/);
  });

  it("includes every listed helpdesk in the full Pro workbook", () => {
    const files = unzipSync(buildSupportWorkbook({ sampleOnly: false }));
    const allXml = strFromU8(files["xl/worksheets/sheet3.xml"]);
    for (const item of items) assert.ok(allXml.includes(item.websiteUrl), `missing ${item.slug}`);
  });
});
