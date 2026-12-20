import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createApi, type Env } from "../src/worker/api";

function makeEnv(): Env {
  return {
    DB: {
      prepare: () => ({
        bind: () => ({ all: async () => ({ results: [] }), first: async () => null, run: async () => ({ success: true }) }),
        all: async () => ({ results: [] }), first: async () => null, run: async () => ({ success: true }),
      }),
    } as unknown as D1Database,
    SITE_STAGE: "local",
  };
}

describe("DeskGodwit API access, CSRF, and sign-out", () => {
  const app = createApi();

  it("returns health metadata", async () => {
    const res = await app.request("https://deskgodwit.windseed.app/api/health", {}, makeEnv());
    assert.equal(res.status, 200);
    const d = (await res.json()) as { ok: boolean; productId: string; count: number; priced: number };
    assert.equal(d.productId, "desk-godwit-dir");
    assert.ok(d.count >= 120);
    assert.ok(d.priced >= 28);
  });

  it("gates guest checkout, export, presets, and submissions with 401", async () => {
    const env = makeEnv();
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/account/checkout", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://deskgodwit.windseed.app" }, body: JSON.stringify({ planSlug: "pro" }) }, env)).status, 401);
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/export/workbook", {}, env)).status, 401);
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/presets", {}, env)).status, 401);
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/submissions", {}, env)).status, 401);
  });

  it("serves public sample Excel download and accepts empty POST sign-out", async () => {
    const env = makeEnv();
    const s = await app.request("https://deskgodwit.windseed.app/api/export/sample?agents=6&tickets=1200&ai=300", {}, env);
    assert.equal(s.status, 200);
    assert.match(s.headers.get("content-type") ?? "", /spreadsheetml\.sheet/);
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/account/logout", { method: "POST", headers: { Origin: "https://deskgodwit.windseed.app" } }, env)).status, 200);
    assert.equal((await app.request("https://deskgodwit.windseed.app/api/account/logout", { method: "POST", headers: { Origin: "https://evil.example" } }, env)).status, 403);
  });
});
