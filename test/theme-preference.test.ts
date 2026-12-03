import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { THEME_BOOT_SCRIPT, readStoredTheme, writeStoredTheme } from "../src/theme/preference.ts";

function browser(hostname: string, cookie = "") {
  const written: string[] = [];
  Object.assign(globalThis, {
    document: {
      get cookie() {
        return cookie;
      },
      set cookie(value: string) {
        written.push(value);
      },
    },
    window: { location: { hostname } },
  });
  return written;
}

afterEach(() => {
  for (const key of ["document", "window"]) delete (globalThis as never)[key];
});

describe("writeStoredTheme", () => {
  const cases: [string, string][] = [
    ["twinklelabs.kr", "; domain=.twinklelabs.kr"],
    ["blog.twinklelabs.kr", "; domain=.twinklelabs.kr"],
    ["localhost", ""],
    ["127.0.0.1", ""],
    // 미리보기 주소에서 남의 도메인으로 걸면 브라우저가 쿠키를 버린다
    ["home-abc.pages.dev", ""],
  ];
  for (const [host, domain] of cases) {
    it(host, () => {
      const written = browser(host);
      writeStoredTheme("light");
      assert.equal(
        written[0],
        `twinkle-theme=light${domain}; path=/; max-age=31536000; SameSite=Lax`,
      );
    });
  }
});

describe("readStoredTheme", () => {
  it("고른 얼굴을 읽는다", () => {
    browser("twinklelabs.kr", "twinkle-locale=en; twinkle-theme=light");
    assert.equal(readStoredTheme(), "light");
  });
  it("고른 적이 없거나 모르는 값이면 null", () => {
    browser("twinklelabs.kr", "twinkle-locale=en");
    assert.equal(readStoredTheme(), null);
    browser("twinklelabs.kr", "twinkle-theme=blue");
    assert.equal(readStoredTheme(), null);
  });
});

describe("THEME_BOOT_SCRIPT", () => {
  /** `<head>` 에서 도는 그대로 — 문자열을 함수로 감싸 가짜 문서에 돌린다. */
  function boot(cookie: string): string | undefined {
    const attributes = new Map<string, string>();
    const document = {
      cookie,
      documentElement: {
        setAttribute: (name: string, value: string) => attributes.set(name, value),
      },
    };
    new Function("document", THEME_BOOT_SCRIPT)(document);
    return attributes.get("data-theme");
  }

  it("고른 얼굴을 첫 그림 전에 입힌다", () => {
    assert.equal(boot("twinkle-theme=light"), "light");
    assert.equal(boot("a=1; twinkle-theme=dark"), "dark");
  });
  it("고른 적이 없으면 구워 둔 기본에 손대지 않는다", () => {
    assert.equal(boot(""), undefined);
    assert.equal(boot("twinkle-theme=blue"), undefined);
  });
});
