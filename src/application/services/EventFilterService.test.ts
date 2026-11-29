import { describe, expect, it } from "vitest";
import type { CalendarEvent } from "../../types/calendar";
import { filterEvents } from "./EventFilterService";

const event = (overrides: Partial<CalendarEvent>): CalendarEvent => ({
	id: "id",
	title: "title",
	startTime: new Date("2024-01-15T09:00:00Z"),
	endTime: new Date("2024-01-15T10:00:00Z"),
	isAllDay: false,
	attendees: ["a@example.com", "b@example.com"],
	eventType: "default",
	...overrides,
});

const excludeAll = {
	includeSingleAttendeeEvents: false,
	includeOutOfOfficeEvents: false,
	includeAllDayEvents: false,
};

const includeAll = {
	includeSingleAttendeeEvents: true,
	includeOutOfOfficeEvents: true,
	includeAllDayEvents: true,
};

const noAttendees = event({ id: "none", attendees: [] });
const undefinedAttendees = event({ id: "undefined", attendees: undefined });
const singleAttendee = event({ id: "single", attendees: ["a@example.com"] });
const outOfOffice = event({ id: "ooo", eventType: "outOfOffice" });
const allDay = event({ id: "allday", isAllDay: true });
const normal = event({ id: "normal" });
const all = [noAttendees, undefinedAttendees, singleAttendee, outOfOffice, allDay, normal];

const ids = (events: CalendarEvent[]) => events.map((e) => e.id);

describe("filterEvents", () => {
	it("すべて除外する設定では参加者2人以上・通常・時間指定の予定のみ残す", () => {
		expect(ids(filterEvents(all, excludeAll))).toEqual(["normal"]);
	});

	it("すべて含める設定では何も除外しない", () => {
		expect(ids(filterEvents(all, includeAll))).toEqual(ids(all));
	});

	it("参加者1人以下の予定を含める", () => {
		expect(ids(filterEvents(all, { ...excludeAll, includeSingleAttendeeEvents: true }))).toEqual([
			"none",
			"undefined",
			"single",
			"normal",
		]);
	});

	it("Out of office の予定を含める", () => {
		expect(ids(filterEvents(all, { ...excludeAll, includeOutOfOfficeEvents: true }))).toEqual([
			"ooo",
			"normal",
		]);
	});

	it("終日予定を含める", () => {
		expect(ids(filterEvents(all, { ...excludeAll, includeAllDayEvents: true }))).toEqual([
			"allday",
			"normal",
		]);
	});
});
