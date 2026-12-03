import assert from "node:assert/strict";
import { describe, it } from "node:test";
import navigation from "../src/studio/navigation.json" with { type: "json" };
import { PREFERENCE_LOCALES } from "../src/locale/preference.ts";

const labels = navigation as Record<string, Record<string, string>>;

describe("studio navigation", () => {
  it("고를 수 있는 언어마다 메뉴가 있다 — 빠진 언어는 남의 말로 선다", () => {
    assert.deepEqual(Object.keys(labels).sort(), [...PREFERENCE_LOCALES].sort());
  });

  it("언어마다 같은 칸을 비우지 않고 갖는다", () => {
    const keys = Object.keys(labels.ko).sort();
    for (const locale of PREFERENCE_LOCALES) {
      assert.deepEqual(Object.keys(labels[locale]).sort(), keys, locale);
      for (const key of keys) assert.ok(labels[locale][key].trim(), `${locale}.${key}`);
    }
  });
});
