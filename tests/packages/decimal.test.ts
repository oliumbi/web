import assert from "node:assert/strict";
import test from "node:test";
import { decimalSchema } from "../../packages/jublawoma-data/src/forms";

test("quantity validation accepts plain positive decimal strings", () => {
	assert.equal(decimalSchema.parse(" 0.5 "), "0.5");
	assert.equal(decimalSchema.parse("12"), "12");
	for (const value of ["1e3", "0", "0.000", "0.5.1", "-1", "kg", ""]) {
		assert.equal(decimalSchema.safeParse(value).success, false, value);
	}
});
