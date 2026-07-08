import { describe, expect, it } from "vitest";
import { insertTextUnderHeader } from "./SectionInsertService";

describe("insertTextUnderHeader", () => {
	// 1. 基本挿入: コンテンツのあるセクションの末尾に挿入し、後続見出しとの間に空行を1つ保つ
	it("既存コンテンツのあるセクション末尾に挿入する", () => {
		const note = ["## 予定", "既存メモ", "", "## その他", "本文"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- 09:00-10:00: 会議");
		expect(result?.content).toBe(
			["## 予定", "既存メモ", "", "- 09:00-10:00: 会議", "", "## その他", "本文"].join("\n"),
		);
	});

	// 2. 空セクション: ヘッダー行・次見出しそれぞれと1行空けて挿入
	it("空セクションでヘッダー行と次見出しの両方と空行を空ける", () => {
		const note = ["## 予定", "## その他"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(["## 予定", "", "- x", "", "## その他"].join("\n"));
	});

	// 3. EOF ヘッダー(ヘッダーのみ): 1行空けて挿入し末尾に改行
	it("ファイル末尾のヘッダー直下に1行空けて挿入し末尾改行を付与する", () => {
		const note = "## 予定";
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe("## 予定\n\n- x\n");
	});

	// 4. EOF ヘッダー + 既存コンテンツ
	it("末尾セクションに既存コンテンツがある場合もその末尾に挿入する", () => {
		const note = ["## 予定", "既存メモ"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe("## 予定\n既存メモ\n\n- x\n");
	});

	// 5. 次見出しとの空行: 元の複数空行を1つに正規化
	it("挿入ブロックと次見出しの間の空行を1つに正規化する", () => {
		const note = ["## 予定", "既存", "", "", "## 次"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(["## 予定", "既存", "", "- x", "", "## 次"].join("\n"));
	});

	// 6. 複数一致: 最初のセクションに挿入
	it("同じ見出しが複数ある場合は最初のセクションに挿入する", () => {
		const note = ["## 予定", "first", "", "## 予定", "second"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(
			["## 予定", "first", "", "- x", "", "## 予定", "second"].join("\n"),
		);
	});

	// 7. ヘッダー未検出: null
	it("一致する見出しがなければ null を返す", () => {
		const note = ["# 他", "本文"].join("\n");
		expect(insertTextUnderHeader(note, "## 予定", "- x")).toBeNull();
	});

	// 8. 完全一致: レベル違い・部分一致にマッチしない
	it("見出しレベルや部分文字列が異なる場合はマッチしない", () => {
		const note = ["### 予定", "", "## 予定表"].join("\n");
		expect(insertTextUnderHeader(note, "## 予定", "- x")).toBeNull();
	});

	// 9. レベル判定: 子見出し(###)ではセクションが終わらず、同レベル(##)で終わる
	it("子見出しを含み同レベル見出しでセクションが終わる", () => {
		const note = ["## 予定", "本文", "### 子", "子本文", "## 次"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(
			["## 予定", "本文", "### 子", "子本文", "", "- x", "", "## 次"].join("\n"),
		);
	});

	// 10. 複数行挿入
	it("複数行のテキストを挿入できる", () => {
		const note = "## 予定";
		const result = insertTextUnderHeader(note, "## 予定", "- a\n- b");
		expect(result?.content).toBe("## 予定\n\n- a\n- b\n");
	});

	// 11. 既存末尾空行が二重にならない
	it("既存の末尾空行があっても空行が二重にならない", () => {
		const note = "## 予定\n本文\n\n";
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe("## 予定\n本文\n\n- x\n");
	});

	// 12. ヘッダーのみのノート(レベル1)
	it("ヘッダー1行のみのノートに挿入する", () => {
		const note = "# 予定";
		const result = insertTextUnderHeader(note, "# 予定", "- x");
		expect(result?.content).toBe("# 予定\n\n- x\n");
	});

	// 13. フェンスドコードブロック内の見出し様行を境界として扱わない
	it("コードフェンス内の # 行を次見出しとして扱わない", () => {
		const note = ["## 予定", "```", "## これは見出しではない", "```", "本文", "## 次"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(
			["## 予定", "```", "## これは見出しではない", "```", "本文", "", "- x", "", "## 次"].join(
				"\n",
			),
		);
	});

	// 14. 行末空白付き見出しにも trimEnd 比較で一致する
	it("見出し行の末尾に空白があってもマッチする", () => {
		const note = "## 予定 \n本文";
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe("## 予定 \n本文\n\n- x\n");
	});

	// 15. front-matter 内の見出し様行を誤マッチしない
	it("front-matter 内の見出し様行を無視し本文中の見出しに挿入する", () => {
		const note = ["---", "## 予定", "---", "本文", "## 予定", "後"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(
			`${["---", "## 予定", "---", "本文", "## 予定", "後", "", "- x"].join("\n")}\n`,
		);
	});

	// 16. 異種フェンス混在(~~~ 内の ```)を境界として誤判定しない
	it("~~~ フェンス内の ``` を境界として扱わない", () => {
		const note = ["## 予定", "~~~", "```", "## 見出しではない", "~~~", "本文", "## 次"].join("\n");
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe(
			["## 予定", "~~~", "```", "## 見出しではない", "~~~", "本文", "", "- x", "", "## 次"].join(
				"\n",
			),
		);
	});

	// 17. CRLF 改行を保持し、混在させない
	it("CRLF 改行を保持して挿入する", () => {
		const note = "## 予定\r\n本文\r\n## 次";
		const result = insertTextUnderHeader(note, "## 予定", "- x");
		expect(result?.content).toBe("## 予定\r\n本文\r\n\r\n- x\r\n\r\n## 次");
	});
});
