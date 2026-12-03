# orbit-web

Twinkle AI Labs 의 웹 사이트들(홈 · 디자인 · Polaris · 블로그 · 로그 · 음악)이 함께 쓰는 것을 한 벌로 두는 곳.
사이트는 이 저장소를 git 서브모듈 `orbit/` 로 받고, 번들러가 TS 를 그대로 굽는다. 법은 [`CLAUDE.md`](CLAUDE.md).

| 모듈 | 무엇 |
|---|---|
| `@orbit/locale/preference` | 고른 언어 — 쿠키 `twinkle-locale` 읽기/쓰기 · 이웃 사이트 링크를 그 언어로(`studioLocaleUrl`) |
| `@orbit/theme/preference` | 고른 얼굴 — 쿠키 `twinkle-theme` 읽기/쓰기 · `THEME_BOOT_SCRIPT` · `THEME_BACKGROUND` · `DEFAULT_THEME` |
| `@orbit/og/artwork` | 나눔 카드(OG)의 한 가족 — `ogArtwork(...)` 가 Satori 노드를 돌려준다 |
| `@orbit/studio/navigation.json` | 머리띠 · 바닥글 메뉴의 열한 언어 이름 |

## 받는 법

**1. 서브모듈** — 사이트의 뿌리에서:

```bash
git submodule add https://github.com/twinkle-ai-labs/orbit-web orbit
```

**2. 별칭** — `tsconfig.json` 의 `compilerOptions.paths` 에 한 줄. Next.js 와 Astro 둘 다 이 표를 읽는다.

```jsonc
"paths": { "@/*": ["./src/*"], "@orbit/*": ["./orbit/src/*"] }
```

Next 사이트는 `include` 가 `**/*.ts` 라 `exclude` 에 `"orbit/test"` 를 더한다 — 시험은 Node 로 돌고 사이트의 형식 검사 밖이다.

**3. CI** — 배포 워크플로의 `actions/checkout` 에:

```yaml
- uses: actions/checkout@v4
  with:
    submodules: true
```

공개 저장소라 토큰이 필요 없다. 이 줄이 빠지면 `orbit/` 이 빈 폴더로 와서 굽기가 «모듈을 찾을 수 없음»으로 멈춘다.

**4. 처음 받는 체크아웃** — 클론 뒤 한 번:

```bash
git submodule update --init
```

Node 로 직접 도는 시험이 `@orbit/` 을 부르면 그 시험의 해석 훅에도 별칭을 더한다(음악의 `scripts/test-hooks.mjs`).

## 고치는 법

```bash
npm test
```

시험은 Node 24 가 타입을 걷어 그대로 돈다 — 설치할 것이 없다. 고친 뒤 받는 사이트의 핀을 올리는 차례는 [`CLAUDE.md`](CLAUDE.md) «핀을 올리는 차례».
