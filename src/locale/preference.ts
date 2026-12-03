/**
 * 고른 언어 — 사이트들이 함께 읽는 쿠키 한 칸과, 이웃 사이트로 가는 링크를 그 언어로 바꾸는 손.
 *
 * 정본은 여기 하나다(`web/orbit` · `orbit-web`). 사이트는 서브모듈 `orbit/` 로 받아
 * `@orbit/locale/preference` 로 부른다 — 사이트의 `orbit/` 안을 손으로 고치지 않는다.
 * ↩ 2026-12-03 까지 여섯 사이트가 `src/lib/locale-preference.ts` 를 따로 들고 있었고, 홈의 동기화
 * 스크립트가 로그 · 음악을 몰라 언어 머리를 붙이는 사이트 목록이 세 갈래로 갈렸다.
 */
export const PREFERENCE_LOCALES = [
  "ko",
  "en",
  "ja",
  "zh-CN",
  "zh-TW",
  "es",
  "de",
  "fr",
  "it",
  "pt-BR",
  "id",
] as const;
export type PreferredLocale = (typeof PREFERENCE_LOCALES)[number];
/** 내보낸다 — Astro 사이트의 머리 인라인 스크립트가 모듈이 실리기 전에 같은 이름을 읽는다(`define:vars`). */
export const COOKIE_NAME = "twinkle-locale";
export const LEGACY_KEY = "twinkle.locale";

/** 주소 앞에 언어 머리(`/<언어>/…`)를 두는 이웃 사이트. 홈 · Polaris 는 규칙이 달라 아래에서 따로 본다. */
const LOCALE_PATH_HOSTS: readonly string[] = [
  "design.twinklelabs.kr",
  "blog.twinklelabs.kr",
  "log.twinklelabs.kr",
  "music.twinklelabs.kr",
];

export function isPreferredLocale(value: unknown): value is PreferredLocale {
  return typeof value === "string" && PREFERENCE_LOCALES.some((locale) => locale === value);
}

export function readPreferredLocale(): PreferredLocale | null {
  try {
    const cookie = document.cookie
      .split(";")
      .map((item) => item.trim())
      .find((item) => item.startsWith(`${COOKIE_NAME}=`));
    const value = cookie ? decodeURIComponent(cookie.slice(COOKIE_NAME.length + 1)) : null;
    if (isPreferredLocale(value)) return value;
  } catch {
    /* Fall back to the previous local preference when cookies are unavailable. */
  }
  try {
    const value = localStorage.getItem(LEGACY_KEY);
    return isPreferredLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function writePreferredLocale(locale: string): void {
  if (!isPreferredLocale(locale)) return;
  try {
    const host = window.location.hostname;
    const domain =
      host === "twinklelabs.kr" || host.endsWith(".twinklelabs.kr")
        ? "; Domain=twinklelabs.kr"
        : "";
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${COOKIE_NAME}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${domain}${secure}`;
  } catch {
    /* Explicit locale URLs still work if cookies are blocked. */
  }
  try {
    localStorage.setItem(LEGACY_KEY, locale);
  } catch {
    /* Optional fallback. */
  }
}

/**
 * 이웃 사이트로 가는 주소를 고른 언어로 바꾼다 — 따로 배포되는 사이트들이 언어 머리(`/en/…`)를 서로 맞춘다.
 * 언어 머리 길(`[locale]`)이 있는 사이트만 여기 적는다. 새 사이트가 그 길을 가지면 목록에 더한다.
 */
export function studioLocaleUrl(href: string, locale: string): string {
  if (!isPreferredLocale(locale)) return href;
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return href;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return href;
  if (url.hostname === "twinklelabs.kr" || url.hostname === "www.twinklelabs.kr") {
    const first = url.pathname.split("/")[1];
    const bare = isPreferredLocale(first)
      ? url.pathname.slice(first.length + 1) || "/"
      : url.pathname;
    if (bare !== "/" && !/^\/app(?:\/|$)/.test(bare)) return href;
    url.pathname = `/${locale}${bare}`;
    url.searchParams.delete("lang");
  } else if (url.hostname === "polaris.twinklelabs.kr") {
    const first = url.pathname.split("/")[1];
    if (url.pathname === "/" || (isPreferredLocale(first) && url.pathname === `/${first}/`)) {
      url.pathname = locale === "ko" ? "/" : `/${locale}/`;
      url.searchParams.delete("lang");
      if (locale === "ko") url.searchParams.set("lang", "ko");
    } else if (isPreferredLocale(first)) {
      url.pathname = `/${locale}${url.pathname.slice(first.length + 1)}`;
      url.searchParams.delete("lang");
    } else return href;
  } else if (LOCALE_PATH_HOSTS.includes(url.hostname)) {
    if (/\.(?:png|jpg|svg|json|xml|pdf)$/i.test(url.pathname)) return href;
    const first = url.pathname.split("/")[1];
    const bare = isPreferredLocale(first)
      ? url.pathname.slice(first.length + 1) || "/"
      : url.pathname;
    url.pathname = `/${locale}${bare}`;
    url.searchParams.delete("lang");
  } else return href;
  return url.href;
}
