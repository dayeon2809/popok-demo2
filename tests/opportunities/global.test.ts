import assert from "node:assert/strict";
import test from "node:test";
import { deadlineInKorea, globalBenefits, safeGlobalLink, scopeFrom } from "../../lib/opportunities/global.ts";

test("global scope and deadlines retain KST day and time", () => {
  assert.equal(scopeFrom("international"),"international");
  assert.equal(scopeFrom("invalid"),"all");
  assert.equal(deadlineInKorea("2026-12-20T23:59:00-05:00"),"2026-12-21 13:59 KST");
  assert.equal(deadlineInKorea("2027-01-01T00:00:00-05:00"),"2027-01-01 14:00 KST");
  assert.equal(deadlineInKorea(undefined),undefined);
});

test("only explicitly confirmed support and secure links are exposed", () => {
  assert.deepEqual(globalBenefits({benefits:{flight:{confirmed:false},stay:{confirmed:true,amount:"3박"}}},"ko"),["숙박 3박"]);
  assert.equal(safeGlobalLink("https://private:pass@example.com/a"),undefined);
  assert.equal(safeGlobalLink("javascript:alert(1)"),undefined);
  assert.equal(safeGlobalLink("https://example.com/a"),"https://example.com/a");
});
