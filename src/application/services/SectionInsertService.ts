export interface SectionInsertResult {
	content: string;
}

/**
 * 行がコードフェンス(``` または ~~~)の場合、そのフェンス文字("`" または "~")を返す。
 * フェンスでなければ null。
 */
function fenceMarker(line: string): string | null {
	const trimmed = line.trimStart();
	if (trimmed.startsWith("```")) {
		return "`";
	}
	if (trimmed.startsWith("~~~")) {
		return "~";
	}
	return null;
}

/**
 * フェンス状態を更新する。
 * CommonMark ではフェンスは同じ種類の文字でしか閉じられないため、開始文字を記憶して比較する。
 *
 * @returns 更新後のフェンス開始文字("`" / "~" / null)
 */
function updateFenceState(current: string | null, marker: string): string | null {
	if (current === null) {
		return marker; // フェンス開始
	}
	if (marker === current) {
		return null; // 同種フェンスで閉じる
	}
	return current; // フェンス内の異種マーカーは本文扱い
}

/**
 * 行が見出しの場合、その見出しレベル(先頭の # の数)を返す。見出しでなければ 0。
 * Markdown の見出しは # の後に空白または行末が続く必要がある。
 * CommonMark に従い、先頭のインデントは 3 スペースまで許容する(4 スペース以上は
 * インデントコードブロックとみなし見出しとしない)。
 */
function headingLevel(line: string): number {
	const match = line.match(/^ {0,3}(#{1,6})(\s|$)/);
	return match ? match[1].length : 0;
}

/**
 * ファイル先頭の YAML front-matter の終端行インデックスを返す。
 * front-matter が存在しなければ -1。
 */
function frontMatterEndIndex(lines: string[]): number {
	if (lines.length === 0 || lines[0].trim() !== "---") {
		return -1;
	}
	for (let i = 1; i < lines.length; i++) {
		if (lines[i].trim() === "---") {
			return i;
		}
	}
	// 終端が見つからない不正な front-matter は front-matter として扱わない
	return -1;
}

/**
 * 指定ヘッダーのセクション末尾にテキストを挿入する。
 * Obsidian API に依存しない純粋関数。
 *
 * 仕様:
 * - `targetHeader` と完全一致(行末空白を除去して比較)する見出し行を前方から探索し、最初の一致を使用する。
 * - コードフェンス内・front-matter 内の行は見出し探索の対象外とする。
 * - 見出しが見つからなければ null を返す。
 * - セクション末尾(次の同レベル以上の見出しの直前、または EOF)に挿入する。
 * - 挿入ブロックの直前に空行を1つ置く(既存の末尾空行は1つに正規化する)。
 * - 次の見出しが続く場合は、挿入ブロックと次見出しの間に空行を1つ保つ。
 * - セクションが EOF の場合は末尾に改行を付与する。
 *
 * @returns 挿入後の全文。ヘッダー未検出時は null。
 */
export function insertTextUnderHeader(
	noteContent: string,
	targetHeader: string,
	textToInsert: string,
): SectionInsertResult | null {
	// CRLF / LF が混在しないよう、元の改行コードを保持して復元する
	const eol = noteContent.includes("\r\n") ? "\r\n" : "\n";
	const lines = noteContent.split(/\r?\n/);
	const target = targetHeader.trimEnd();
	const targetLevel = target.trimStart().match(/^#+/)?.[0].length ?? 1;

	const frontMatterEnd = frontMatterEndIndex(lines);

	// 対象見出しの探索
	let headerIdx = -1;
	let fenceChar: string | null = null;
	for (let i = 0; i < lines.length; i++) {
		if (i <= frontMatterEnd) {
			continue;
		}
		const marker = fenceMarker(lines[i]);
		if (marker !== null) {
			fenceChar = updateFenceState(fenceChar, marker);
			continue;
		}
		if (fenceChar !== null) {
			continue;
		}
		if (lines[i].trimEnd() === target) {
			headerIdx = i;
			break;
		}
	}

	if (headerIdx === -1) {
		return null;
	}

	// セクション末尾(次の同レベル以上の見出し行、なければ EOF)を探索
	let nextHeadingIdx = lines.length;
	fenceChar = null;
	for (let j = headerIdx + 1; j < lines.length; j++) {
		const marker = fenceMarker(lines[j]);
		if (marker !== null) {
			fenceChar = updateFenceState(fenceChar, marker);
			continue;
		}
		if (fenceChar !== null) {
			continue;
		}
		const level = headingLevel(lines[j]);
		if (level > 0 && level <= targetLevel) {
			nextHeadingIdx = j;
			break;
		}
	}

	const isEof = nextHeadingIdx === lines.length;

	// セクション(先頭〜セクション本文末尾)から末尾の空行を取り除く
	const sectionLines = lines.slice(0, nextHeadingIdx);
	while (sectionLines.length > 0 && sectionLines[sectionLines.length - 1].trim() === "") {
		sectionLines.pop();
	}

	// 挿入テキストの前後の空行を取り除く
	const insertLines = textToInsert.split("\n");
	while (insertLines.length > 0 && insertLines[0].trim() === "") {
		insertLines.shift();
	}
	while (insertLines.length > 0 && insertLines[insertLines.length - 1].trim() === "") {
		insertLines.pop();
	}

	// 挿入ブロックの直前に空行を1つ
	const resultLines = [...sectionLines, "", ...insertLines];

	if (!isEof) {
		// 次見出しとの間に空行を1つ
		const afterLines = lines.slice(nextHeadingIdx);
		resultLines.push("", ...afterLines);
	}

	let content = resultLines.join(eol);

	// EOF の場合は末尾に改行を付与
	if (isEof && !content.endsWith(eol)) {
		content += eol;
	}

	return { content };
}
