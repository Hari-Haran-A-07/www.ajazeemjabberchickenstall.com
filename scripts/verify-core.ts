import assert from "node:assert/strict";
import {
  clampPositiveNumber,
  isValidIndianMobile,
  isValidPinCode,
  normalizeIndianMobile,
  normalizePinCode,
  sanitizeText,
} from "../src/lib/validation";
import { buildCsvContent, escapeCsvCell } from "../src/lib/csv";
import { formatInr, formatWeight, safeParseWeights } from "../src/lib/format";
import {
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  normalizeWhatsappNumber,
} from "../src/lib/whatsapp";

// 1. Validation & normalization tests
assert.equal(normalizeIndianMobile("+91 96008 91616"), "9600891616");
assert.equal(normalizeIndianMobile("09600891616"), "9600891616");
assert.equal(isValidIndianMobile("+91 96008 91616"), true);
assert.equal(isValidIndianMobile("12345"), false);

assert.equal(normalizePinCode("601-301"), "601301");
assert.equal(isValidPinCode("601301"), true);
assert.equal(isValidPinCode("000000"), false);

assert.equal(clampPositiveNumber(2.5, 0.25, 100), 2.5);
assert.equal(clampPositiveNumber(-1, 0.25, 100), null);
assert.equal(sanitizeText("  AJ\nStall\u0000  ", 20), "AJ Stall");

// 2. CSV formula-injection & quoting tests
assert.equal(escapeCsvCell("=CMD()"), "'=CMD()");
assert.equal(escapeCsvCell("+1+1"), "'+1+1");
assert.equal(escapeCsvCell('Balaji Nagar, "TN"'), '"Balaji Nagar, ""TN"""');
const csv = buildCsvContent(["Order", "Total"], [["AJ-1", 430]]);
assert.equal(csv, "Order,Total\r\nAJ-1,430");

// 3. Format & WhatsApp helpers
assert.equal(formatWeight(0.5), "500 g");
assert.equal(formatWeight(2), "2 kg");
assert.deepEqual(safeParseWeights("[0.5, 1, 2]"), [0.5, 1, 2]);
assert.ok(formatInr(200).includes("200"));
assert.equal(normalizeWhatsappNumber("+91 96008 91616"), "919600891616");
const msg = buildProductEnquiryMessage({
  productName: "Country Chicken",
  weightKg: 1,
  prepStyle: "Curry Cut",
  quantity: 1,
  pricePerKg: null,
});
assert.ok(msg.includes("Requesting today's stall rate confirmation"));
assert.ok(buildWhatsAppUrl(msg).startsWith("https://wa.me/919600891616?text="));

console.log("PASS All unit assertions verified cleanly.");
