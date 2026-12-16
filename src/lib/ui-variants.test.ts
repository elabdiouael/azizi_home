import test from "node:test";
import assert from "node:assert/strict";
import {
  formatEditorialIndex,
  getButtonSizeClasses,
  getButtonVariantClasses,
  resolveProductBadge,
} from "./ui-variants";

test("resolveProductBadge prioritizes sold-out > discount > new > null", () => {
  assert.deepEqual(
    resolveProductBadge({ stock: 0, discountPercent: 25, isNew: true }),
    { kind: "sold-out" },
  );
  assert.deepEqual(
    resolveProductBadge({ stock: 5, discountPercent: 20, isNew: true }),
    { kind: "discount", percent: 20 },
  );
  assert.deepEqual(
    resolveProductBadge({ stock: 5, discountPercent: 0, isNew: true }),
    { kind: "new" },
  );
  assert.equal(
    resolveProductBadge({ stock: 5, discountPercent: 0, isNew: false }),
    null,
  );
});

test("formatEditorialIndex zero-pads single-digit indices cleanly", () => {
  assert.equal(formatEditorialIndex(0), "01");
  assert.equal(formatEditorialIndex(8), "09");
  assert.equal(formatEditorialIndex(9), "10");
});

test("button variant and size classes provide distinct curtain hover layers", () => {
  const primary = getButtonVariantClasses("primary");
  assert.match(primary.root, /bg-ink/);
  assert.equal(primary.curtain, "bg-clay");

  const outline = getButtonVariantClasses("outline");
  assert.match(outline.root, /bg-paper/);
  assert.equal(outline.curtain, "bg-ink");

  assert.match(getButtonSizeClasses("lg"), /min-h-\[54px\]/);
});
