# CLAUDE.md — Orbit Web (웹 공통 모듈)

> 철학 · 디자인 시스템(Aurora Ledger) · 네이밍 · 브랜치 · 기록은 루트(`../../CLAUDE.md`)를 따른다. 이 문서는 **이 저장소만의 법**을 적는다.
> Android 의 `app/orbit`(`twinkle-ai-labs/orbit`)과 같은 생각의 웹 쪽이다 — 같은 것을 사이트마다 옮겨 적지 않고, 사이트는 서브모듈로 받는다.

## 자리

| 항목 | 값 |
|---|---|
| 폴더 · 저장소 | `web/orbit` · `twinkle-ai-labs/orbit-web` — **공개**(비밀이 없고, 사이트의 CI 가 토큰 없이 받는다) |
| 브랜치 | `main` 하나 — 미는 것이 아무것도 올리지 않는다. 사이트는 제 핀을 올릴 때만 바뀐다 |
| 이름에 `-web` | GitHub 이름이 조직 안에서 겹칠 수 없어서다(`orbit` 은 Android). 폴더 경로(`app/` · `web/`)가 이미 앱 · 웹을 말한다 |
| 설계 정본 | `web/music/docs/continuous-listening.md` «웹 공통 저장소 — `orbit-web`» (2026-11-18 · Founder «앱은 이대로 두고 orbit-web 으로 가자») |

## 담는 것과 받는 사이트

```
web/orbit/
├── CLAUDE.md · README.md        ← 이 저장소의 법 · 받는 법
├── src/
│   ├── locale/preference.ts     ← 고른 언어(쿠키 twinkle-locale) · 이웃 사이트 링크를 그 언어로
│   ├── theme/preference.ts      ← 고른 얼굴(쿠키 twinkle-theme) · 첫 그림 전의 한 줄 · 판의 색
│   ├── og/artwork.ts            ← 나눔 카드(OG)의 한 가족 — Satori 노드 나무
│   └── studio/navigation.json   ← 머리띠 · 바닥글 메뉴의 열한 언어 이름
└── test/                        ← node:test — 우리 쪽 계약(쿠키의 꼴 · 언어 주소 표 · 메뉴의 칸 · OG 장)
```

| 모듈 | 홈 | 디자인 | Polaris | 블로그 | 로그 | 음악 |
|---|---|---|---|---|---|---|
| `locale/preference` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `theme/preference` | ✓ | ✓ | ✓ | ✓ | ✓ | — 다크 한 벌 |
| `og/artwork` | ✓ | ✓ | ✓ | ✓ | ✓ | — 제 카드 |
| `studio/navigation.json` | ✓ | ✓ | ✓ | ✓ | ✓ | — 제 메뉴 |

사이트는 `@orbit/<모듈>` 로 부른다(`tsconfig.json` 의 `paths` — 받는 법은 [`README.md`](README.md)).

## 법

- **고치는 곳은 여기 하나다.** 사이트의 `orbit/` 안을 손으로 고치지 않는다 — 고친 것은 다음 핀에 덮여 조용히 사라진다(`app/orbit` 의 법과 같다).
- **사이트가 다르게 굴어야 하면 모듈이 아니라 부르는 쪽이 갈린다.** 모듈 안에 «이 사이트면»을 두지 않는다 — 셋째 사이트가 오면 그 갈래가 셋이 된다. 예외는 사이트들 **사이**를 잇는 표(`studioLocaleUrl` 의 호스트 규칙)뿐이고, 그것이 이 저장소가 있는 까닭이다.
- **비밀을 두지 않는다.** 공개 저장소다 — 키 · 토큰 · 개인 메일이 들어갈 일이면 여기가 아니다.
- **런타임 의존성을 두지 않는다.** 사이트의 번들러가 그대로 굽는 TS 이고, `og/artwork` 만 Node 의 `fs` · `path` 를 쓴다(굽는 때에만 돈다). 의존성이 필요해지면 `peerDependencies` 로 적고 사이트가 제 `package.json` 에 같은 판을 갖는다(설계의 `hls.js`).
- **그림은 부르는 사이트의 것을 읽는다.** `og/artwork` 의 `ogAsset` 은 굽는 곳(cwd)의 `public/` 에서 읽는다 — 그림 파일을 여기로 옮겨 오지 않는다.
- **서식은 사이트와 한 벌이다** — `.prettierrc.json` 은 홈의 것과 같다. 사이트의 `format:check` 는 `src/**` 만 보므로 여기 서식은 여기서 맞춘다.
- **새 사이트가 언어 머리 길(`[locale]`)을 가지면** `locale/preference.ts` 의 `LOCALE_PATH_HOSTS` 에 더한다 — 빠지면 그 사이트로 가는 링크만 한국어로 열린다. 2026-12-03 까지 로그 · 음악이 사이트마다 다르게 빠져 있었다.

## 핀을 올리는 차례

1. 여기서 고치고 `npm test` · `npx prettier --check "src/**" "test/**"` 가 초록인지 본 뒤 `main` 에 커밋 · 민다.
2. 받는 사이트마다 `develop` 에서 딴 가지에서 `git -C orbit fetch && git -C orbit checkout <sha>` → `git add orbit` → `chore(orbit): 핀 <sha7>` → 그 사이트의 검사(format · typecheck · test · build) → `develop` 에 `--no-ff` 로 합친다.
3. 출시는 사이트마다 Releaser 의 일이다 — 이 저장소를 민다고 아무것도 나가지 않는다.
4. 핀이 사이트마다 갈린 채 머물면 «따로 논다»의 새 꼴이다. 루트의 `sh .claude/checks/web-family.sh`(커밋 훅의 `all.sh` 가 부른다)가 넷을 센다 — 여섯 사이트 `develop` 의 핀이 한 갈래인가, 그 핀이 여기 `main` 에 있고 `main` 의 `src/` 와 같은가(문서 · 시험만 고친 커밋은 세지 않는다), `src/lib/` 에 옛 사본이 되살아났나, 배포 워크플로가 `submodules: true` 로 받는가. 사이트를 더하면 그 검사의 표에도 한 줄을 더한다.
   ↩ 첫 판(2026-12-03 아침)에는 «검사는 아직 없다 — 둘째 핀을 올릴 때 세운다»였다. 같은 날 오후에 세웠다 — 둘째 핀을 기다리면 그 사이의 갈림을 셀 것이 없다.

## 되돌린 결정

- ↩ 2026-12-03 까지 홈의 `scripts/sync-studio-locale.mjs` 가 `locale-preference.ts` · `studio-navigation.json` 을 홈에서 Polaris · 디자인 · 블로그로 베껴 적었다. 로그(11-22)와 음악(11-17)이 그 목록 밖에서 태어나 언어 머리 목록이 세 갈래가 됐고, 홈의 11-11 메뉴 번역 고침은 «동기화»를 아무도 돌리지 않아 넷에 가지 않았다. 베끼는 스크립트는 걷고 이 저장소가 섰다.
- ↩ 테마 쿠키는 «로컬이 아니면 `.twinklelabs.kr`» 이었다 — 미리보기 주소(`*.pages.dev`)에서 브라우저가 그 쿠키를 버렸다. 언어 쿠키와 같은 규칙(우리 도메인에서만 넓게)으로 맞췄다.

## 나중에

설계의 나머지 — `storage/`(쿠키 목록 한 벌 · 읽기/쓰기/지우기 · 동의, Polaris 방침의 «저장하는 것» 표) · `player/`(이어 듣기 · `<twinkle-player>`) · `scripts/storage-table.mjs` — 는 그 일이 올 때 여기에 선다.
