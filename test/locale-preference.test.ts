import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  PREFERENCE_LOCALES,
  isPreferredLocale,
  readPreferredLocale,
  studioLocaleUrl,
  writePreferredLocale,
} from "../src/locale/preference.ts";

type Fake = { cookie: string; written: string[]; storage: Map<string, string> };

/** 브라우저의 세 손(document.cookie · window.location · localStorage)을 흉내 낸다. */
function browser(href: string, cookie = ""): Fake {
  const fake: Fake = { cookie, written: [], storage: new Map() };
  const url = new URL(href);
  Object.assign(globalThis, {
    document: {
      get cookie() {
        return fake.cookie;
      },
      set cookie(value: string) {
        fake.written.push(value);
      },
    },
    window: { location: { hostname: url.hostname, protocol: url.protocol } },
    localStorage: {
      getItem: (key: string) => fake.storage.get(key) ?? null,
      setItem: (key: string, value: string) => void fake.storage.set(key, value),
    },
  });
  return fake;
}

afterEach(() => {
  for (const key of ["document", "window", "localStorage"]) delete (globalThis as never)[key];
});

describe("isPreferredLocale", () => {
  it("열한 언어만 받는다", () => {
    for (const locale of PREFERENCE_LOCALES) assert.equal(isPreferredLocale(locale), true);
    for (const value of ["", "kr", "zh", "pt", "EN", null, 1])
      assert.equal(isPreferredLocale(value), false);
  });
});

describe("studioLocaleUrl", () => {
  const cases: [string, string, string][] = [
    // 홈 — 첫 화면과 앱 장만 언어 머리를 갖는다
    ["https://twinklelabs.kr/", "en", "https://twinklelabs.kr/en/"],
    [
      "https://twinklelabs.kr/app/stock-calculator/",
      "ja",
      "https://twinklelabs.kr/ja/app/stock-calculator/",
    ],
    ["https://twinklelabs.kr/ko/app/x/?lang=ko", "de", "https://twinklelabs.kr/de/app/x/"],
    ["https://twinklelabs.kr/Internship/", "en", "https://twinklelabs.kr/Internship/"],
    // Polaris — 기본 언어의 홈은 `/` 하나
    ["https://polaris.twinklelabs.kr/", "en", "https://polaris.twinklelabs.kr/en/"],
    ["https://polaris.twinklelabs.kr/en/", "ko", "https://polaris.twinklelabs.kr/?lang=ko"],
    [
      "https://polaris.twinklelabs.kr/en/privacy/",
      "ja",
      "https://polaris.twinklelabs.kr/ja/privacy/",
    ],
    ["https://polaris.twinklelabs.kr/privacy/", "ja", "https://polaris.twinklelabs.kr/privacy/"],
    // 언어 머리 길이 있는 넷 — 로그 · 음악이 빠지면 그 사이트로 가는 링크가 한국어로 열린다
    ["https://design.twinklelabs.kr/", "fr", "https://design.twinklelabs.kr/fr/"],
    ["https://blog.twinklelabs.kr/en/tags/?lang=en", "it", "https://blog.twinklelabs.kr/it/tags/"],
    ["https://log.twinklelabs.kr/", "de", "https://log.twinklelabs.kr/de/"],
    [
      "https://music.twinklelabs.kr/ko/album/shine/",
      "en",
      "https://music.twinklelabs.kr/en/album/shine/",
    ],
    // 그대로 두는 것
    ["https://blog.twinklelabs.kr/og.png", "en", "https://blog.twinklelabs.kr/og.png"],
    ["https://example.com/", "en", "https://example.com/"],
    ["mailto:twinkle.ai.labs@gmail.com", "en", "mailto:twinkle.ai.labs@gmail.com"],
    ["/relative/", "en", "/relative/"],
    ["https://design.twinklelabs.kr/", "xx", "https://design.twinklelabs.kr/"],
  ];
  for (const [href, locale, expected] of cases) {
    it(`${href} · ${locale}`, () => assert.equal(studioLocaleUrl(href, locale), expected));
  }
});

describe("writePreferredLocale", () => {
  it("우리 도메인에서는 사이트들이 함께 읽는 쿠키로 적는다", () => {
    const fake = browser("https://blog.twinklelabs.kr/");
    writePreferredLocale("ja");
    assert.equal(
      fake.written[0],
      "twinkle-locale=ja; Path=/; Max-Age=31536000; SameSite=Lax; Domain=twinklelabs.kr; Secure",
    );
    assert.equal(fake.storage.get("twinkle.locale"), "ja");
  });

  it("로컬에서는 그 호스트 하나에 적는다", () => {
    const fake = browser("http://localhost:3944/");
    writePreferredLocale("en");
    assert.equal(fake.written[0], "twinkle-locale=en; Path=/; Max-Age=31536000; SameSite=Lax");
  });

  it("모르는 언어는 적지 않는다", () => {
    const fake = browser("https://twinklelabs.kr/");
    writePreferredLocale("kr");
    assert.deepEqual(fake.written, []);
    assert.equal(fake.storage.size, 0);
  });
});

describe("readPreferredLocale", () => {
  it("쿠키가 먼저다", () => {
    const fake = browser("https://twinklelabs.kr/", "a=1; twinkle-locale=zh-TW");
    fake.storage.set("twinkle.locale", "en");
    assert.equal(readPreferredLocale(), "zh-TW");
  });

  it("쿠키가 없으면 옛 localStorage 를 읽는다", () => {
    const fake = browser("https://twinklelabs.kr/");
    fake.storage.set("twinkle.locale", "pt-BR");
    assert.equal(readPreferredLocale(), "pt-BR");
  });

  it("모르는 값은 null", () => {
    browser("https://twinklelabs.kr/", "twinkle-locale=kr");
    assert.equal(readPreferredLocale(), null);
  });
});
