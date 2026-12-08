import { createParser } from "@openuidev/lang-core";
import { describe, expect, it } from "vitest";
import { vizdownLibrary } from "./library.js";

describe("vizdownLibrary", () => {
  it("registers all 9 Vizdown editorial primitives alongside OpenUI Intelligent UI components", () => {
    const names = Object.keys(vizdownLibrary.components);
    for (const expected of [
      "KpiGrid",
      "TrendCard",
      "CausalFlow",
      "TimelineCard",
      "BreakdownCard",
      "ArchDiagram",
      "CompareCard",
      "SourcePill",
      "MediaPair",
    ]) {
      expect(names).toContain(expected);
    }
    // Also inherits core OpenUI Intelligent UI primitives
    expect(names).toContain("Col");
    expect(names).toContain("Card");
    expect(names).toContain("Slider");
    expect(names).toContain("Chart");
  });

  it("parses Vizdown editorial OpenUI Lang programs with zero errors", () => {
    const parser = createParser(vizdownLibrary.toJSONSchema());
    const samples = [
      'root = CausalFlow(["房地产、股票价格暴跌", "企业资产缩水，银行坏账增加", "经济增长停滞，税收承压"])',
      'root = BreakdownCard("1998年2月金融救助资金安排", "30万亿日元", [{label: "存款保险体系", value: 17, displayValue: "17万亿日元"}, {label: "银行资本注入", value: 13, displayValue: "13万亿日元"}], "可动用资金安排", "IMF")',
      'root = CompareCard("高速增长时期", "长期低增长时期", [{left: "企业借债扩张", right: "企业偿债、储蓄"}, {left: "新增财富的创造", right: "存量财富的竞争"}])',
      'root = TrendCard("日本政府总债务占GDP比例", rows, "year", ["debt"], [{label: "1990年", value: "63.2%"}, {label: "2023年", value: "240.0%", tone: "accent"}], "%", "line", "IMF")\nrows = [{year: "1990", debt: 63.2}, {year: "2023", debt: 240.0}]',
    ];

    for (const code of samples) {
      const result = parser.parse(code);
      expect(result.meta.errors).toEqual([]);
      expect(result.root).toBeTruthy();
    }
  });
});
