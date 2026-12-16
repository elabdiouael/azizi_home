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

test("button variant and size classes provide distinct curtain hover layers and sculpted orbs", () => {
  const primary = getButtonVariantClasses("primary");
  assert.match(primary.root, /bg-ink/);
  assert.equal(primary.curtain, "bg-clay");
  assert.match(primary.orb, /group-hover\/btn:bg-white/);

  const outline = getButtonVariantClasses("outline");
  assert.match(outline.root, /bg-paper/);
  assert.equal(outline.curtain, "bg-ink");

  const whatsapp = getButtonVariantClasses("whatsapp");
  assert.match(whatsapp.root, /#146B43/);
  assert.equal(whatsapp.curtain, "bg-[#0B3E27]");

  assert.match(getButtonSizeClasses("lg"), /min-h-\[54px\]/);
});
