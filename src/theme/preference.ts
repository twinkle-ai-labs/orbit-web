/**
 * 테마 — 고른 얼굴을 사이트들이 함께 읽는 쿠키 한 칸과, 첫 그림 전에 도는 한 줄.
 *
 * 이 파일은 화면의 상태(각 사이트의 Redux · 머리띠 스크립트)를 **바깥 세계**와 잇는 좁은 문이다 —
 * 쿠키 한 칸, `data-theme` 속성 하나, 그리고 `<head>` 의 한 줄. 정본은 여기 하나다(`web/orbit`).
 *
 * 쿠키인 이유: 홈 · 디자인 · 약관 · 블로그 · 로그가 서로 다른 서브도메인에 산다. `localStorage` 는
 * 도메인마다 따로라서 한쪽에서 고른 얼굴이 다른 쪽에서 되살아나지 않는다.
 * ↩ 2026-12-03 까지 홈 · 디자인 · Polaris 는 같은 `src/lib/theme.ts` 를 옮겨 적었고, 블로그 · 로그는
 * 머리띠(`Header.astro`)와 머리의 인라인 스크립트에 쿠키 손을 따로 두었다.
 */

export type Theme = "light" | "dark";

/** 사이트들이 함께 읽는 칸. 이름을 바꾸면 그 쿠키를 읽는 모든 사이트가 같이 바뀐다 — 이 파일 하나다. */
const COOKIE_NAME = "twinkle-theme";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
/**
 * 우리 도메인(`twinklelabs.kr` 과 그 아래)에서만 쿠키를 넓게 건다 — 언어 쿠키(`locale/preference`)와 같은 규칙.
 * 로컬 · 미리보기 주소(`*.pages.dev`)에서는 그 호스트 하나에 남는다.
 * ↩ 2026-12-03 까지는 «로컬이 아니면 넓게»였다 — 미리보기 주소에서는 브라우저가 남의 도메인 쿠키를 버려
 * 고른 얼굴이 저장되지 않았다.
 */
const SHARED_DOMAIN = ".twinklelabs.kr";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

function cookieDomain(hostname: string): string {
  const isOurs = hostname === "twinklelabs.kr" || hostname.endsWith(".twinklelabs.kr");
  return isOurs ? `; domain=${SHARED_DOMAIN}` : "";
}

/** 지난번에 고른 얼굴. 고른 적이 없으면 null — 그때는 기본(`DEFAULT_THEME`)이다. */
export function readStoredTheme(): Theme | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_NAME}=([^;]*)`));
  const value = match ? decodeURIComponent(match[1]) : null;
  return isTheme(value) ? value : null;
}

/** 사용자가 **고른** 것만 남긴다 — 기본값을 베껴 적으면 기본이 바뀌어도 그 사람만 옛 얼굴에 남는다. */
export function writeStoredTheme(theme: Theme): void {
  const domain = cookieDomain(window.location.hostname);
  document.cookie = `${COOKIE_NAME}=${theme}${domain}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
}

/**
 * 판의 색 — 브라우저의 틀(주소창 · 작업 전환 화면)과 설치한 앱의 바탕이 이 값으로 선다.
 * 토큰 `--bg`(Aurora Ledger 의 `light-dark(#f8f8f8, #110d19)`)와 **같은 값**이어야 한다.
 * HTML 의 `<meta name="theme-color">` 와 매니페스트는 CSS 변수를 읽지 못해 여기서 한 번만 옮겨 적는다 —
 * 보라가 아니라 판의 색인 이유는, 틀이 화면과 이어져 보여야지 띠 하나로 따로 서면 안 되기 때문이다.
 */
export const THEME_BACKGROUND: Record<Theme, string> = { light: "#f8f8f8", dark: "#110d19" };

/** 틀의 색을 정하는 머리 — 기본(다크)의 판 색으로 구워진다(Next 사이트는 `layout.tsx` 의 `viewport.themeColor`). */
const THEME_COLOR_SELECTOR = 'meta[name="theme-color"]';

/** 화면에 입힌다. CSS 는 `[data-theme]` 하나만 보므로 여기가 유일한 붓이다. */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  /* 라이트를 고른 사람의 틀은 라이트의 판 색으로 — 구워진 머리는 기본(다크)의 색이다.
     ↩ 첫 그림 전의 한 줄(THEME_BOOT_SCRIPT)에서도 덮어 봤다 — React 가 하이드레이션하며 값이 다른 그 머리를
     제 것으로 못 알아보고 한 줄을 더 꽂았다(theme-color 가 셋). 그래서 덮는 것은 하이드레이션 뒤, 여기 한 곳이다.
     그 사이 찰나에는 틀이 다크의 색으로 선다. ↩ 2026-12-03 까지 머리는 기기 취향(media)으로 갈린 두 줄이었다. */
  document
    .querySelectorAll(THEME_COLOR_SELECTOR)
    .forEach((meta) => meta.setAttribute("content", THEME_BACKGROUND[theme]));
}

/**
 * 고른 적이 없을 때의 얼굴 — 다크 (2026-12-03, Founder «웹페이지 theme 를 기본 다크모드로 하자»).
 * 사이트는 HTML 을 `data-theme={DEFAULT_THEME}` 로 굽는다(`layout.tsx` · `Base.astro` 의 `<html>`) — 스크립트가 없어도 첫 그림부터 이 값이다.
 * ↩ 그전에는 기기의 취향(`prefers-color-scheme`)을 물었다.
 */
export const DEFAULT_THEME: Theme = "dark";

/**
 * 첫 그림 **전에** 도는 한 줄.
 *
 * 화면의 스크립트가 붙기를 기다리면 다른 얼굴을 고른 사람이 기본 얼굴을 한 번 보고 만다 —
 * 그 깜빡임은 «느린 사이트»가 아니라 «고른 것이 안 지켜지는 사이트»로 읽힌다.
 * 그래서 이 한 줄만은 상태 밖에서, `<head>` 안에서 먼저 돈다(`<script>` 의 몸으로 그대로 싣는다). 고른 적이 없으면 아무것도 안 한다 —
 * 구워진 `data-theme="dark"` 가 이미 기본이다.
 */
export const THEME_BOOT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${COOKIE_NAME}=([^;]*)/);var t=m?decodeURIComponent(m[1]):null;if(t==="dark"||t==="light")document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;
