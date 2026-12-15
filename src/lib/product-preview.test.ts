import test from "node:test";
import assert from "node:assert/strict";
import {
  resolveColorHex,
  resolveColorSpec,
  resolveModelArchetype,
  computeCartSummary,
  getMobileStickyRatio,
} from "./product-preview";

test("resolveColorHex maps accented and bilingual furniture swatches accurately", () => {
  assert.equal(resolveColorHex("Beige sable"), "#d6c5ae");
  assert.equal(resolveColorHex("Vert émeraude"), "#285947");
  assert.equal(resolveColorHex("Chêne naturel"), "#b99264");
  assert.equal(resolveColorHex("Terracotta"), "#b4623e");
  assert.equal(resolveColorHex("Bleu nuit"), "#233349");
  const fallback = resolveColorSpec("Couleur inconnue");
  assert.match(fallback.hex, /^#[0-9a-f]{6}$/i);
});

test("resolveModelArchetype prefers explicit model3d and falls back intelligently", () => {
  assert.equal(resolveModelArchetype({ model3d: "lamp", name: "Canapé Oslo" }), "lamp");
  assert.equal(resolveModelArchetype({ name: "Salon marocain moderne Lina" }), "salon");
  assert.equal(resolveModelArchetype({ name: "Lit Capitonné Royal 160" }), "bed");
  assert.equal(resolveModelArchetype({ name: "Fauteuil Bouclette Nova" }), "armchair");
  assert.equal(resolveModelArchetype({ name: "Table à manger Cèdre 6 places" }), "dining-table");
  assert.equal(resolveModelArchetype({ name: "Table basse Travertin" }), "coffee-table");
  assert.equal(resolveModelArchetype({ name: "Miroir Arche Doré" }), "mirror");
  assert.equal(resolveModelArchetype({ name: "Lanterne en cuivre ciselé" }), "lamp");
});

test("computeCartSummary handles free shipping threshold and discounts", () => {
  const below = computeCartSummary({
    items: [{ price: 1200, qty: 2 }],
    shippingFee: 49,
    freeShippingThreshold: 3000,
  });
  assert.equal(below.subtotal, 2400);
  assert.equal(below.shipping, 49);
  assert.equal(below.freeShippingRemaining, 600);
  assert.equal(below.freeShippingProgress, 80);
  assert.equal(below.total, 2449);

  const above = computeCartSummary({
    items: [{ price: 2000, qty: 2 }],
    shippingFee: 49,
    freeShippingThreshold: 3000,
    discount: 400,
  });
  assert.equal(above.subtotal, 4000);
  assert.equal(above.shipping, 0);
  assert.equal(above.qualifiesFreeShipping, true);
  assert.equal(above.total, 3600);
});

test("mobile sticky chrome stays within 15% cap on standard smartphone height", () => {
  const ratio = getMobileStickyRatio(844, 52, 60);
  assert.ok(ratio < 0.15, `Expected ratio < 0.15, got ${ratio}`);
});
