import type { CalendarEvent } from "../../types/calendar";
import type { GoogleCalendarImporterSettings } from "../../types/settings";

type EventFilterSettings = Pick<
	GoogleCalendarImporterSettings,
	"includeSingleAttendeeEvents" | "includeOutOfOfficeEvents" | "includeAllDayEvents"
>;

// Google Calendar API は招待者のいない予定では attendees を返さず、招待者がいる場合は主催者も attendees に含めるため、
// 参加者が自分だけの予定は attendees が 0 件または 1 件になる
export function filterEvents(
	events: CalendarEvent[],
	settings: EventFilterSettings,
): CalendarEvent[] {
	return events.filter(
		(event) =>
			(settings.includeSingleAttendeeEvents || (event.attendees?.length ?? 0) > 1) &&
			(settings.includeOutOfOfficeEvents || event.eventType !== "outOfOffice") &&
			(settings.includeAllDayEvents || !event.isAllDay),
	);
}
