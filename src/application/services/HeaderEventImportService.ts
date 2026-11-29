import type { Editor, TFile } from "obsidian";
import type { GoogleCalendarClient } from "../../infrastructure/google/GoogleCalendarClient";
import type { GoogleCalendarImporterSettings } from "../../types/settings";
import { Logger } from "../../utils/logger";
import { AppError, ErrorCode } from "../errors/AppError";
import type { DateExtractorService } from "./DateExtractorService";
import { filterEvents } from "./EventFilterService";
import { insertTextUnderHeader } from "./SectionInsertService";
import type { TemplateFormatterService } from "./TemplateFormatterService";

export class HeaderEventImportService {
	private logger: Logger;

	constructor(
		private googleCalendarClient: GoogleCalendarClient,
		private dateExtractor: DateExtractorService,
		private templateFormatter: TemplateFormatterService,
	) {
		this.logger = new Logger("HeaderEventImportService");
	}

	async importEventsUnderHeader(
		editor: Editor,
		file: TFile,
		settings: GoogleCalendarImporterSettings,
	): Promise<number> {
		try {
			this.logger.info("Starting event import under header");

			const targetHeader = settings.targetHeader.trimEnd();
			if (targetHeader === "") {
				throw AppError.fromCode(ErrorCode.TARGET_HEADER_NOT_SET);
			}

			const date = this.dateExtractor.extractDateFromFile(file);
			this.logger.info(`Target date: ${date.toISOString()}`);

			this.logger.info(`Fetching events from calendar: ${settings.calendarId}`);
			const events = filterEvents(
				await this.googleCalendarClient.getEventsForDate(settings.calendarId, date),
				settings,
			);

			if (events.length === 0) {
				this.logger.info("No events found for the specified date");
				return 0;
			}

			this.logger.info(`Formatting ${events.length} events`);
			const formattedText = this.templateFormatter.formatEvents(events, settings);

			const result = insertTextUnderHeader(editor.getValue(), targetHeader, formattedText);
			if (result === null) {
				throw AppError.fromCode(ErrorCode.TARGET_HEADER_NOT_FOUND);
			}

			editor.setValue(result.content);
			this.logger.info("Events inserted under header successfully");

			return events.length;
		} catch (error) {
			if (error instanceof AppError) {
				this.logger.error(`Import failed: ${error.code}`, error);
				throw error;
			}

			this.logger.error("Unexpected error during import", error as Error);
			throw new AppError(
				"Unexpected error during import",
				ErrorCode.UNEXPECTED_ERROR,
				error instanceof Error ? error : undefined,
			);
		}
	}
}
