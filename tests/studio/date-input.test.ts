import assert from "node:assert/strict";
import test from "node:test";
import {
	changeDateInputTime,
	isValidTime,
} from "../../sites/studio/src/model/date-input";
import { studioTimeZone } from "../../sites/studio/src/model/dates";

function timeInZurich(iso: string) {
	return new Intl.DateTimeFormat("en-GB", {
		timeZone: studioTimeZone,
		hour: "2-digit",
		minute: "2-digit",
		hour12: false,
	}).format(new Date(iso));
}

test("date input time validation accepts HH:mm and rejects partial drafts", () => {
	assert.equal(isValidTime("09:00"), true);
	assert.equal(isValidTime("23:59"), true);
	assert.equal(isValidTime("12:3"), false);
	assert.equal(isValidTime(""), false);
	assert.equal(isValidTime("24:00"), false);
});

test("changeDateInputTime never throws on an invalid draft", () => {
	const previous = new Date("2026-12-20T08:15:00.000Z");
	assert.equal(timeInZurich(changeDateInputTime("12:3", previous)), "09:15");
	assert.equal(timeInZurich(changeDateInputTime("14:30", previous)), "14:30");
});
