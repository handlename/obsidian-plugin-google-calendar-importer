# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.3.1](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.3.0...v0.3.1) - 2026-12-16
- fix: apply Daily Note Path Format changes without restarting by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/25

## [v0.3.0](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.2.0...v0.3.0) - 2026-12-01
- feat: add options to exclude single-attendee, out of office, and all-day events by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/23

## [v0.2.0](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.1.1...v0.2.0) - 2026-07-08
- 指定した見出しの直下へ予定をインポートするコマンドを追加 by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/21

## [v0.1.1](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.1.0...v0.1.1) - 2025-11-02
- fix: support hierarchical date formats with multiple date tokens by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/19

## [v0.1.0](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.0.3...v0.1.0) - 2025-11-02
- feat: add configurable daily note path format by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/16
- fix: disable HTML escaping in Mustache templates by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/18

## [v0.0.3](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.0.2...v0.0.3) - 2025-11-02
- refactor: migrate release workflow to tagpr structure by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/9
- fix: rename package from obsidian-sample-plugin to google-calendar-importer by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/8
- fix: remove manifest-beta.json from tagpr versionFile config by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/10
- fix: exclude manifest.json from biome lint checks by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/13
- feat: add template omit-if-empty functionality by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/12
- chore: improve release workflow with prepare-release script by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/14
- docs: update project documentation by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/15

## [v0.0.2](https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.0.1...v0.0.2) - 2025-11-02
- chore: update actions by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/5
- fix: correct version extraction in release workflow by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/3
- chore: add CI workflow for lint, typecheck, and build by @handlename in https://github.com/handlename/obsidian-plugin-google-calendar-importer/pull/7

## [v0.0.1](https://github.com/handlename/obsidian-plugin-google-calendar-importer/commits/v0.0.1) - 2025-11-02

### Added

- Initial release of Google Calendar Importer plugin
- Import Google Calendar events into Daily Notes
- Customizable templates for normal and all-day events
- Timezone conversion support
- Service account authentication
- Validation for settings (service account key, calendar ID, templates)
- Error handling with user-friendly Japanese messages
- Command palette integration: "Import Google Calendar events"
- Settings tab with real-time validation status

### Features

#### Core Functionality
- Fetch events from Google Calendar API for a specific date
- Insert formatted events at cursor position in Daily Notes
- Support for both normal events (with time) and all-day events

#### Template System
- Mustache-based template engine
- Available variables: `{{title}}`, `{{startTime}}`, `{{endTime}}`, `{{description}}`, `{{location}}`, `{{attendees}}`
- Separate templates for normal and all-day events
- Default templates in Japanese

#### Architecture
- Clean architecture with Infrastructure, Application, and Presentation layers
- TypeScript 5.9.3 with strict mode
- Biome for linting and formatting
- Comprehensive error handling with 11 error codes

### Technical Details

- **Node.js**: v24
- **TypeScript**: 5.9.3
- **Build Tool**: esbuild 0.24.0
- **Linter/Formatter**: Biome 2.3.2
- **Dependencies**:
  - googleapis 140.0.1
  - date-fns 4.1.0
  - date-fns-tz 3.2.0
  - mustache 4.2.0

### Documentation

- Comprehensive README.md with usage instructions
- Detailed SETUP_GUIDE.md for Google Cloud Console configuration
- Inline code documentation
- Example templates

### Limitations

- Desktop-only (requires Node.js modules)
- Single calendar support (no multiple calendar import in one operation)
- Read-only access (cannot modify calendar events)
- Requires manual service account setup

### Known Issues

- None at initial release

## Future Enhancements

Planned features for future versions:

- [ ] Multiple calendar support (FR-008)
- [ ] Timezone selection dropdown with IANA timezone list (TASK-027)
- [ ] Cache mechanism to prevent duplicate imports
- [ ] Event filtering by keywords or attendees
- [ ] OAuth 2.0 authentication option
- [ ] Mobile support (requires authentication method change)

---

## Version History

### Version Numbering

- **Major version** (X.0.0): Breaking changes, major feature additions
- **Minor version** (0.X.0): New features, backwards compatible
- **Patch version** (0.0.X): Bug fixes, minor improvements

### Release Process

1. Update version in `manifest.json` and `versions.json`
2. Update CHANGELOG.md
3. Create git tag: `git tag -a 0.1.0 -m "Release v0.1.0"`
4. Build release: `npm run build`
5. Create GitHub release with `main.js`, `manifest.json`, `styles.css`

[Unreleased]: https://github.com/handlename/obsidian-plugin-google-calendar-importer/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/handlename/obsidian-plugin-google-calendar-importer/releases/tag/v0.1.0
