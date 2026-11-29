export interface GoogleCalendarImporterSettings {
	serviceAccountKey: string;
	calendarId: string;
	templates: {
		normalEvent: string;
		allDayEvent: string;
	};
	timezone: string;
	dailyNotePathFormat: string;
	// 「Import Google Calendar events under header」コマンドの挿入先見出し(レベル込み、例: "## 予定")
	targetHeader: string;
	includeSingleAttendeeEvents: boolean;
	includeOutOfOfficeEvents: boolean;
	includeAllDayEvents: boolean;
}

export const DEFAULT_SETTINGS: GoogleCalendarImporterSettings = {
	serviceAccountKey: "",
	calendarId: "",
	templates: {
		normalEvent: "- {{startTime}}-{{endTime}}: {{title}}",
		allDayEvent: "- [終日] {{title}}",
	},
	timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	dailyNotePathFormat: "YYYY-MM-DD",
	targetHeader: "",
	includeSingleAttendeeEvents: false,
	includeOutOfOfficeEvents: false,
	includeAllDayEvents: false,
};
