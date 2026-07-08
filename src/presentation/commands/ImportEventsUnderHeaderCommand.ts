import { type Editor, type MarkdownFileInfo, MarkdownView } from "obsidian";
import { AppError, ErrorCode } from "../../application/errors/AppError";
import type { HeaderEventImportService } from "../../application/services/HeaderEventImportService";
import type { GoogleCalendarImporterSettings } from "../../types/settings";
import { Logger } from "../../utils/logger";
import type { NotificationService } from "../notices/NotificationService";

export class ImportEventsUnderHeaderCommand {
	private logger: Logger;

	constructor(
		private headerEventImportService: HeaderEventImportService,
		private notificationService: NotificationService,
	) {
		this.logger = new Logger("ImportEventsUnderHeaderCommand");
	}

	async execute(
		editor: Editor,
		view: MarkdownView,
		settings: GoogleCalendarImporterSettings,
	): Promise<void> {
		try {
			const file = view.file;
			if (!file) {
				throw AppError.fromCode(ErrorCode.NO_ACTIVE_FILE);
			}

			this.notificationService.showImportStart();

			const eventCount = await this.headerEventImportService.importEventsUnderHeader(
				editor,
				file,
				settings,
			);

			if (eventCount === 0) {
				this.notificationService.showWarning("イベントが見つかりませんでした");
			} else {
				this.notificationService.showImportSuccess(eventCount);
			}

			editor.focus();
		} catch (error) {
			this.logger.error("Command execution failed", error as Error);

			if (error instanceof AppError) {
				this.notificationService.showErrorFromCode(error.code);
			} else {
				this.notificationService.showError("予期しないエラーが発生しました");
			}
		}
	}

	getCommandDefinition(settings: GoogleCalendarImporterSettings) {
		return {
			id: "import-google-calendar-events-under-header",
			name: "Import Google Calendar events under header",
			editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
				if (ctx instanceof MarkdownView) {
					this.execute(editor, ctx, settings);
				}
			},
		};
	}
}
